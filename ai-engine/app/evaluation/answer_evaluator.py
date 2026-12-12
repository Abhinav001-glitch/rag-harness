
import json
import math

from app.evaluation.prompts import (
    ANSWER_CORRECTNESS_PROMPT,
    ANSWER_RELEVANCE_PROMPT,
    FAITHFULNESS_PROMPT
)


class AnswerEvaluator:

    def __init__(self, judge):
        if not callable(judge):
            raise ValueError("judge must be callable function")

        self.judge = judge

    def _evaluate(
        self,
        prompt_template: str,
        question: str,
        answer: str,
        context: str = "",
        expected_answer: str = ""
    ) -> dict:

        prompt = prompt_template.format(
            question=question,
            answer=answer,
            context=context,
            expected_answer=expected_answer
        )

        response = self.judge(prompt)

        try:
            result = json.loads(response)
            score = float(result["score"])
            reason = result["reason"]

        except (
            json.JSONDecodeError,
            KeyError,
            TypeError,
            ValueError
        ) as exc:
            raise ValueError(
                "Judge returned an invalid evaluation response"
            ) from exc

        if not math.isfinite(score) or not 0 <= score <= 1:
            raise ValueError(
                "Evaluation score must be between 0 and 1."
            )

        if not isinstance(reason, str):
            raise ValueError(
                "Evaluation reason must be a string."
            )

        return {
            "score": score,
            "reason": reason
        }

    def evaluate_faithfulness(
        self,
        question: str,
        answer: str,
        context: str
    ) -> dict:

        return self._evaluate(
            prompt_template=FAITHFULNESS_PROMPT,
            question=question,
            answer=answer,
            context=context
        )

    def evaluate_answer_relevance(
        self,
        question: str,
        answer: str
    ) -> dict:

        return self._evaluate(
            prompt_template=ANSWER_RELEVANCE_PROMPT,
            question=question,
            answer=answer
        )

    def evaluate_answer_correctness(
        self,
        question: str,
        answer: str,
        expected_answer: str
    ) -> dict:

        if not expected_answer.strip():
            raise ValueError(
                "Expected answer cannot be empty."
            )

        return self._evaluate(
            prompt_template=ANSWER_CORRECTNESS_PROMPT,
            question=question,
            answer=answer,
            expected_answer=expected_answer
        )

    def evaluate_answer(
        self,
        question: str,
        answer: str,
        context: str,
        expected_answer: str | None = None
    ) -> dict:

        faithfulness = self.evaluate_faithfulness(
            question, answer, context
        )

        relevance = self.evaluate_answer_relevance(
            question, answer
        )

        result = {
            "question": question,
            "answer": answer,
            "faithfulness": faithfulness,
            "answer_relevance": relevance
        }

        if expected_answer is not None:
            result["answer_correctness"] = (
                self.evaluate_answer_correctness(
                    question,
                    answer,
                    expected_answer
                )
            )

        return result
