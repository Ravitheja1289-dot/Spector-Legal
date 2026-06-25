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
        return {"status": "success", "chunks_processed": len(chunks)}
    except Exception as e:
        print(f"Error processing document {document_id}: {e}")
        supabase.table("documents").update({"status": "failed"}).eq("id", document_id).execute()
        return {"status": "error", "message": str(e)}
