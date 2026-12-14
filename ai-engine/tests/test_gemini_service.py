
import json
from unittest.mock import MagicMock

import pytest

from app.services.gemini_service import GeminiService


@pytest.fixture
def mock_gemini():
    client = MagicMock()
    service = GeminiService(
        client=client,
        model="gemini-test-model"
    )
    return service, client


def test_generate_answer_success(mock_gemini):
    service, client = mock_gemini

    response = MagicMock()
    response.text = "RAG combines retrieval and generation."

    client.models.generate_content.return_value = response

    result = service.generate_answer(
        "What is RAG?",
        "RAG combines retrieval and generation."
    )

    assert result == response.text
    client.models.generate_content.assert_called_once()


def test_generate_answer_rejects_empty_question(mock_gemini):
    service, _ = mock_gemini

    with pytest.raises(ValueError, match="Question cannot be empty"):
        service.generate_answer(
            "",
            "Some context"
        )


def test_generate_answer_rejects_empty_context(mock_gemini):
    service, _ = mock_gemini

    with pytest.raises(ValueError, match="Context cannot be empty"):
        service.generate_answer(
            "What is RAG?",
            ""
        )


def test_judge_returns_valid_json(mock_gemini):
    service, client = mock_gemini

    expected = {
        "score": 0.95,
        "reason": "The answer is faithful."
    }

    response = MagicMock()
    response.text = json.dumps(expected)

    client.models.generate_content.return_value = response

    result = service.judge("Evaluate this answer.")

    assert json.loads(result) == expected

    call_config = (
        client.models.generate_content.call_args.kwargs["config"]
    )
    assert call_config.response_mime_type == "application/json"


def test_judge_rejects_invalid_json(mock_gemini):
    service, client = mock_gemini

    response = MagicMock()
    response.text = "This is not JSON."

    client.models.generate_content.return_value = response

    with pytest.raises(ValueError, match="invalid evaluation response"):
        service.judge("Evaluate this answer.")


def test_judge_rejects_out_of_range_score(mock_gemini):
    service, client = mock_gemini

    response = MagicMock()
    response.text = json.dumps({
        "score": 1.5,
        "reason": "Invalid score."
    })

    client.models.generate_content.return_value = response

    with pytest.raises(ValueError, match="invalid evaluation response"):
        service.judge("Evaluate this answer.")


def test_judge_rejects_non_string_reason(mock_gemini):
    service, client = mock_gemini

    response = MagicMock()
    response.text = json.dumps({
        "score": 0.8,
        "reason": 123
    })

    client.models.generate_content.return_value = response

    with pytest.raises(ValueError, match="invalid evaluation response"):
        service.judge("Evaluate this answer.")


def test_judge_rejects_empty_prompt(mock_gemini):
    service, _ = mock_gemini

    with pytest.raises(ValueError, match="Evaluation prompt cannot be empty"):
        service.judge("")
