import os
import glob
import json
import traceback
import time
import google.generativeai as genai
from supabase import create_client, Client
from dotenv import load_dotenv

try:
    from app.extraction import extract_text
except ImportError:
    import sys
    sys.path.append(os.path.dirname(os.path.abspath(__file__)))
    from app.extraction import extract_text

load_dotenv(dotenv_path='../.env.local', override=True)

api_key = os.environ.get("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

url = os.environ.get("PUBLIC_SUPABASE_URL") or os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
key = os.environ.get("SUPABASE_SECRET_KEY") or os.environ.get("SUPABASE_SERVICE_ROLE_KEY")

if url and key:
    supabase: Client = create_client(url, key)
else:
    print("Warning: Supabase client not initialized. Database insertion will be skipped.")
    supabase = None

def analyze_template(text: str) -> dict:
    """Uses Gemini to extract the template schema and variables."""
    model = genai.GenerativeModel('gemini-2.5-flash')
    prompt = f"""
    Analyze this legal document template. 
    
    Return JSON EXACTLY matching this structure:
    {{
      "template_name": "Name of the template (e.g. Rental Agreement)",
      "document_type": "Document Type",
      "category": "Category (e.g. Real Estate, Corporate)",
      "description": "Brief description of purpose",
      "variables": [
        {{
          "name": "variable_name",
          "type": "text",
          "required": true
        }}
      ],
      "sections": ["Section 1", "Section 2"],
      "fixed_clauses": ["Clause 1 summary"]
    }}
    
    TEXT:
    {text}
    """
    
    response = model.generate_content(
        prompt,
        generation_config=genai.GenerationConfig(response_mime_type="application/json")
    )
    return json.loads(response.text.strip())

def format_template(text: str) -> str:
    """Uses Gemini to rewrite the document replacing specifics with {{variable_name}}."""
    model = genai.GenerativeModel('gemini-2.5-flash')
    prompt = f"""
    Convert the following legal document into a reusable drafting template.
    Identify specific names, dates, amounts, addresses, and other factual specifics and replace them with standard template variables formatted exactly like:
    {{{{variable_name}}}}
    
    Example format:
    LANDLORD:
    {{{{landlord_name}}}}
    
    Do not change the legal language or formatting. Keep the document structure intact.
    Do not add markdown formatting or introductory text. Return ONLY the raw template text.
    
    TEXT TO CONVERT:
    {text}
    """
    response = model.generate_content(prompt)
    return response.text.strip()

def process_file(file_path: str):
    filename = os.path.basename(file_path)
    print(f"\nProcessing:\n{filename}")
    
    with open(file_path, 'rb') as f:
        file_bytes = f.read()
        
    mime_type = "application/pdf" if filename.lower().endswith(".pdf") else "text/plain"
    
    # 1. Extract Text
    extracted_text = extract_text(file_bytes, filename, mime_type)
    
    print(f"\nOCR Length:\n{len(extracted_text)}")
    
    if len(extracted_text) < 100:
        print("\nTemplate Created:\nFailed (Text too short)")
        print("Saved To Database:\nSkipped")
        return
        
    # 2. Analyze Template Schema
    schema = None
    for attempt in range(3):
        try:
            schema = analyze_template(extracted_text)
            if isinstance(schema, list):
                schema = schema[0] if len(schema) > 0 else {}
            break
        except Exception as e:
            if "429" in str(e):
                print(f"Rate limited during schema generation. Sleeping for 35s... (Attempt {attempt+1}/3)")
                time.sleep(35)
            else:
                raise e

    if not schema:
        print("\nTemplate Created:\nFailed (Schema generation error)")
        print("Saved To Database:\nSkipped")
        return
        
    variables_found = len(schema.get('variables', []))
    print(f"\nVariables Found:\n{variables_found}")
    
    # 3. Generate AI Template
    formatted_template = None
    for attempt in range(3):
        try:
            formatted_template = format_template(extracted_text)
            break
        except Exception as e:
            if "429" in str(e):
                print(f"Rate limited during template formatting. Sleeping for 35s... (Attempt {attempt+1}/3)")
                time.sleep(35)
            else:
                raise e
    
    if not formatted_template:
        print("\nTemplate Created:\nFailed")
        print("Saved To Database:\nSkipped")
        return
        
    print("\nTemplate Created:\nSuccess")
        
    # Generate Output paths locally
    base_name = os.path.splitext(filename)[0]
    out_dir = os.path.join(os.path.dirname(file_path), "output", base_name)
    os.makedirs(out_dir, exist_ok=True)
    
    json_path = os.path.join(out_dir, "template.json")
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(schema, f, indent=2)
        
    txt_path = os.path.join(out_dir, "template.txt")
    with open(txt_path, "w", encoding="utf-8") as f:
        f.write(formatted_template)
        
    # 4. Database Insertion
    if supabase:
        try:
            payload = {
                "name": schema.get("template_name", base_name),
                "category": schema.get("category", "General"),
                "description": schema.get("description", ""),
                "template_content": formatted_template,
                "template_schema": schema,
                "source_document": filename
            }
            supabase.table("templates").insert(payload).execute()
            print("\nSaved To Database:\nSuccess")
        except Exception as e:
            print(f"\nSaved To Database:\nFailed ({e})")
    else:
        print("\nSaved To Database:\nSkipped (No client)")

def main():
    # Source directory is /templates at project root
    root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    templates_dir = os.path.join(root_dir, "templates")
    
    if not os.path.exists(templates_dir):
        print(f"Error: Templates directory not found at {templates_dir}")
        return
        
    pdf_files = glob.glob(os.path.join(templates_dir, "*.pdf"))
    if not pdf_files:
        print(f"No PDFs found in {templates_dir}")
        print(f"No PDFs found in {templates_dir}", flush=True)
        return
        
    for file_path in pdf_files:
        try:
            process_file(file_path)
        except Exception as e:
            print(f"Error processing {os.path.basename(file_path)}: {e}", flush=True)
            traceback.print_exc()

if __name__ == "__main__":
    main()
