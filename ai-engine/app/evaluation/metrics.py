import math

def validate_k(k: int):
    if k<=0:
        raise ValueError("k must be positive")

def precision_at_k(retrieved_ids:list[str], relevant_ids:list[str], k:int)->float:
    validate_k(k)
    relevant = set(relevant_ids)
    retrieved = retrieved_ids[:k]
    relevant_retrieved = sum(
        1 for chunk_id in set(retrieved)
        if chunk_id in relevant
    )
    return relevant_retrieved/k

def recall_at_k(retrieved_ids: list[str], relevant_ids:list[str], k:int)->float:
    validate_k(k)
    relevant = set(relevant_ids)
    if not relevant:
        return 0.0
    retrieved = set(retrieved_ids[:k])
    return len(retrieved & relevant) / len(relevant)

def mean_reciprocal_rank(retrieved_ids: list[str],relevant_ids: list[str])->float:
    relevant = set(relevant_ids)
    for rank, chunk_id in enumerate(retrieved_ids, start=1):
        if chunk_id in relevant:
            return 1.0 / rank
    return 0.0

def ndcg_at_k(retrieved_ids: list[str],relevant_ids: list[str],k: int) -> float:
    validate_k(k)
    relevant = set(relevant_ids)
    if not relevant:
        return 0.0

    retrieved = retrieved_ids[:k]
    dcg = 0.0
    seen = set()

    for rank, chunk_id in enumerate(retrieved, start=1):
        if chunk_id in relevant and chunk_id not in seen:
            dcg += 1.0 / math.log2(rank + 1)
        seen.add(chunk_id)
    ideal_relevant_count = min(k, len(relevant))
    idcg = sum(
        1.0 / math.log2(rank + 1)
        for rank in range(1, ideal_relevant_count + 1)
    )
    return dcg / idcg if idcg else 0.0