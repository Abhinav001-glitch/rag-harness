from app.retrieval.embedding_model import EmbeddingModel
from app.retrieval.vector_store import FaissVectorStore


class RetrievalService:
    def __init__(self,embedding_model=None,vector_store=None):
        self.embedding_model = (embedding_model or EmbeddingModel())
        self.vector_store = (vector_store or FaissVectorStore(embedding_dimension=384))
    def add_chunks(self, chunks: list[dict]) -> int:
        valid_chunks = [
            chunk for chunk in chunks
            if chunk.get("text", "").strip()
        ]
        if not valid_chunks:
            return 0
        texts = [chunk["text"] for chunk in valid_chunks]
        embeddings = self.embedding_model.encode(texts)
        self.vector_store.add(
            chunks=valid_chunks,
            embeddings=embeddings
        )
        return len(valid_chunks)

    def search(self,query: str,top_k: int = 5) -> list[dict]:
        if not query or not query.strip():
            raise ValueError("Search query cannot be empty.")
        if top_k <= 0:
            raise ValueError("top_k must be positive.")
        query_embedding = self.embedding_model.encode([query])

        return self.vector_store.search(
            query_embedding=query_embedding[0],
            top_k=top_k
        )