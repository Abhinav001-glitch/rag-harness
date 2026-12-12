from app.evaluation.metrics import (
    precision_at_k,
    recall_at_k,
    mean_reciprocal_rank,
    ndcg_at_k
)


def evaluate_retrieval(
    retrieved_ids: list[str],
    relevant_ids: list[str],
    k: int = 5
) -> dict:

    return {
        f"precision@{k}": precision_at_k(
            retrieved_ids,
            relevant_ids,
            k
        ),

        f"recall@{k}": recall_at_k(
            retrieved_ids,
            relevant_ids,
            k
        ),

        "mrr": mean_reciprocal_rank(
            retrieved_ids,
            relevant_ids
        ),

        f"ndcg@{k}": ndcg_at_k(
            retrieved_ids,
            relevant_ids,
            k
        )
    }


def evaluate_dataset(
    evaluation_cases: list[dict],
    k: int = 5
) -> dict:

    if not evaluation_cases:
        raise ValueError("Evaluation dataset cannot be empty.")

    results = []

    for case in evaluation_cases:

        metrics = evaluate_retrieval(
            retrieved_ids=case["retrieved_chunk_ids"],
            relevant_ids=case["relevant_chunk_ids"],
            k=k
        )

        results.append({
            "question_id": case["question_id"],
            "metrics": metrics
        })

    metric_names = results[0]["metrics"].keys()

    averages = {
        metric: sum(
            result["metrics"][metric]
            for result in results
        ) / len(results)
        for metric in metric_names
    }

    return {
        "total_queries": len(results),
        "k": k,
        "average_metrics": averages,
        "individual_results": results
    }