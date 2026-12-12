
import pytest

from app.ingestion.text_cleaner import clean_text
from app.ingestion.chunker import chunk_text
from app.ingestion.document_processor import process_document


def test_text_cleaning():
    text = "Hello    World\n\n\nPython"

    result = clean_text(text)

    assert result == "Hello World\n\nPython"


def test_unicode_preservation():
    text = "हिंदी भाषा मॉडल"

    result = clean_text(text)

    assert result == text


def test_chunk_generation():
    text = "A" * 1000

    chunks = chunk_text(
        text,
        chunk_size=500,
        chunk_overlap=100
    )

    assert len(chunks) == 3
    assert len(chunks[0]) == 500


def test_chunk_overlap():
    text = "A" * 1000
    chunks = chunk_text(
        text,
        chunk_size=500,
        chunk_overlap=100
    )

    assert chunks[0][-100:] == chunks[1][:100]


def test_invalid_chunk_parameters():
    with pytest.raises(ValueError):
        chunk_text("Hello", chunk_size=100, chunk_overlap=100)


def test_empty_text():
    result = chunk_text("")

    assert result == []


def test_txt_document_processing():
    text = "This is a RAG Harness document. " * 50

    result = process_document(
        file_bytes=text.encode("utf-8"),
        filename="sample.txt",
        chunk_size=100,
        chunk_overlap=20
    )

    assert result["filename"] == "sample.txt"
    assert result["total_chunks"] > 0
    assert result["total_pages"] == 1

    first_chunk = result["chunks"][0]

    assert first_chunk["document_id"] == result["document_id"]
    assert first_chunk["source"] == "sample.txt"
    assert first_chunk["page_number"] is None
    assert "text" in first_chunk


def test_hindi_document_processing():
    text = "यह एक हिंदी भाषा परीक्षण है। " * 30
    result = process_document(
        file_bytes=text.encode("utf-8"),
        filename="hindi.txt",
        chunk_size=100,
        chunk_overlap=20
    )
    assert result["total_chunks"] > 0
    assert "हिंदी" in "".join(
        chunk["text"] for chunk in result["chunks"]
    )
