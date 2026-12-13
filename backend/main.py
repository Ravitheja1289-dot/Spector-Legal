from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from app.processor import process_document
from app.summary import generate_matter_summary
from app.chat import chat_with_matter
from app.document_generator import generate_document_draft, generate_structured_sections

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
    new_document_ids: Optional[list[str]] = None

@app.post("/api/v1/generate-summary")
def trigger_summary(request: SummaryRequest):
    try:
        result = generate_matter_summary(request.matter_id, request.new_document_ids)
        return result
    except Exception as e:
        print(f"Error generating summary: {e}")
        raise HTTPException(status_code=500, detail=str(e))

class ChatRequest(BaseModel):
    matter_id: Optional[str] = None
    document_id: Optional[str] = None
    question: str

@app.post("/api/v1/chat")
def trigger_chat(request: ChatRequest):
    try:
        result = chat_with_matter(request.matter_id, request.question, request.document_id)
        return result
    except Exception as e:
        print(f"Error in chat: {e}")
        raise HTTPException(status_code=500, detail=str(e))

class GenerateDocumentRequest(BaseModel):
    template_content: str = ""
    system_prompt: str = "You are an expert legal drafter."
    variables: dict = {}
    context: str = ""
    sections_spec: Optional[list[dict]] = None
    matter_id: Optional[str] = None
    target_section_id: Optional[str] = None

@app.post("/api/v1/generate-document")
def generate_document(request: GenerateDocumentRequest):
    try:
        if request.sections_spec is not None:
            generated = generate_structured_sections(
                sections_spec=request.sections_spec,
                system_prompt=request.system_prompt,
                variables=request.variables,
                context=request.context,
                matter_id=request.matter_id,
                target_section_id=request.target_section_id,
            )
            return {
                "status": "success",
                "sections": generated.get("sections", {}),
                "variables": generated.get("variables", {}),
            }

        draft = generate_document_draft(
            template_content=request.template_content,
            system_prompt=request.system_prompt,
            variables=request.variables,
            context=request.context
        )
        return {"status": "success", "draft": draft}
    except Exception as e:
        print(f"Error generating document: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
def health_check():
    return {"status": "healthy"}
