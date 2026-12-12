
import json

from app.services.evaluation_service import RAGEvaluationService


class FakeGroqService:

    def generate_answer(self, question, context):
        return "The capital of France is Paris."

    def judge(self, prompt):
        return json.dumps({
            "score": 0.95,
            "reason": "The answer is supported by the context."
        })


def test_generate_and_evaluate():

    service = RAGEvaluationService(
        groq_service=FakeGroqService()
    )

    result = service.generate_and_evaluate(
        question="What is the capital of France?",
        context="Paris is the capital of France."
    )

    assert result["answer"] == "The capital of France is Paris."

    assert result["evaluation"]["faithfulness"]["score"] == 0.95

    assert result["evaluation"]["answer_relevance"]["score"] == 0.95


def test_evaluate_answer():

    service = RAGEvaluationService(
        groq_service=FakeGroqService()
    )

    result = service.evaluate_answer(
        question="What is the capital of France?",
        answer="Paris",
        context="Paris is the capital of France."
    )

    assert result["faithfulness"]["score"] == 0.95
    assert result["answer_relevance"]["score"] == 0.95
