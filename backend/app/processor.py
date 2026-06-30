import os
from supabase import create_client, Client
from dotenv import load_dotenv
from .extraction import extract_text
from .chunking import chunk_document
from .embeddings import generate_embedding

load_dotenv(dotenv_path='../.env.local', override=True)

url = os.environ.get("PUBLIC_SUPABASE_URL") or os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
key = os.environ.get("SUPABASE_SECRET_KEY") or os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

if url and key:
    supabase: Client = create_client(url, key)
else:
    supabase = None

def process_document(document_id: str):
    if not supabase:
        return {"status": "error", "message": "Supabase client not initialized. Check .env"}
    try:
        supabase.table("documents").update({"status": "processing"}).eq("id", document_id).execute()
        doc_res = supabase.table("documents").select("*").eq("id", document_id).execute()
        if not doc_res.data:
            raise Exception("Document not found in database")
        doc_record = doc_res.data[0]
        
        # Enforce Subscription Limits
        matter_id = doc_record.get("matter_id") or doc_record.get("case_id")
        org_id = None
        if matter_id:
            org_res = supabase.table("matters").select("organization_id").eq("id", matter_id).execute()
            if not org_res.data:
                org_res = supabase.table("cases").select("organization_id").eq("id", matter_id).execute()
            if org_res.data:
                org_id = org_res.data[0]["organization_id"]
                
        if org_id:
            sub_res = supabase.table("subscriptions").select("tier").eq("organization_id", org_id).execute()
            tier = sub_res.data[0]["tier"] if sub_res.data else "free"
            
            # Check file size limit for Free tier (5MB)
            file_size = doc_record.get("size", 0)
            if tier == "free" and file_size > 5 * 1024 * 1024:
                raise Exception("LIMIT_EXCEEDED: File size exceeds 5MB limit for Free tier.")
                
            usage_res = supabase.table("organization_usage").select("documents_processed_count").eq("organization_id", org_id).execute()
            docs_count = usage_res.data[0]["documents_processed_count"] if usage_res.data else 0
            
            if tier == "free" and docs_count >= 4:
                raise Exception("LIMIT_EXCEEDED: Document processing limit (4) reached for Free tier.")
        
        file_data = supabase.storage.from_("matter-documents").download(doc_record["storage_path"])
        mime_type = doc_record.get("mime_type", "application/pdf")
        text = extract_text(file_data, doc_record["filename"], mime_type)
        if not text.strip():
            raise Exception("No readable text found in document. Both native extraction and OCR failed.")
            
        chunks = chunk_document(text)
        print(f"Total chunks generated: {len(chunks)}")
        
        if len(chunks) == 0:
            raise Exception("No readable text found in document. Both native extraction and OCR failed.")
            
        for index, chunk_text in enumerate(chunks):
            embedding = generate_embedding(chunk_text)
            supabase.table("document_chunks").insert({
                "document_id": document_id,
                "chunk_text": chunk_text,
                "embedding": embedding,
                "chunk_index": index
            }).execute()
            
        supabase.table("documents").update({"status": "processed"}).eq("id", document_id).execute()
        
        # Increment usage count
        if org_id:
            try:
                supabase.rpc("increment_usage", {"org_id": org_id, "column_name": "documents_processed_count"}).execute()
            except Exception as e:
                # Fallback if RPC not defined
                current_count = docs_count
                supabase.table("organization_usage").update({"documents_processed_count": current_count + 1}).eq("organization_id", org_id).execute()

        return {"status": "success", "chunks_processed": len(chunks)}
    except Exception as e:
        print(f"Error processing document {document_id}: {e}")
        supabase.table("documents").update({"status": "failed"}).eq("id", document_id).execute()
        return {"status": "error", "message": str(e)}
