
from datetime import datetime, timezone

from fastapi import FastAPI, UploadFile, File, HTTPException, Query

from app.ingestion.document_processor import process_document
from app.storage.document_store import DocumentStore
from app.retrieval.retrieval_service import RetrievalService
from app.services.evaluation_service import RAGEvaluationService
from app.evaluation.schemas import DatasetEvaluationRequest

from pydantic import BaseModel, Field

import logging
logger = logging.getLogger(__name__)

app = FastAPI(
    title="RAG Harness AI Engine",
    description="Automated RAG Evaluation and Regression Testing Framework",
    version="0.2.0"
)
class RequestBodyDebugMiddleware:

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):

        if (
            scope["type"] != "http"
            or scope["path"] != "/evaluate/dataset"
        ):
            await self.app(scope, receive, send)
            return

        body_parts = []

        async def receive_wrapper():
            message = await receive()

            if message["type"] == "http.request":
                body_parts.append(message.get("body", b""))

            return message

        await self.app(scope, receive_wrapper, send)

        body = b"".join(body_parts)

        print("\n========== INCOMING REQUEST DEBUG ==========")
        print("Method:", scope["method"])
        print("Path:", scope["path"])

        headers = {
            key.decode("latin-1"): value.decode("latin-1")
            for key, value in scope["headers"]
        }

        print("Content-Type:", headers.get("content-type"))
        print("Content-Length:", headers.get("content-length"))
        print("Transfer-Encoding:", headers.get("transfer-encoding"))
        print("Actual body length:", len(body))
        print("Actual body:", body.decode("utf-8", errors="replace"))
        print("============================================\n")


app.add_middleware(RequestBodyDebugMiddleware)


document_store = DocumentStore()
stored_documents = []
retrieval_service = None

class SearchRequest(BaseModel):
    query: str = Field(min_length=1)
    top_k: int = Field(default=5, ge=1, le=20)

class EvaluationRequest(BaseModel):
    question: str = Field(min_length=1, max_length=5000)
    top_k: int = Field(default=5, ge=1, le=20)

@app.on_event("startup")
def load_persisted_documents():
    global stored_documents

    stored_documents = document_store.load_all_documents()

    print(
        f"Loaded {len(stored_documents)} persisted documents."
    )


def get_retrieval_service():
    global retrieval_service

    if retrieval_service is None:
        retrieval_service = RetrievalService()

        for document in stored_documents:
            retrieval_service.add_chunks(document["chunks"])

    return retrieval_service


@app.get("/")
def root():
    return {
        "project": "RAG Harness",
        "service": "AI Evaluation Engine",
        "version": "0.2.0",
        "message": "RAG Harness AI Engine is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "rag-ai-engine",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


@app.post("/documents/ingest")
async def ingest_document(
    file: UploadFile = File(...),
    chunk_size: int = Query(default=500, ge=50, le=10000),
    chunk_overlap: int = Query(default=100, ge=0, le=9999)
):
    if chunk_overlap >= chunk_size:
        raise HTTPException(
            status_code=400,
            detail="Chunk overlap must be smaller than chunk size."
        )

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="Filename is required."
        )

    try:
        file_bytes = await file.read(10 * 1024 * 1024 + 1)

        if len(file_bytes) > 10 * 1024 * 1024:
            raise HTTPException(
                status_code=413,
                detail="File size exceeds the 10 MB limit."
            )

        result = process_document(
            file_bytes=file_bytes,
            filename=file.filename,
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap
        )

        if result["total_chunks"] == 0:
            raise HTTPException(
                status_code=422,
                detail="No extractable text found in the document."
            )

        # Persist the processed document.
        document_store.save_document(result)

        # Add the document to in-memory storage.
        stored_documents.append(result)

        # Update the retrieval index exactly once.
        if retrieval_service is None:
            # Initializes the service and loads all stored documents,
            # including the document just uploaded.
            get_retrieval_service()
        else:
            # The service already exists, so add only the new chunks.
            retrieval_service.add_chunks(result["chunks"])

        return {
            "status": "success",
            "message": "Document processed and stored successfully.",
            "data": {
                "document_id": result["document_id"],
                "filename": result["filename"],
                "total_pages": result["total_pages"],
                "total_chunks": result["total_chunks"],
                "chunks": result["chunks"]
            }
        }

    except HTTPException:
        raise

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc)
        ) from exc

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Document processing or storage failed."
        ) from exc

    finally:
        await file.close()


@app.get("/documents")
def list_documents():
    return {
        "total_documents": len(stored_documents),
        "documents": document_store.get_all_documents()
    }

@app.post("/documents/search")
def search_documents(request: SearchRequest):

    try:
        service = get_retrieval_service()

        results = service.search(
            query=request.query,
            top_k=request.top_k
        )

        return {
            "status": "success",
            "query": request.query,
            "total_results": len(results),
            "results": results
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc)
        ) from exc

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Document search failed."
        ) from exc

@app.post("/evaluate")
def evaluate_question(request: EvaluationRequest):

    try:
        # Retrieve relevant document chunks.
        service = get_retrieval_service()

        retrieved_chunks = service.search(
            query=request.question,
            top_k=request.top_k
        )

        if not retrieved_chunks:
            raise HTTPException(
                status_code=422,
                detail="No relevant document chunks found."
            )

        # Combine retrieved chunks into evaluation context.
        context = "\n\n".join(
            chunk["text"] for chunk in retrieved_chunks
        )

        # Generate and evaluate the answer using Groq.
        evaluator = RAGEvaluationService()

        result = evaluator.generate_and_evaluate(
            question=request.question,
            context=context
        )

        return {
            "status": "success",
            "question": request.question,
            "answer": result["answer"],
            "retrieved_chunks": retrieved_chunks,
            "evaluation": result["evaluation"]
        }

    except HTTPException:
        raise

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc)
        ) from exc

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Evaluation failed."
        ) from exc

@app.post("/evaluate/dataset")
def evaluate_dataset(request: DatasetEvaluationRequest):

    try:
        service = get_retrieval_service()

        evaluator = RAGEvaluationService()

        result = evaluator.evaluate_dataset(
            dataset_id=request.dataset_id,
            samples=request.samples,
            retrieval_service=service,
            top_k=request.top_k
        )

        return {
            "status": "success",
            **result
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail=str(exc)
        ) from exc

    except Exception as exc:
        logger.exception("Dataset evaluation failed")
        raise HTTPException(
            status_code=500,
            detail=f"Dataset evaluation failed: {type(exc).__name__}: {exc}"
        ) from exc