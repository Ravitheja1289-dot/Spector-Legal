import os
import json
import google.generativeai as genai
from supabase import create_client, Client
from dotenv import load_dotenv
from typing import Optional, List

load_dotenv(dotenv_path='../.env.local', override=True)

api_key = os.environ.get("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

url = os.environ.get("PUBLIC_SUPABASE_URL") or os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
key = os.environ.get("SUPABASE_SECRET_KEY") or os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

if url and key:
    supabase: Client = create_client(url, key)
else:
    supabase = None

def generate_matter_summary(matter_id: str, new_document_ids: Optional[List[str]] = None):
    if not supabase:
        raise Exception("Supabase client not initialized")
        
    # Check if there is an existing summary
    existing_summary_res = supabase.table("matter_summaries").select("*").eq("matter_id", matter_id).execute()
    existing_summary_data = existing_summary_res.data[0] if existing_summary_res.data else None

    # Determine which documents to process
    if new_document_ids and existing_summary_data:
        doc_ids = new_document_ids
        is_incremental = True
    else:
        docs_res = supabase.table("documents").select("id").eq("matter_id", matter_id).execute()
        if not docs_res.data:
            raise Exception("No documents found for this matter.")
        doc_ids = [doc["id"] for doc in docs_res.data]
        is_incremental = False
    
    # Fetch all chunks for the target documents
    chunks_res = supabase.table("document_chunks").select("chunk_text, document_id").in_("document_id", doc_ids).execute()
    
    if not chunks_res.data:
        raise Exception("No processed text chunks found for these documents. This usually means text extraction and OCR failed.")

    # Group by document to give LLM better context
    doc_chunks = {}
    for chunk in chunks_res.data:
        d_id = chunk["document_id"]
        if d_id not in doc_chunks:
            doc_chunks[d_id] = []
        doc_chunks[d_id].append(chunk["chunk_text"])

    # Attempt to fetch filenames to help the LLM
    docs_info_res = supabase.table("documents").select("id, filename").in_("id", doc_ids).execute()
    doc_map = {d["id"]: d["filename"] for d in docs_info_res.data} if docs_info_res.data else {}

    full_text = ""
    for d_id, texts in doc_chunks.items():
        filename = doc_map.get(d_id, "Unknown Document")
        full_text += f"\n\n--- DOCUMENT: {filename} ---\n\n"
        full_text += "\n\n".join(texts)
    
    # 3. Prompt Gemini
    if is_incremental:
        prompt = f"""
        You are an expert AI legal assistant.
        
        Here is the EXISTING SUMMARY of the legal case:
        {json.dumps(existing_summary_data, indent=2)}
        
        Here is the extracted text from one or more NEWLY UPLOADED documents:
        {full_text}
        
        CRITICAL INSTRUCTION:
        Evaluate if the newly uploaded documents belong to this existing case context. 
        If a new document is completely unrelated to the existing summary (e.g. uploaded by mistake), IGNORE IT completely.
        If a new document IS relevant, update the summary, parties, important dates, and references to incorporate the new information.
        
        You MUST return the output as a raw JSON object matching EXACTLY this structure:
        {{
          "executive_summary": "A 2-3 sentence overview of the matter.",
          "parties": ["Party A", "Party B"],
          "important_dates": ["YYYY-MM-DD: Event description"],
          "legal_references": ["Statute 1", "Case Law 2"],
          "suggested_questions": ["Question to ask client 1?", "Question 2?"]
        }}
        
        Do not include markdown formatting blocks like ```json. Return ONLY valid JSON.
        """
    else:
        prompt = f"""
        You are an expert AI legal assistant. Analyze the following extracted legal text from documents in a specific matter.
        
        CRITICAL INSTRUCTION:
        Determine the primary subject matter of the case based on the majority or most important documents.
        If any document appears to be entirely unrelated to this primary subject matter (e.g. uploaded by mistake), YOU MUST IGNORE IT when generating the summary.
        
        Generate a highly professional, accurate, and concise summary of the primary matter ONLY.
        
        You MUST return the output as a raw JSON object matching EXACTLY this structure:
        {{
          "executive_summary": "A 2-3 sentence overview of the matter.",
          "parties": ["Party A", "Party B"],
          "important_dates": ["YYYY-MM-DD: Event description"],
          "legal_references": ["Statute 1", "Case Law 2"],
          "suggested_questions": ["Question to ask client 1?", "Question 2?"]
        }}
        
        Do not include markdown formatting blocks like ```json. Return ONLY valid JSON.
        
        TEXT CONTEXT:
        {full_text}
        """
    
    model = genai.GenerativeModel("gemini-2.5-flash")
    response = model.generate_content(
        prompt,
        generation_config=genai.GenerationConfig(
            response_mime_type="application/json",
        )
    )
    
    result_text = response.text.strip()
    summary_data = json.loads(result_text)
    
    # 4. Store in matter_summaries
    if is_incremental:
        existing_summary = existing_summary_res
    else:
        existing_summary = supabase.table("matter_summaries").select("id").eq("matter_id", matter_id).execute()
    
    summary_payload = {
        "matter_id": matter_id,
        "executive_summary": summary_data.get("executive_summary", ""),
        "parties": summary_data.get("parties", []),
        "important_dates": summary_data.get("important_dates", []),
        "legal_references": summary_data.get("legal_references", []),
        "suggested_questions": summary_data.get("suggested_questions", [])
    }
    
    if existing_summary.data and len(existing_summary.data) > 0:
        supabase.table("matter_summaries").update(summary_payload).eq("matter_id", matter_id).execute()
    else:
        supabase.table("matter_summaries").insert(summary_payload).execute()

    
    # 5. Update matter status
    # Supabase might throw an error if the column 'status' doesn't exist yet, 
    # but the user will run the SQL to add it.
    try:
        supabase.table("matters").update({"status": "AI Ready"}).eq("id", matter_id).execute()
    except Exception as e:
        print(f"Failed to update matter status (ensure 'status' column exists): {e}")
    
    return {"status": "success", "summary": summary_data}
