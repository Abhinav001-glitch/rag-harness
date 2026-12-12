import faiss
import numpy as np

class FaissVectorStore:
    def __init__(self, embedding_dimension: int=384):
        self.embedding_dimension = embedding_dimension
        self.index = faiss.IndexFlatIP(embedding_dimension)
        self.chunks = []

    def add(self, chunks:list[dict], embeddings):
        if len(chunks)!=len(embeddings):
            raise ValueError("no. of chunks and embeddings must match")
        if not chunks:
            return
        vectors = np.asarray(embeddings, dtype=np.float32)

        if vectors.ndim != 2:
            raise ValueError("Embeddings must be a 2D array.")
        if vectors.shape[1] != self.embedding_dimension:
            raise ValueError("Embedding dimension mismatch.")
        if not np.isfinite(vectors).all():
            raise ValueError("Embeddings contain invalid values.")

        norms = np.linalg.norm(vectors, axis=1)
        if np.any(norms==0):
            raise ValueError("zero-length embeddings are not supported")
        vectors = vectors.copy()
        faiss.normalize_L2(vectors)

        self.index.add(vectors)
        self.chunks.extend(chunks)

    def search(self, query_embedding, top_k: int=5)->list[dict]:
        if top_k <= 0:
            raise ValueError("top_k must be positive.")
        if self.index.ntotal == 0:
            return []

        query_vector = np.asarray(
            query_embedding,
            dtype=np.float32
        ).reshape(1, -1)

        if query_vector.shape[1] != self.embedding_dimension:
            raise ValueError("Query embedding dimension mismatch.")
        if not np.isfinite(query_vector).all():
            raise ValueError("Query embedding contains invalid values.")
        if np.linalg.norm(query_vector) == 0:
            raise ValueError("Query embedding cannot be zero.")

        query_vector = query_vector.copy()
        faiss.normalize_L2(query_vector)
        k = min(top_k, self.index.ntotal)
        scores, indices = self.index.search(query_vector,k)
        results = []

        for score, index in zip(scores[0], indices[0]):
            if index==-1:
                continue
            chunk= self.chunks[index].copy()
            results.append({
                **chunk,
                "similarity_score": float(score)
            })
        return results
