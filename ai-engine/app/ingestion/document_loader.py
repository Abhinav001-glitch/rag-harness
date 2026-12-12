from io import BytesIO
from pathlib import Path
from pypdf import PdfReader

def load_document(file_bytes: bytes, filename: str) -> list[dict]:
    extension = Path(filename).suffix.lower()
    pages= []
    if extension ==".pdf":
        reader = PdfReader(BytesIO(file_bytes))
        for page_number, page in enumerate(reader.pages, start=1):
            text = page.extract_text() or ""
            pages.append({
                "page_number":page_number,
                "text":text
            })
    elif extension == ".txt":
        try:
            text = file_bytes.decode('utf-8-sig')
        except UnicodeDecodeError as exc:
            raise ValueError("TXT file must use UTF-8 encoding") from exc
        pages.append({
            "page_number":None,
            "text": text
        })
    else:
        raise ValueError("unsupported file format use pdf or txt")
    return pages