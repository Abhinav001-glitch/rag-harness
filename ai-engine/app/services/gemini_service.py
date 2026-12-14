
import json
import re
import threading
import time

from google import genai
from google.genai import types

from app.config import settings


# Shared across GeminiService instances in this Python process.
_REQUEST_INTERVAL_SECONDS = 7.0
_rate_limit_lock = threading.Lock()
_next_request_time = 0.0


def _wait_for_rate_limit():
    global _next_request_time

    with _rate_limit_lock:
        now = time.monotonic()
        wait_time = max(0.0, _next_request_time - now)

        if wait_time:
            time.sleep(wait_time)

        _next_request_time = (
            time.monotonic() + _REQUEST_INTERVAL_SECONDS
        )


def _get_status_code(exc):
    code = getattr(exc, "code", None)

    if code is not None:
        try:
            return int(code)
        except (TypeError, ValueError):
            pass

    match = re.search(r"\b(429|503)\b", str(exc))
    return int(match.group(1)) if match else None


def _get_retry_delay(exc):
    message = str(exc)

    patterns = [
        r"retry in ([\d.]+)s",
        r"retryDelay['\"]?\s*:\s*['\"]([\d.]+)s",
    ]

    for pattern in patterns:
        match = re.search(pattern, message, re.IGNORECASE)

        if match:
            return float(match.group(1))

    return None


class GeminiService:

    def __init__(self, client=None, model: str | None = None):

        self.model = model or settings.gemini_model

        if client is None:
            if not settings.gemini_api_key:
                raise RuntimeError(
                    "GEMINI_API_KEY is missing. "
                    "Add it to the AI Engine environment variables."
                )

            client = genai.Client(
                api_key=settings.gemini_api_key
            )

        self.client = client

    def _generate(
        self,
        prompt: str,
        json_mode: bool = False
    ) -> str:

        config = types.GenerateContentConfig(
            response_mime_type="application/json"
        ) if json_mode else None

        max_retries = 3

        for attempt in range(max_retries + 1):

            _wait_for_rate_limit()

            try:
                response = self.client.models.generate_content(
                    model=self.model,
                    contents=prompt,
                    config=config
                )

                content = response.text

                if not content or not content.strip():
                    raise RuntimeError(
                        "Gemini returned an empty response."
                    )

                return content.strip()

            except Exception as exc:

                status_code = _get_status_code(exc)

                if status_code not in (429, 503):
                    raise RuntimeError(
                        f"Gemini request failed: {type(exc).__name__}. "
                        "Check API availability, quota and configuration."
                    ) from exc

                if attempt >= max_retries:
                    raise RuntimeError(
                        f"Gemini request failed after {max_retries} retries. "
                        f"HTTP status: {status_code}."
                    ) from exc

                if status_code == 429:
                    delay = _get_retry_delay(exc) or 60.0
                else:
                    delay = min(2 ** attempt, 30)

                time.sleep(delay)

        raise RuntimeError("Gemini request failed unexpectedly.")

    def generate_answer(
        self,
        question: str,
        context: str
    ) -> str:

        if not question or not question.strip():
            raise ValueError("Question cannot be empty.")

        if not context or not context.strip():
            raise ValueError("Context cannot be empty.")

        prompt = (
            "You are a question-answering assistant for a "
            "Retrieval-Augmented Generation system.\n"
            "Answer using only the supplied context.\n"
            "Do not invent information.\n"
            "If the context does not contain the answer, "
            "clearly state that the information is unavailable.\n\n"
            f"Context:\n{context}\n\n"
            f"Question:\n{question}\n\n"
            "Provide a clear and concise answer."
        )

        return self._generate(prompt)

    def judge(self, prompt: str) -> str:

        if not prompt or not prompt.strip():
            raise ValueError(
                "Evaluation prompt cannot be empty."
            )

        judge_prompt = (
            "You are an impartial RAG evaluation judge.\n"
            "Follow the evaluation instructions carefully.\n"
            "Return a JSON object containing exactly two fields:\n"
            "- score: a number between 0 and 1\n"
            "- reason: a string\n"
            "Do not include Markdown or text outside JSON.\n\n"
            f"Evaluation instructions:\n{prompt}"
        )

        response = self._generate(
            judge_prompt,
            json_mode=True
        )

        try:
            result = json.loads(response)
            score = float(result["score"])
            reason = result["reason"]

            if not 0 <= score <= 1:
                raise ValueError("Invalid score range.")

            if not isinstance(reason, str):
                raise ValueError("Invalid reason type.")

        except (json.JSONDecodeError, KeyError, TypeError, ValueError) as exc:
            raise ValueError(
                "Gemini returned an invalid evaluation response."
            ) from exc

        return response
