import os
import json
import google.generativeai as genai
from supabase import create_client, Client
from dotenv import load_dotenv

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

def generate_matter_summary(matter_id: str):
    if not supabase:
        raise Exception("Supabase client not initialized")
        
    # 1. Get all documents for this matter
    docs_res = supabase.table("documents").select("id").eq("matter_id", matter_id).execute()
    if not docs_res.data:
        raise Exception("No documents found for this matter.")
        
    doc_ids = [doc["id"] for doc in docs_res.data]
    
    # 2. Fetch all chunks for these documents
    chunks_res = supabase.table("document_chunks").select("chunk_text").in_("document_id", doc_ids).execute()
    
    if not chunks_res.data:
        raise Exception("No processed text chunks found for these documents. This usually means text extraction and OCR failed for all documents in this matter.")
        
    full_text = "\n\n--- NEXT CHUNK ---\n\n".join([chunk["chunk_text"] for chunk in chunks_res.data])
    
    # 3. Prompt Gemini
    prompt = f"""
    You are an expert AI legal assistant. Analyze the following extracted legal text chunks from a specific matter.
    Generate a highly professional, accurate, and concise summary of the matter.
    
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
