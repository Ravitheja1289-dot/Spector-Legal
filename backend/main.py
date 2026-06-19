from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from app.processor import process_document
from app.summary import generate_matter_summary
from app.chat import chat_with_matter

app = FastAPI(title="Specter AI Processing API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ProcessRequest(BaseModel):
    document_id: str

@app.post("/api/v1/process-document")
def trigger_processing(request: ProcessRequest, background_tasks: BackgroundTasks):
    background_tasks.add_task(process_document, request.document_id)
    return {"status": "processing_started", "document_id": request.document_id}

class SummaryRequest(BaseModel):
    matter_id: str

@app.post("/api/v1/generate-summary")
def trigger_summary(request: SummaryRequest):
    try:
        result = generate_matter_summary(request.matter_id)
        return result
    except Exception as e:
        print(f"Error generating summary: {e}")
        raise HTTPException(status_code=500, detail=str(e))

class ChatRequest(BaseModel):
    matter_id: str
    question: str

@app.post("/api/v1/chat")
def trigger_chat(request: ChatRequest):
    try:
        result = chat_with_matter(request.matter_id, request.question)
        return result
    except Exception as e:
        print(f"Error in chat: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
def health_check():
    return {"status": "healthy"}
