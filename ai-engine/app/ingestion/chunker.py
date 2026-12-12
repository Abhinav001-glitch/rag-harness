def chunk_text(text: str, chunk_size: int = 500, chunk_overlap: int = 100) -> list[str]:
    if chunk_size<=0:
        raise ValueError("chunk size must be positive.")
    if chunk_overlap<0:
        raise ValueError("Chunk overlap cannot be negative.")
    if chunk_overlap>=chunk_size:
        raise ValueError("chunk overlap must be smaller than chunk size")

    if not text:
        return []
    chunks = []
    start = 0
    step = chunk_size-chunk_overlap

    while start<len(text):
        end = min(start+chunk_size, len(text))
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        start+=step

    return chunks