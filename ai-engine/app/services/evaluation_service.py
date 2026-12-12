
from statistics import mean

from app.evaluation.answer_evaluator import AnswerEvaluator
from app.services.groq_service import GroqService


class RAGEvaluationService:

    def __init__(self, groq_service=None):
        self.groq_service = groq_service or GroqService()

        self.answer_evaluator = AnswerEvaluator(
            judge=self.groq_service.judge
        )

    def evaluate_answer(
        self,
        question: str,
        answer: str,
        context: str,
        expected_answer: str | None = None
    ) -> dict:

        return self.answer_evaluator.evaluate_answer(
            question=question,
            answer=answer,
            context=context,
            expected_answer=expected_answer
        )

    def generate_and_evaluate(
        self,
        question: str,
        context: str,
        expected_answer: str | None = None
    ) -> dict:

        answer = self.groq_service.generate_answer(
            question=question,
            context=context
        )

        evaluation = self.evaluate_answer(
            question=question,
            answer=answer,
            context=context,
            expected_answer=expected_answer
        )

        return {
            "question": question,
            "answer": answer,
            "context": context,
            "expected_answer": expected_answer,
            "evaluation": evaluation
        }

    def evaluate_dataset(
        self,
        dataset_id: str,
        samples: list,
        retrieval_service,
        top_k: int = 5
    ) -> dict:

        results = []

        for index, sample in enumerate(samples):

            question = sample.question
            expected_answer = sample.expectedAnswer

            retrieved_chunks = retrieval_service.search(
                query=question,
                top_k=top_k
            )

            if not retrieved_chunks:
                raise ValueError(
                    f"No relevant document chunks found for sample {index + 1}."
                )

            retrieved_context = "\n\n".join(
                chunk["text"] for chunk in retrieved_chunks
            )

            result = self.generate_and_evaluate(
                question=question,
                context=retrieved_context,
                expected_answer=expected_answer
            )

            evaluation = result["evaluation"]

            results.append({
                "sample_index": index,
                "question": question,
                "expected_answer": expected_answer,
                "generated_answer": result["answer"],
                "retrieved_chunks": retrieved_chunks,
                "metrics": {
                    "faithfulness": evaluation["faithfulness"]["score"],
                    "answer_relevance": evaluation["answer_relevance"]["score"],
                    "answer_correctness": evaluation["answer_correctness"]["score"]
                },
                "reasons": {
                    "faithfulness": evaluation["faithfulness"]["reason"],
                    "answer_relevance": evaluation["answer_relevance"]["reason"],
                    "answer_correctness": evaluation["answer_correctness"]["reason"]
                }
            })

        aggregate_metrics = {
            "faithfulness": mean(
                item["metrics"]["faithfulness"] for item in results
            ),
            "answer_relevance": mean(
                item["metrics"]["answer_relevance"] for item in results
            ),
            "answer_correctness": mean(
                item["metrics"]["answer_correctness"] for item in results
            )
        }

        return {
            "dataset_id": dataset_id,
            "total_samples": len(results),
            "completed_samples": len(results),
            "aggregate_metrics": aggregate_metrics,
            "results": results
        }