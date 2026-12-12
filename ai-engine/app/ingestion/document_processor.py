from uuid import uuid4
from app.ingestion.chunker import chunk_text
from app.ingestion.document_loader import load_document
from app.ingestion.text_cleaner import clean_text

def process_document(file_bytes: bytes, filename: str, chunk_size:int = 500, chunk_overlap: int = 100)->dict:
    document_id = str(uuid4())
    pages = load_document(file_bytes, filename)
    processed_chunks = []
    chunk_index = 0

    for page in pages:
        cleaned = clean_text(page["text"])
        chunks = chunk_text(
            text=cleaned,
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap
        )
        for chunk in chunks:
            processed_chunks.append({
                "chunk_id": f"{document_id}_{chunk_index}",
                "document_id": document_id,
                "chunk_index": chunk_index,
                "source": filename,
                "page_number": page["page_number"],
                "text": chunk,
                "character_count": len(chunk)
            })
            chunk_index+=1
    return {
        "document_id": document_id,
        "filename": filename,
        "total_pages": len(pages),
        "total_chunks": len(processed_chunks),
        "chunk_size": chunk_size,
        "chunk_overlap": chunk_overlap,
        "chunks": processed_chunks
    }