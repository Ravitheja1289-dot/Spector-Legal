import os
import json
import time
import google.generativeai as genai
from supabase import create_client, Client
from dotenv import load_dotenv

# Resolve .env.local from project root so it works whether invoked from root or backend/
_ROOT_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
_ENV_PATH = os.path.join(_ROOT_DIR, ".env.local")
if os.path.exists(_ENV_PATH):
    load_dotenv(dotenv_path=_ENV_PATH, override=True)
else:
    load_dotenv(dotenv_path="../.env.local", override=True)

api_key = os.environ.get("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

_supabase_url = os.environ.get("PUBLIC_SUPABASE_URL") or os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
_supabase_key = os.environ.get("SUPABASE_SECRET_KEY") or os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

if _supabase_url and _supabase_key:
    supabase: Client | None = create_client(_supabase_url, _supabase_key)
else:
    supabase = None


def generate_document_draft(template_content: str, system_prompt: str, variables: dict, context: str) -> str:
    """
    Generates a legal document draft using the provided template, variables, and context.
    """
    if not api_key:
        raise Exception("Gemini API key not configured")

    model = genai.GenerativeModel("gemini-2.5-flash")

    # Format variables nicely
    variables_text = "\n".join([f"- {k}: {v}" for k, v in variables.items() if v])

    prompt = f"""
    {system_prompt}
    
    You are an expert legal drafter. Your task is to generate a complete, professional legal document based on the provided template, the user-supplied variables, and the additional context.
    
    INSTRUCTIONS:
    1. Replace all template variables with the provided values.
    2. Incorporate the "Additional Context" seamlessly into the document where appropriate. Ensure the factual nuances are legally sound.
    3. Maintain the exact formatting, tone, and structure of the original template. Do not invent new clauses unless strictly necessitated by the additional context.
    4. Return ONLY the final document text. Do not include markdown formatting like ```text or introductory/concluding remarks.
    
    --- TEMPLATE ---
    {template_content}
    
    --- PROVIDED VARIABLES ---
    {variables_text if variables_text else "None provided."}
    
    --- ADDITIONAL CONTEXT ---
    {context if context else "None provided."}
    """

    response = model.generate_content(prompt)
    return response.text.strip()


def _fetch_matter_summary_context(matter_id: str) -> str:
    """Fetches executive_summary and key facts for a matter from Supabase if available."""
    if not supabase or not matter_id:
        return ""

    try:
        res = supabase.table("matter_summaries").select("*").eq("matter_id", matter_id).execute()
        if not res.data:
            return ""

        record = res.data[0]
        parts: list[str] = []

        exec_summary = record.get("executive_summary")
        if exec_summary:
            parts.append(f"Executive Summary:\n{exec_summary}")

        key_facts = record.get("key_facts")
        if key_facts:
            if isinstance(key_facts, list):
                parts.append("Key Facts:\n" + "\n".join(f"- {item}" for item in key_facts))
            else:
                parts.append(f"Key Facts:\n{key_facts}")

        parties = record.get("parties")
        if parties:
            if isinstance(parties, list):
                parts.append("Parties:\n" + "\n".join(f"- {p}" for p in parties))
            else:
                parts.append(f"Parties:\n{parties}")

        important_dates = record.get("important_dates")
        if important_dates:
            if isinstance(important_dates, list):
                parts.append("Important Dates:\n" + "\n".join(f"- {d}" for d in important_dates))
            else:
                parts.append(f"Important Dates:\n{important_dates}")

        legal_refs = record.get("legal_references")
        if legal_refs:
            if isinstance(legal_refs, list):
                parts.append("Legal References:\n" + "\n".join(f"- {r}" for r in legal_refs))
            else:
                parts.append(f"Legal References:\n{legal_refs}")

        return "\n\n".join(parts)
    except Exception as exc:
        print(f"Warning: Failed to fetch matter_summaries for matter_id={matter_id}: {exc}")
        return ""


def _strip_json_fences(raw_text: str) -> str:
    text = raw_text.strip()
    if text.startswith("```"):
        lines = text.splitlines()
        if lines and lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip() == "```":
            lines = lines[:-1]
        text = "\n".join(lines).strip()
    return text


def _extract_variable_names(sections_spec: list[dict]) -> list[str]:
    """Collects unique {{variable}} names referenced in locked/ai sections."""
    import re
    seen: set[str] = set()
    names: list[str] = []
    for sec in sections_spec or []:
        for match in re.findall(r"\{\{\s*([a-zA-Z0-9_]+)\s*\}\}", str(sec.get("default_content", ""))):
            if match not in seen:
                seen.add(match)
                names.append(match)
    return names


def generate_structured_sections(
    sections_spec: list[dict],
    system_prompt: str,
    variables: dict,
    context: str,
    matter_id: str | None = None,
    target_section_id: str | None = None,
) -> dict[str, dict[str, str]]:
    """
    Drafts court-producible legal prose for `ai_slot` sections AND fills known
    bracketed placeholders in `locked` sections (preserving exact HTML/layout)
    using the Case Record Summary and User Instructions.
    Returns {"sections": {section_id: content}, "variables": {}}.
    """
    target_sections = [
        sec for sec in (sections_spec or [])
        if (target_section_id is None or sec.get("id") == target_section_id)
        and (sec.get("mode") == "ai_slot" or sec.get("ai_instruction"))
    ]

    if not target_sections:
        return {"sections": {}, "variables": {}}

    if not api_key:
        raise Exception("Gemini API key not configured")

    matter_summary_text = _fetch_matter_summary_context(matter_id) if matter_id else ""
    provided_vars = {k: str(v).strip() for k, v in (variables or {}).items() if v is not None and str(v).strip() != ""}
    variables_text = "\n".join([f"- {k}: {v}" for k, v in provided_vars.items()])

    sections_prompt_block = []
    target_ids: list[str] = []
    for sec in target_sections:
        sec_id = str(sec.get("id", "")).strip()
        if not sec_id:
            continue
        target_ids.append(sec_id)
        sections_prompt_block.append({
            "id": sec_id,
            "mode": sec.get("mode", "ai_slot"),
            "title": sec.get("title", ""),
            "section_type": sec.get("section_type", ""),
            "ai_instruction": sec.get("ai_instruction", "Draft formal, court-producible legal prose for this section."),
            "reference_structure": sec.get("default_content", ""),
        })

    if not target_ids:
        return {"sections": {}, "variables": {}}

    prompt = f"""{system_prompt}

You are a Senior Indian Litigation Counsel drafting court-producible legal pleadings.
Draft the document sections listed below based on the CASE RECORD SUMMARY and USER INSTRUCTIONS.

STRICT RULES:
1. Return ONLY a valid JSON object with a single top-level key "sections" mapping each section ID in {json.dumps(target_ids)} to its final text/HTML string.
2. For sections with "mode": "locked": Keep the EXACT HTML tags, styling, and structure from "reference_structure". Replace EVERY bracketed placeholder (e.g., [DESIGNATION OF COURT], [PLACE], [____], [YEAR], [NAME OF PLAINTIFF], [NAME OF DEFENDANT], [NAME OF ADVOCATE], [DATE], [___]) AND any curly-brace placeholder (e.g., {{designation_of_court}}, {{place}}, {{suit_no}}, {{year}}, {{name_of_plaintiff}}, {{name_of_defendant}}, {{date}}, {{name_of_advocate}}, {{knowledge_paras_from}}, {{knowledge_paras_to}}, {{info_paras_from}}, {{info_paras_to}}) with the corresponding values from the CASE RECORD SUMMARY or USER INSTRUCTIONS.
   - Never leave any `{{...}}` curly-brace tokens in the output!
   - If the user writes "Court: Court of the Senior Civil Judge, Ramannapet", format the heading cleanly without duplicating "IN THE COURT OF" or the city name (e.g., "IN THE COURT OF THE SENIOR CIVIL JUDGE, RAMANNAPET").
   - In VERIFICATION, infer the paragraph number ranges accurately from the paragraphs you drafted (e.g., paragraphs 1 to 6 personal knowledge, paragraph 7 information/belief).
   - Only if a field (such as Advocate Name when not provided) is genuinely absent, keep a clean bracketed label like [NAME OF ADVOCATE].
3. For sections with "mode": "ai_slot": Follow "ai_instruction" carefully and draft full, formal, court-ready numbered paragraphs grounded strictly in the CASE RECORD SUMMARY and USER INSTRUCTIONS. Do NOT use markdown headings (#, ##), bolding (**), or bullet asterisks (*)—output clean plain paragraphs separated by \\n\\n.
4. Never invent fake dates, suit numbers, amounts, or addresses that are not in the record.

--- TARGET SECTIONS ---
{json.dumps(sections_prompt_block, indent=2)}

--- PROVIDED VARIABLES ---
{variables_text if variables_text else "None provided."}

--- CASE RECORD SUMMARY (FROM MATTER FILE) ---
{matter_summary_text if matter_summary_text else "None available."}

--- USER INSTRUCTIONS / CASE DETAILS ---
{context if context else "None provided."}
"""

    model = genai.GenerativeModel("gemini-2.5-flash")
    generation_config = genai.GenerationConfig(response_mime_type="application/json")

    last_error: Exception | None = None
    max_attempts = 3
    for attempt in range(max_attempts):
        try:
            response = model.generate_content(prompt, generation_config=generation_config)
            cleaned = _strip_json_fences(response.text)
            parsed = json.loads(cleaned)
            if not isinstance(parsed, dict):
                raise ValueError(f"Expected JSON object from Gemini, got {type(parsed).__name__}")

            raw_sections = parsed.get("sections", parsed) if isinstance(parsed.get("sections"), dict) else parsed

            result_sections: dict[str, str] = {}
            for sec_id in target_ids:
                val = raw_sections.get(sec_id)
                if val is not None:
                    result_sections[sec_id] = str(val).strip()

            return {"sections": result_sections, "variables": {}}
        except Exception as exc:
            last_error = exc
            err_str = str(exc).lower()
            is_rate_limit = "429" in err_str or "resourceexhausted" in err_str or "quota" in err_str
            if is_rate_limit and attempt < max_attempts - 1:
                sleep_seconds = 5 * (2 ** attempt)
                print(f"Rate limited (429) in generate_structured_sections. Retrying in {sleep_seconds}s (attempt {attempt + 1}/{max_attempts})...")
                time.sleep(sleep_seconds)
                continue
            raise

    if last_error:
        raise last_error

    return {"sections": {}, "variables": {}}
    return {}
