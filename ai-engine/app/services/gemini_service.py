
import json

from google import genai
from google.genai import types

from app.config import settings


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

        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=prompt,
                config=config
            )

            content = response.text

        except Exception as exc:
            raise RuntimeError(
                f"Gemini request failed: {type(exc).__name__}. "
                "Check API availability, quota and configuration."
            ) from exc

        if not content or not content.strip():
            raise RuntimeError(
                "Gemini returned an empty response."
            )

        return content.strip()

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
