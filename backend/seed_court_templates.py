import os
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv(dotenv_path="../.env.local", override=True)

url = os.environ.get("PUBLIC_SUPABASE_URL") or os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
key = os.environ.get("SUPABASE_SECRET_KEY") or os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

if not url or not key:
    raise RuntimeError("Missing Supabase URL or Service Role Key in ../.env.local")

supabase: Client = create_client(url, key)


OFFICIAL_COURT_FORMAT = {
    "page_size": "A4",
    "margins_inches": {"top": 1.0, "right": 1.0, "bottom": 1.0, "left": 1.0},
    "font_family": "Times New Roman",
    "font_size_pt": 11.5,
    "line_spacing": 1.45,
}


TEMPLATES: list[dict] = [
    {
        "name": "Written Statement on Behalf of the Defendant",
        "category": "Civil Defense",
        "source_document": "Written Statement on Behalf of the Defendant (Exact Uploaded Template)",
        "description": "Standard Written Statement on Behalf of the Defendant formatted across pages with Cause Title, Preliminary Objections, Para-Wise Reply on Merits, Additional Facts, Set-Off / Counter-Claim, Prayer, Verification, and List of Documents.",
        "system_prompt": (
            "You are a Senior Civil Litigation Advocate drafting a Written Statement on behalf of the Defendant "
            "strictly following the exact structure of the provided template. Replace bracketed placeholders like "
            "[DESIGNATION OF COURT], [PLACE], [NAME OF PLAINTIFF], [NAME OF DEFENDANT] ONLY when the exact value "
            "is present in the Case Record or User Instructions; otherwise keep the bracketed placeholder intact."
        ),
        "sections_spec": [
            {
                "id": "cause_title",
                "title": "Cause Title",
                "order": 1,
                "page": 1,
                "section_type": "cause_title",
                "mode": "locked",
                "alignment": "left",
                "keep_together": True,
                "ai_instruction": (
                    "Keep the exact HTML layout and wording of the Cause Title. Only replace [DESIGNATION OF COURT], "
                    "[PLACE], [____], [YEAR], [NAME OF PLAINTIFF], and [NAME OF DEFENDANT] if clearly known from the "
                    "Case Record or User Instructions."
                ),
                "default_content": (
                    '<p style="text-align: center; font-weight: bold;">IN THE COURT OF [DESIGNATION OF COURT], [PLACE]</p>'
                    '<p style="text-align: center; font-weight: bold;">CIVIL SUIT NO. [____] OF [YEAR]</p>'
                    '<p style="text-align: left;">[NAME OF PLAINTIFF] ................ PLAINTIFF</p>'
                    '<p style="text-align: center; font-weight: bold;">VERSUS</p>'
                    '<p style="text-align: left;">[NAME OF DEFENDANT] ................ DEFENDANT</p>'
                    '<p style="text-align: center; font-weight: bold;">WRITTEN STATEMENT ON BEHALF OF THE DEFENDANT</p>'
                    '<p style="text-align: left;">The defendant states as follows:</p>'
                ),
            },
            {
                "id": "preliminary_objections",
                "title": "Preliminary Objections",
                "display_heading": "PRELIMINARY OBJECTIONS",
                "order": 2,
                "page": 1,
                "section_type": "numbered_list",
                "mode": "ai_slot",
                "alignment": "justify",
                "ai_instruction": (
                    "Draft numbered paragraphs 1, 2, ... stating each preliminary objection to maintainability "
                    "(jurisdiction, limitation, no cause of action, misjoinder/non-joinder, missing mandatory notice) "
                    "with supporting facts from the case."
                ),
                "default_content": (
                    "1. The suit is not maintainable because [STATE THE GROUND, FOR EXAMPLE: THE COURT HAS NO TERRITORIAL OR PECUNIARY JURISDICTION / THE SUIT IS BARRED BY LIMITATION / THE PLAINT DISCLOSES NO CAUSE OF ACTION / MISJOINDER OR NON-JOINDER OF PARTIES / A MANDATORY NOTICE WAS NOT GIVEN].\n\n"
                    "2. [EACH FURTHER PRELIMINARY OBJECTION IN ITS OWN PARAGRAPH, WITH THE FACTS THAT SUPPORT IT.]"
                ),
            },
            {
                "id": "reply_on_merits",
                "title": "Reply on Merits (Para-Wise)",
                "display_heading": "REPLY ON MERITS (PARA-WISE)",
                "order": 3,
                "page": 1,
                "section_type": "numbered_list",
                "mode": "ai_slot",
                "alignment": "justify",
                "ai_instruction": (
                    "Draft sequential numbered paragraphs continuing from the previous section replying para-wise to the plaint "
                    "('In reply to paragraph 1 of the plaint: ...'). State specifically what is admitted, denied (with true facts), "
                    "or put to strict proof. Never use a general denial."
                ),
                "default_content": (
                    "3. In reply to paragraph 1 of the plaint: [ADMITTED / DENIED / THE DEFENDANT HAS NO KNOWLEDGE AND PUTS THE PLAINTIFF TO STRICT PROOF]. [IF DENIED, STATE THE TRUE FACT.]\n\n"
                    "4. In reply to paragraph 2 of the plaint: [REPLY, IN THE SAME WAY.]\n\n"
                    "5. [CONTINUE FOR EVERY PARAGRAPH OF THE PLAINT. DO NOT END WITH A GENERAL DENIAL AS A SUBSTITUTE FOR REPLYING TO EACH PARAGRAPH.]"
                ),
            },
            {
                "id": "additional_facts",
                "title": "Additional Facts",
                "display_heading": "ADDITIONAL FACTS",
                "order": 4,
                "page": 1,
                "section_type": "numbered_list",
                "mode": "ai_slot",
                "alignment": "justify",
                "ai_instruction": (
                    "Draft numbered paragraph(s) continuing sequentially setting out the defendant's own version of the facts "
                    "in date order, with reference to the documents filed."
                ),
                "default_content": (
                    "6. [THE DEFENDANT'S OWN VERSION OF THE FACTS, IN DATE ORDER, WITH REFERENCE TO THE DOCUMENTS FILED.]"
                ),
            },
            {
                "id": "setoff_counterclaim",
                "title": "Set-Off / Counter-Claim",
                "display_heading": "SET-OFF / COUNTER-CLAIM",
                "order": 5,
                "page": 1,
                "section_type": "numbered_list",
                "mode": "ai_slot",
                "alignment": "justify",
                "ai_instruction": (
                    "Draft numbered paragraph(s) for any set-off under Order VIII Rule 6 or counter-claim under Order VIII Rule 6A "
                    "if applicable to the case; otherwise state clearly that no set-off or counter-claim is claimed."
                ),
                "default_content": (
                    "7. [IF ANY: THE DEFENDANT CLAIMS A SET-OFF OF RS. [AMOUNT] UNDER ORDER VIII RULE 6 / A COUNTER-CLAIM FOR RS. [AMOUNT] UNDER ORDER VIII RULE 6A, ON THESE FACTS: [FACTS, CAUSE OF ACTION, VALUATION AND COURT FEE].]"
                ),
            },
            {
                "id": "prayer_heading",
                "title": "Prayer Heading",
                "order": 6,
                "page": 1,
                "section_type": "heading",
                "mode": "locked",
                "alignment": "left",
                "is_bold": True,
                "default_content": "PRAYER",
            },
            {
                "id": "prayer",
                "title": "Prayer",
                "order": 7,
                "page": 2,
                "section_type": "prayer",
                "mode": "ai_slot",
                "alignment": "justify",
                "keep_together": True,
                "ai_instruction": (
                    "Draft the Prayer paragraph praying that the suit may be dismissed with costs, and include any "
                    "counter-claim relief if applicable."
                ),
                "default_content": (
                    "The defendant prays that the suit may be dismissed with costs. [IF A COUNTER-CLAIM: AND THAT A DECREE BE PASSED ON THE COUNTER-CLAIM FOR RS. [AMOUNT] WITH INTEREST AND COSTS.]"
                ),
            },
            {
                "id": "advocate_signature",
                "title": "Advocate Signature",
                "order": 8,
                "page": 2,
                "section_type": "signature",
                "mode": "locked",
                "alignment": "right",
                "keep_together": True,
                "ai_instruction": (
                    "Keep exact right-aligned HTML layout. Replace [PLACE], [DATE], and [NAME OF ADVOCATE] only if known."
                ),
                "default_content": (
                    '<p style="text-align: right;">[PLACE]<br />[DATE]</p>'
                    '<p style="text-align: right; margin-top: 10pt;">[NAME OF ADVOCATE]<br />Advocate for the Defendant</p>'
                ),
            },
            {
                "id": "verification",
                "title": "Verification",
                "display_heading": "VERIFICATION",
                "order": 9,
                "page": 2,
                "section_type": "verification",
                "mode": "locked",
                "alignment": "justify",
                "keep_together": True,
                "ai_instruction": (
                    "Keep exact HTML layout and wording. Replace [NAME OF DEFENDANT], [___] paragraph numbers, [PLACE], and [DATE] "
                    "only if known; keep [SIGNATURE OF DEFENDANT] intact."
                ),
                "default_content": (
                    "<p>I, [NAME OF DEFENDANT], the defendant, verify that the contents of paragraphs [___] to [___] are true to my own knowledge, and that the contents of paragraphs [___] to [___] are true to my information, which I believe to be true.</p>"
                    "<p>Verified at [PLACE] on [DATE].</p>"
                    '<p style="text-align: right; margin-top: 16pt;">[SIGNATURE OF DEFENDANT]</p>'
                ),
            },
            {
                "id": "list_of_documents",
                "title": "List of Documents",
                "display_heading": "LIST OF DOCUMENTS",
                "order": 10,
                "page": 2,
                "section_type": "body",
                "mode": "ai_slot",
                "alignment": "left",
                "keep_together": True,
                "ai_instruction": (
                    "List the documents relied upon by the defendant as a numbered list (1., 2., ...)."
                ),
                "default_content": (
                    "1. [DOCUMENT]\n"
                    "2. [DOCUMENT]"
                ),
            },
        ],
    },
]


def main():
    print("Clearing all existing templates from public.templates...")
    supabase.table("templates").delete().neq("id", "00000000-0000-0000-0000-000000000000").execute()

    for tpl in TEMPLATES:
        sections_spec = tpl["sections_spec"]
        section_titles = [s["title"] for s in sections_spec]
        template_content = "\n\n".join(s["default_content"] for s in sections_spec)

        template_schema = {
            "template_name": tpl["name"],
            "document_type": "Written Statement",
            "category": tpl["category"],
            "description": tpl["description"],
            "system_prompt": tpl["system_prompt"],
            "court_format": OFFICIAL_COURT_FORMAT,
            "variables": [],
            "sections": section_titles,
            "sections_spec": sections_spec,
        }

        payload = {
            "name": tpl["name"],
            "category": tpl["category"],
            "description": tpl["description"],
            "template_content": template_content,
            "template_schema": template_schema,
            "source_document": tpl["source_document"],
        }

        res = supabase.table("templates").insert(payload).execute()
        row = res.data[0]
        print(f"[INSERTED] {tpl['name']} (id={row['id']}, sections={len(sections_spec)})")


if __name__ == "__main__":
    main()
