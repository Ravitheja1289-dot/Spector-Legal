import fitz  # PyMuPDF
import pdfplumber
import io

def extract_text(file_bytes: bytes, filename: str) -> str:
    text = ""
    try:
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        for page in doc:
            page_text = page.get_text()
            if page_text:
                text += page_text + "\n\n"
        doc.close()
    except Exception as e:
        print(f"PyMuPDF failed: {e}. Falling back to pdfplumber.")
        try:
            with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n\n"
        except Exception as e2:
            print(f"pdfplumber also failed: {e2}")
            raise Exception("Failed to extract text using all available methods.")
    text = text.replace('\x00', '')
    return text.strip()
