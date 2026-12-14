
from groq import Groq, RateLimitError, APIConnectionError, APITimeoutError
from app.config import settings


class GroqService:

    def __init__(self, client=None, model: str | None = None):

        self.model = model or settings.groq_model

        if client is None:
            if not settings.groq_api_key:
                raise RuntimeError(
                    "GROQ_API_KEY is missing. "
                    "Add it to the ai-engine environment variables."
                )

            client = Groq(api_key=settings.groq_api_key)

        self.client = client

    def _chat(
        self,
        messages: list[dict],
        json_mode: bool = False,
        max_completion_tokens: int = 1024
    ) -> str:

        request = {
            "model": self.model,
            "messages": messages,
            "max_completion_tokens": max_completion_tokens
        }

        if json_mode:
            request["response_format"] = {
                "type": "json_object"
            }

        try:
            response = self.client.chat.completions.create(**request)

        except RateLimitError as exc:
            raise RuntimeError(
                "Groq rate limit exceeded. "
                "The provider has temporarily rejected requests. "
                "Please wait for the quota reset before retrying."
            ) from exc

        except APITimeoutError as exc:
            raise RuntimeError(
                "Groq request timed out. Please retry later."
            ) from exc

        except APIConnectionError as exc:
            raise RuntimeError(
                "Unable to connect to Groq. Check provider availability."
            ) from exc

        content = response.choices[0].message.content

        if not content or not content.strip():
            raise RuntimeError("Groq returned an empty response.")

        return content.strip()

    def generate_answer(self, question: str, context: str) -> str:

        if not question or not question.strip():
            raise ValueError("Question cannot be empty.")

        if not context or not context.strip():
            raise ValueError("Context cannot be empty.")

        messages = [
            {
                "role": "system",
                "content": (
                    "You are a question-answering assistant "
                    "for a Retrieval-Augmented Generation system. "
                    "Answer using only the supplied context. "
                    "Do not invent information. "
                    "If the context does not contain the answer, "
                    "clearly state that the information is unavailable."
                )
            },
            {
                "role": "user",
                "content": (
                    f"Context:\n{context}\n\n"
                    f"Question:\n{question}\n\n"
                    "Provide a clear and concise answer."
                )
            }
        ]

        return self._chat(
            messages=messages,
            max_completion_tokens=1024
        )

    def judge(self, prompt: str) -> str:

        if not prompt or not prompt.strip():
            raise ValueError("Evaluation prompt cannot be empty.")

        messages = [
            {
                "role": "system",
                "content": (
                    "You are an impartial RAG evaluation judge. "
                    "Follow the evaluation instructions carefully. "
                    "Return a valid JSON object containing exactly "
                    "two fields: score and reason. "
                    "The score must be a number between 0 and 1. "
                    "The reason must be a string. "
                    "Do not include Markdown or text outside JSON."
                )
            },
            {
                "role": "user",
                "content": prompt
            }
        ]

        return self._chat(
            messages=messages,
            json_mode=True,
            max_completion_tokens=512
        )
