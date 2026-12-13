
import json
from types import SimpleNamespace

import pytest

from app.services.evaluation_service import RAGEvaluationService


class FakeGroqService:

    def generate_answer(self, question, context):
        return "The capital of France is Paris."

    def judge(self, prompt):
        return json.dumps({
            "score": 0.95,
            "reason": "The answer is supported by the context."
        })


class FakeRetrievalService:

    def __init__(self, results=None):
        self.results = results or []
        self.search_calls = []

    def search(self, query, top_k):
        self.search_calls.append({
            "query": query,
            "top_k": top_k
        })
        return self.results


def create_service():
    return RAGEvaluationService(
        groq_service=FakeGroqService()
    )


def test_generate_and_evaluate():

    service = create_service()

    result = service.generate_and_evaluate(
        question="What is the capital of France?",
        context="Paris is the capital of France."
    )

    assert result["answer"] == "The capital of France is Paris."
    assert result["evaluation"]["faithfulness"]["score"] == 0.95
    assert result["evaluation"]["answer_relevance"]["score"] == 0.95


def test_evaluate_answer():

    service = create_service()

    result = service.evaluate_answer(
        question="What is the capital of France?",
        answer="Paris",
        context="Paris is the capital of France."
    )

    assert result["faithfulness"]["score"] == 0.95
    assert result["answer_relevance"]["score"] == 0.95


def test_dataset_evaluation_uses_supplied_context():

    service = create_service()
    retrieval = FakeRetrievalService()

    samples = [
        SimpleNamespace(
            question="What is the capital of France?",
            expectedAnswer="Paris",
            context="Paris is the capital of France."
        )
    ]

    result = service.evaluate_dataset(
        dataset_id="dataset-1",
        samples=samples,
        retrieval_service=retrieval,
        top_k=5
    )

    assert result["total_samples"] == 1
    assert result["completed_samples"] == 1
    assert result["retrieval_metrics_available"] is False
    assert retrieval.search_calls == []

    item = result["results"][0]

    assert item["context_source"] == "dataset"
    assert item["context"] == "Paris is the capital of France."
    assert item["generated_answer"] == "The capital of France is Paris."

    assert item["metrics"]["faithfulness"] == 0.95
    assert item["metrics"]["answer_relevance"] == 0.95
    assert item["metrics"]["answer_correctness"] == 0.95
    assert item["retrieval_metrics"] is None


def test_dataset_evaluation_falls_back_to_retrieval():

    service = create_service()

    retrieval = FakeRetrievalService(
        results=[
            {
                "text": "Paris is the capital of France.",
                "chunk_id": "chunk-1"
            }
        ]
    )

    samples = [
        SimpleNamespace(
            question="What is the capital of France?",
            expectedAnswer="Paris",
            context=None
        )
    ]

    result = service.evaluate_dataset(
        dataset_id="dataset-2",
        samples=samples,
        retrieval_service=retrieval,
        top_k=3
    )

    assert len(retrieval.search_calls) == 1

    item = result["results"][0]

    assert item["context_source"] == "retrieval"
    assert item["context"] == "Paris is the capital of France."
    assert item["retrieved_chunk_ids"] == ["chunk-1"]
    assert result["retrieval_metrics_available"] is False


def test_dataset_evaluation_fails_when_retrieval_is_empty():

    service = create_service()
    retrieval = FakeRetrievalService(results=[])

    samples = [
        SimpleNamespace(
            question="What is the capital of France?",
            expectedAnswer="Paris",
            context=None
        )
    ]

    with pytest.raises(
        ValueError,
        match="No relevant document chunks found for sample 1"
    ):
        service.evaluate_dataset(
            dataset_id="dataset-3",
            samples=samples,
            retrieval_service=retrieval
        )


def test_retrieval_evaluation_with_correct_chunk():

    service = create_service()

    retrieval = FakeRetrievalService(
        results=[
            {"chunk_id": "chunk-1", "text": "Paris is the capital."},
            {"chunk_id": "chunk-2", "text": "France is in Europe."}
        ]
    )

    samples = [
        SimpleNamespace(
            question="What is the capital of France?",
            expectedAnswer="Paris",
            context="Paris is the capital of France.",
            relevant_chunk_ids=["chunk-1"]
        )
    ]

    result = service.evaluate_dataset(
        dataset_id="dataset-4",
        samples=samples,
        retrieval_service=retrieval,
        top_k=5
    )

    item = result["results"][0]

    assert result["retrieval_metrics_available"] is True
    assert item["retrieved_chunk_ids"] == ["chunk-1", "chunk-2"]
    assert item["relevant_chunk_ids"] == ["chunk-1"]

    assert item["retrieval_metrics"]["precision@5"] == 0.2
    assert item["retrieval_metrics"]["recall@5"] == 1.0
    assert item["retrieval_metrics"]["mrr"] == 1.0
    assert item["retrieval_metrics"]["ndcg@5"] == 1.0

    assert result["aggregate_metrics"]["recall@5"] == 1.0


def test_retrieval_evaluation_with_incorrect_chunk():

    service = create_service()

    retrieval = FakeRetrievalService(
        results=[
            {"chunk_id": "wrong-chunk", "text": "Unrelated information."}
        ]
    )

    samples = [
        SimpleNamespace(
            question="What is the capital of France?",
            expectedAnswer="Paris",
            context="Paris is the capital of France.",
            relevant_chunk_ids=["correct-chunk"]
        )
    ]

    result = service.evaluate_dataset(
        dataset_id="dataset-5",
        samples=samples,
        retrieval_service=retrieval,
        top_k=5
    )

    metrics = result["results"][0]["retrieval_metrics"]

    assert metrics["precision@5"] == 0.0
    assert metrics["recall@5"] == 0.0
    assert metrics["mrr"] == 0.0
    assert metrics["ndcg@5"] == 0.0


def test_retrieval_metrics_not_added_without_ground_truth():

    service = create_service()
    retrieval = FakeRetrievalService()

    samples = [
        SimpleNamespace(
            question="What is the capital of France?",
            expectedAnswer="Paris",
            context="Paris is the capital of France."
        )
    ]

    result = service.evaluate_dataset(
        dataset_id="dataset-6",
        samples=samples,
        retrieval_service=retrieval
    )

    assert result["retrieval_metrics_available"] is False

    assert "precision@5" not in result["aggregate_metrics"]
    assert "recall@5" not in result["aggregate_metrics"]
    assert "mrr" not in result["aggregate_metrics"]
    assert "ndcg@5" not in result["aggregate_metrics"]


def test_dataset_context_and_retrieval_evaluation_work_together():

    service = create_service()

    retrieval = FakeRetrievalService(
        results=[
            {"chunk_id": "chunk-1", "text": "Retrieved reference."}
        ]
    )

    samples = [
        SimpleNamespace(
            question="What is the capital of France?",
            expectedAnswer="Paris",
            context="Paris is the capital of France.",
            relevant_chunk_ids=["chunk-1"]
        )
    ]

    result = service.evaluate_dataset(
        dataset_id="dataset-7",
        samples=samples,
        retrieval_service=retrieval,
        top_k=5
    )

    item = result["results"][0]

    assert item["context_source"] == "dataset"
    assert item["context"] == "Paris is the capital of France."
    assert item["retrieval_metrics"]["recall@5"] == 1.0
    assert item["metrics"]["faithfulness"] == 0.95
    assert retrieval.search_calls[0]["top_k"] == 5