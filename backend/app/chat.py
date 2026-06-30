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

def generate_query_embedding(query: str) -> list[float]:
    result = genai.embed_content(
        model="models/gemini-embedding-001",
        content=query,
        task_type="retrieval_query",
        output_dimensionality=768
    )
    return result['embedding']

def chat_with_matter(matter_id: str, question: str, document_id: str = None):
    if not supabase:
        raise Exception("Supabase client not initialized")
        
    # 0. Enforce Subscription Limits
    org_id = None
    target_matter_id = matter_id
    if not target_matter_id and document_id:
        doc_res = supabase.table('documents').select('matter_id, case_id').eq('id', document_id).execute()
        if doc_res.data:
            target_matter_id = doc_res.data[0].get('matter_id') or doc_res.data[0].get('case_id')
            
    if target_matter_id:
        org_res = supabase.table("matters").select("organization_id").eq("id", target_matter_id).execute()
        if not org_res.data:
            org_res = supabase.table("cases").select("organization_id").eq("id", target_matter_id).execute()
        if org_res.data:
            org_id = org_res.data[0]["organization_id"]
            
    if org_id:
        sub_res = supabase.table("subscriptions").select("tier").eq("organization_id", org_id).execute()
        tier = sub_res.data[0]["tier"] if (sub_res.data and len(sub_res.data) > 0) else "free"
        
        usage_res = supabase.table("organization_usage").select("chat_messages_count, last_reset_date").eq("organization_id", org_id).execute()
        
        chat_count = 0
        if usage_res.data:
            usage = usage_res.data[0]
            chat_count = usage.get("chat_messages_count", 0)
            
            # Lazy monthly reset check
            last_reset_str = usage.get("last_reset_date")
            if last_reset_str:
                from datetime import datetime, timezone
                last_reset = datetime.fromisoformat(last_reset_str.replace('Z', '+00:00'))
                now = datetime.now(timezone.utc)
                if last_reset.month != now.month or last_reset.year != now.year:
                    chat_count = 0
                    supabase.table("organization_usage").upsert({
                        "organization_id": org_id,
                        "chat_messages_count": 0,
                        "last_reset_date": now.isoformat()
                    }).execute()
        
        if tier == "free" and chat_count >= 10:
            return {
                "answer": "You have reached your Free plan limit of 10 chat messages this month. Please upgrade to Pro to continue chatting.",
                "sources": [],
                "confidence": "Low"
            }
        
    context_text = ""
    
    if document_id:
        # Fetch document filename
        doc_response = supabase.table('documents').select('filename').eq('id', document_id).execute()
        filename = doc_response.data[0]['filename'] if doc_response.data else "Selected Document"
        
        # Fetch all chunks for the specific document
        response = supabase.table('document_chunks').select('chunk_text').eq('document_id', document_id).order('chunk_index').execute()
        chunks = response.data
        
        if chunks:
            context_text += f"\n\n--- DOCUMENT: {filename} ---\n"
            for chunk in chunks:
                context_text += chunk['chunk_text'] + "\n"
        else:
            context_text = "No relevant context found in this document."
    elif matter_id:
        # 1. Embed the query
        query_embedding = generate_query_embedding(question)
        
        # 2. Search document_chunks via Supabase RPC
        response = supabase.rpc(
            'match_document_chunks',
            {
                'query_embedding': query_embedding,
                'target_matter_id': matter_id,
                'match_threshold': 0.1, # Keep threshold low to ensure we get results
                'match_count': 10       # Get top 10 chunks
            }
        ).execute()
        
        chunks = response.data
        
        # 3. Construct Context Prompt
        if chunks:
            for chunk in chunks:
                context_text += f"\n\n--- DOCUMENT: {chunk['filename']} ---\n"
                context_text += chunk['chunk_text']
        else:
            context_text = "No relevant context found in the uploaded documents."
    else:
        raise Exception("Must provide either matter_id or document_id")
        
    prompt = f"""
    You are Specter, an expert AI legal assistant.
    Answer the user's question based strictly on the provided context chunks from the selected document(s).
    
    If the context does not contain the answer, say so explicitly. Do not hallucinate external facts.
    
    USER QUESTION: {question}
    
    CONTEXT CHUNKS:
    {context_text}
    
    You MUST return the output as a raw JSON object matching EXACTLY this structure:
    {{
      "answer": "Your detailed answer based on the context.",
      "sources": [
        {{
          "document_name": "filename of the source",
          "excerpt": "exact short quote from the context supporting this part of the answer"
        }}
      ],
      "confidence": "High" // (or Medium, or Low)
    }}
    
    Do not include markdown formatting blocks like ```json. Return ONLY valid JSON.
    """
    
    model = genai.GenerativeModel("gemini-2.5-flash")
    result = model.generate_content(
        prompt,
        generation_config=genai.GenerationConfig(
            response_mime_type="application/json",
        )
    )
    
    try:
        response_json = json.loads(result.text.strip())
        
        # Increment chat count on success
        if org_id:
            try:
                supabase.rpc("increment_usage", {"org_id": org_id, "column_name": "chat_messages_count"}).execute()
            except Exception as e:
                supabase.table("organization_usage").upsert({
                    "organization_id": org_id,
                    "chat_messages_count": chat_count + 1
                }).execute()
                
        return response_json
    except Exception as e:
        print(f"Error parsing JSON from Gemini: {e}")
        print(f"Raw text: {result.text}")
        raise Exception("Failed to parse Gemini response as JSON")
