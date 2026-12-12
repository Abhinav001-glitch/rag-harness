import pytest
from app.evaluation.metrics import precision_at_k,recall_at_k,mean_reciprocal_rank,ndcg_at_k
from app.evaluation.retrieval_evaluator import evaluate_retrieval,evaluate_dataset

def test_precision_at_k():
    retrieved = ["A", "B", "C"]
    relevant = ["A", "C"]
    result = precision_at_k(retrieved, relevant, 3)
    assert result == pytest.approx(2 / 3)

def test_recall_at_k():
    retrieved = ["A", "B", "C"]
    relevant = ["A", "C", "D"]
    result = recall_at_k(retrieved, relevant, 3)
    assert result == pytest.approx(2 / 3)

def test_mrr():
    retrieved = ["A", "B", "C"]
    relevant = ["B", "C"]
    result = mean_reciprocal_rank(retrieved, relevant)
    assert result == pytest.approx(0.5)

def test_mrr_no_relevant_result():
    retrieved = ["A", "B", "C"]
    relevant = ["D"]
    assert mean_reciprocal_rank(
        retrieved,
        relevant
    ) == 0.0

def test_ndcg():
    retrieved = ["A", "B", "C"]
    relevant = ["B", "C"]
    result = ndcg_at_k(retrieved, relevant, 3)
    assert 0 < result < 1

def test_perfect_ndcg():
    retrieved = ["A", "B", "C"]
    relevant = ["A", "B"]
    assert ndcg_at_k(
        retrieved,
        relevant,
        3
    ) == pytest.approx(1.0)

def test_empty_relevant_chunks():
    assert recall_at_k(["A", "B"], [], 2) == 0.0
    assert ndcg_at_k(["A", "B"], [], 2) == 0.0

def test_invalid_k():
    with pytest.raises(ValueError):
        precision_at_k(["A"], ["A"], 0)

def test_retrieval_evaluator():
    result = evaluate_retrieval(
        retrieved_ids=["A", "B", "C"],
        relevant_ids=["A", "C"],
        k=3
    )
    assert "precision@3" in result
    assert "recall@3" in result
    assert "mrr" in result
    assert "ndcg@3" in result


def test_dataset_evaluation():
    cases = [
        {
            "question_id": "q1",
            "retrieved_chunk_ids": ["A", "B"],
            "relevant_chunk_ids": ["A"]
        },
        {
            "question_id": "q2",
            "retrieved_chunk_ids": ["C", "D"],
            "relevant_chunk_ids": ["D"]
        }
    ]
    result = evaluate_dataset(cases, k=2)
    assert result["total_queries"] == 2
    assert len(result["individual_results"]) == 2
    assert "average_metrics" in result


def test_empty_evaluation_dataset():
    with pytest.raises(ValueError):
        evaluate_dataset([])