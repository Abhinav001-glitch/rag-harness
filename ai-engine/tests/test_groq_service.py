
from types import SimpleNamespace

import pytest

from app.services.groq_service import GroqService


class FakeGroqCompletions:

    def __init__(self, response):
        self.response = response
        self.last_request = None

    def create(self, **kwargs):
        self.last_request = kwargs

        return SimpleNamespace(
            choices=[
                SimpleNamespace(
                    message=SimpleNamespace(
                        content=self.response
                    )
                )
            ]
        )


class FakeGroqClient:

    def __init__(self, response):
        self.completions = FakeGroqCompletions(response)

        self.chat = SimpleNamespace(
            completions=self.completions
        )


def test_generate_answer():

    client = FakeGroqClient("The answer is 42.")

    service = GroqService(
        client=client,
        model="test-model"
    )

    answer = service.generate_answer(
        question="What is the answer?",
        context="The answer is 42."
    )

    assert answer == "The answer is 42."

    request = client.completions.last_request

    assert request["model"] == "test-model"
    assert "response_format" not in request


def test_judge_returns_json():

    response = '{"score": 0.95, "reason": "The answer is supported."}'

    client = FakeGroqClient(response)

    service = GroqService(
        client=client,
        model="test-model"
    )

    result = service.judge(
        "Evaluate the faithfulness of this answer."
    )

    assert result == response

    request = client.completions.last_request

    assert request["response_format"] == {
        "type": "json_object"
    }


def test_generate_answer_rejects_empty_question():

    service = GroqService(
        client=FakeGroqClient("Test")
    )

    with pytest.raises(ValueError):
        service.generate_answer(
            question="",
            context="Some context"
        )


def test_generate_answer_rejects_empty_context():

    service = GroqService(
        client=FakeGroqClient("Test")
    )

    with pytest.raises(ValueError):
        service.generate_answer(
            question="Some question",
            context=""
        )


def test_judge_rejects_empty_prompt():

    service = GroqService(
        client=FakeGroqClient("Test")
    )

    with pytest.raises(ValueError):
        service.judge("")
