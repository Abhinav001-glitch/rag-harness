import json
import pytest
from app.evaluation.answer_evaluator import AnswerEvaluator

def fake_judge(prompt):
    if "faithfulness" in prompt.lower():
        return json.dumps({
            "score": 0.95,
            "reason": "The answer is supported by the context."
        })
    return json.dumps({
        "score": 0.90,
        "reason": "The answer addresseses the question."
    })

def test_faithfulness_evaluation():
    evaluator = AnswerEvaluator(fake_judge)
    result = evaluator.evaluate_faithfulness(
        question="What is the refund policy?",
        answer="Customers can request refunds within 30 days.",
        context="The company provides a 30-day refund policy."
    )
    assert result["score"] == 0.95
    assert "reason" in result

def test_answer_relevance():
    evaluator = AnswerEvaluator(fake_judge)
    result = evaluator.evaluate_answer_relevance(
        question="What is the refund policy?",
        answer="Customers can request refunds within 30 days."
    )
    assert result["score"] == 0.90

def test_complete_answer_evaluation():
    evaluator = AnswerEvaluator(fake_judge)
    result = evaluator.evaluate_answer(
        question="What is the refund policy?",
        answer="Customers can request refunds within 30 days.",
        context="The company provides a 30-day refund policy."
    )
    assert "faithfulness" in result
    assert "answer_relevance" in result

def test_invalid_score():
    def invalid_judge(prompt):
        return json.dumps({
            "score": 1.5,
            "reason": "Invalid score"
        })
    evaluator = AnswerEvaluator(invalid_judge)
    with pytest.raises(ValueError):
        evaluator.evaluate_faithfulness("Question","Answer","Context")

def test_invalid_json():
    def invalid_judge(prompt):
        return "This is not valid JSON"
    evaluator = AnswerEvaluator(invalid_judge)
    with pytest.raises(ValueError):
        evaluator.evaluate_answer_relevance(
            "Question",
            "Answer"
        )

def test_invalid_judge():
    with pytest.raises(ValueError):
        AnswerEvaluator("not_callable")

def test_empty_context():
    evaluator = AnswerEvaluator(fake_judge)
    result = evaluator.evaluate_faithfulness(
        question="What is the policy?",
        answer="The policy is 30 days.",
        context=""
    )
    assert 0 <= result["score"] <= 1