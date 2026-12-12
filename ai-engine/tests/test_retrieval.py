import numpy as np
import pytest
from app.retrieval.vector_store import FaissVectorStore
from app.retrieval.retrieval_service import RetrievalService


class FakeEmbeddingModel:
    def encode(self, texts):
        vectors = {
            "refund policy": [1.0, 0.0, 0.0],
            "refunds are available": [0.9, 0.1, 0.0],
            "machine learning models": [0.0, 1.0, 0.0],
            "what is the refund policy?": [1.0, 0.0, 0.0]
        }
        return np.array([vectors[text] for text in texts],dtype=np.float32)

def sample_chunks():
    return [
        {
            "chunk_id": "doc1_0",
            "document_id": "doc1",
            "text": "refund policy"
        },
        {
            "chunk_id": "doc1_1",
            "document_id": "doc1",
            "text": "refunds are available"
        },
        {
            "chunk_id": "doc2_0",
            "document_id": "doc2",
            "text": "machine learning models"
        }
    ]

def test_vector_store_add():
    store = FaissVectorStore(embedding_dimension=3)
    chunks = sample_chunks()
    embeddings = np.array(
        [
            [1.0, 0.0, 0.0],
            [0.9, 0.1, 0.0],
            [0.0, 1.0, 0.0]
        ],
        dtype=np.float32
    )
    store.add(chunks, embeddings)
    assert store.index.ntotal == 3

def test_vector_store_search():
    store = FaissVectorStore(embedding_dimension=3)
    chunks = sample_chunks()
    embeddings = np.array(
        [
            [1.0, 0.0, 0.0],
            [0.9, 0.1, 0.0],
            [0.0, 1.0, 0.0]
        ],
        dtype=np.float32
    )
    store.add(chunks, embeddings)
    results = store.search(
        np.array([1.0, 0.0, 0.0]),
        top_k=2
    )
    assert len(results) == 2
    assert results[0]["chunk_id"] == "doc1_0"
    assert "similarity_score" in results[0]

def test_retrieval_service():
    service = RetrievalService(
        embedding_model=FakeEmbeddingModel(),
        vector_store=FaissVectorStore(3)
    )
    service.add_chunks(sample_chunks())
    results = service.search(
        "what is the refund policy?",
        top_k=2
    )
    assert len(results) == 2
    assert results[0]["chunk_id"] == "doc1_0"

def test_empty_query():
    service = RetrievalService(
        embedding_model=FakeEmbeddingModel(),
        vector_store=FaissVectorStore(3)
    )

    with pytest.raises(ValueError):
        service.search("")


def test_invalid_top_k():

    service = RetrievalService(
        embedding_model=FakeEmbeddingModel(),
        vector_store=FaissVectorStore(3)
    )
    with pytest.raises(ValueError):
        service.search("refund policy", top_k=0)

def test_mismatched_chunk_and_embedding_count():
    store = FaissVectorStore(3)
    with pytest.raises(ValueError):
        store.add(
            chunks=sample_chunks(),
            embeddings=np.array([[1.0, 0.0, 0.0]])
        )