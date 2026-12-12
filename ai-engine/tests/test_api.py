from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)
def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["project"] == "RAG Harness"
    assert data["service"] == "AI Evaluation Engine"

def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] == "rag-ai-engine"

def test_api_response_format():
    response = client.get("/")
    assert isinstance(response.json(), dict)
    assert "version" in response.json()


def test_document_ingestion_endpoint():
    content = (
        b"This is a sample RAG Harness document. "
        * 30
    )

    response = client.post(
        "/documents/ingest?chunk_size=100&chunk_overlap=20",
        files={
            "file": (
                "sample.txt",
                content,
                "text/plain"
            )
        }
    )
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["filename"] == "sample.txt"
    assert data["total_chunks"] > 0
    assert len(data["chunks"]) == data["total_chunks"]


def test_invalid_file_format():
    response = client.post(
        "/documents/ingest",
        files={
            "file": (
                "sample.docx",
                b"test document",
                "application/octet-stream"
            )
        }
    )
    assert response.status_code == 400


def test_invalid_chunk_configuration():
    response = client.post(
        "/documents/ingest?chunk_size=100&chunk_overlap=100",
        files={
            "file": (
                "sample.txt",
                b"Sample document " * 20,
                "text/plain"
            )
        }
    )

    assert response.status_code == 400
