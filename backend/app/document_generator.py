import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv(dotenv_path='../.env.local', override=True)

api_key = os.environ.get("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

def generate_document_draft(template_content: str, system_prompt: str, variables: dict, context: str) -> str:
    """
    Generates a legal document draft using the provided template, variables, and context.
    """
    if not api_key:
        raise Exception("Gemini API key not configured")
        
    model = genai.GenerativeModel('gemini-2.5-flash')
    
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
