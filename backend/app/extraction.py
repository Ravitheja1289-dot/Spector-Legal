import fitz  # PyMuPDF
import pdfplumber
import io
import os
import concurrent.futures
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv(dotenv_path='../.env.local', override=True)

# Initialize Gemini for OCR
api_key = os.environ.get("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

def extract_text_with_gemini(file_bytes: bytes, mime_type: str) -> str:
    if not api_key:
        print("Gemini API key not found, skipping AI OCR.")
        return ""
    try:
        model = genai.GenerativeModel('gemini-2.5-flash')
        prompt = "Extract all readable text from this document exactly as it appears. Maintain the formatting. If there is no text, return an empty string. Do not add any extra commentary or markdown."
        
        response = model.generate_content([
            {'mime_type': mime_type, 'data': file_bytes},
            prompt
        ])
        return response.text
    except Exception as e:
        print(f"Gemini OCR failed: {e}")
        return ""

def _process_page_ocr(page_num: int, img_bytes: bytes) -> tuple[int, str]:
    try:
        ocr_text = extract_text_with_gemini(img_bytes, "image/png")
        print(f"OCR page number: {page_num + 1}")
        print(f"OCR text length per page: {len(ocr_text) if ocr_text else 0}")
        return page_num, ocr_text or ""
    except Exception as e:
        print(f"Error processing page {page_num + 1} for OCR: {e}")
        return page_num, ""

def extract_text(file_bytes: bytes, filename: str, mime_type: str = "application/pdf") -> str:
    print("Native extraction started")
    text = ""
    
    # 1. Directly use Gemini OCR for images
    if mime_type.startswith("image/"):
        print(f"[{filename}] Detected as image. Using Gemini OCR directly.")
        extracted = extract_text_with_gemini(file_bytes, mime_type)
        return extracted.strip()

    # 2. Try PDF extraction
    try:
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        num_pages = len(doc)
        for page_num in range(num_pages):
            page = doc.load_page(page_num)
            page_text = page.get_text().strip()
            if page_text:
                text += page_text + "\n\n"
                
        print(f"Native extraction result length: {len(text)}")
        
        # Check threshold
        if len(text) >= 100:
            doc.close()
            text = text.replace('\x00', '')
            return text.strip()
            
        print(f"Native extraction result length: {len(text)}. Threshold not met. Falling back to OCR.")
        print("OCR started")
        text = "" # Reset text
        
        # Convert all pages to high-res images
        page_images = []
        for page_num in range(num_pages):
            page = doc.load_page(page_num)
            # Use high-res for legal documents
            pix = page.get_pixmap(dpi=300)
            page_images.append((page_num, pix.tobytes("png")))
        doc.close()
        
        # Process pages asynchronously
        page_texts = [""] * num_pages
        with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
            futures = {executor.submit(_process_page_ocr, p[0], p[1]): p for p in page_images}
            for future in concurrent.futures.as_completed(futures):
                page_num, ocr_text = future.result()
                if ocr_text:
                    page_texts[page_num] = ocr_text
                    
        text = "\n\n".join(t for t in page_texts if t.strip())
        print(f"Final text length: {len(text)}")
        
    except Exception as e:
        print(f"[{filename}] PyMuPDF failed: {e}. Falling back to pdfplumber.")
        try:
            with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n\n"
        except Exception as e2:
            print(f"[{filename}] pdfplumber also failed: {e2}")
            print(f"[{filename}] Attempting entire file with Gemini as last resort.")
            extracted = extract_text_with_gemini(file_bytes, mime_type)
            if extracted:
                return extracted.strip()
            
            raise Exception("Failed to extract text using all available methods.")
            
    text = text.replace('\x00', '')
    return text.strip()
