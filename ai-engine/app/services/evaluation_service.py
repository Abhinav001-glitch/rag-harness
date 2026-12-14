
from statistics import mean

from app.evaluation.answer_evaluator import AnswerEvaluator
from app.evaluation.retrieval_evaluator import evaluate_retrieval
from app.config import settings
from app.services.gemini_service import GeminiService
from app.services.groq_service import GroqService


class RAGEvaluationService:

    def __init__(self, llm_service=None, groq_service=None):

        if llm_service is not None and groq_service is not None:
            raise ValueError(
                "Provide either llm_service or groq_service, not both."
            )

        injected_service = (
            llm_service if llm_service is not None else groq_service
        )

        if injected_service is not None:
            self.llm_service = injected_service

        elif settings.llm_provider.lower() == "gemini":
            self.llm_service = GeminiService()

        elif settings.llm_provider.lower() == "groq":
            self.llm_service = GroqService()

        else:
            raise ValueError(
                f"Unsupported LLM provider: {settings.llm_provider}"
            )

        self.answer_evaluator = AnswerEvaluator(
            judge=self.llm_service.judge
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

        answer = self.llm_service.generate_answer(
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
        retrieval_metric_results = []

        for index, sample in enumerate(samples):

            question = sample.question
            expected_answer = sample.expectedAnswer

            supplied_context = getattr(sample, "context", None)
            relevant_chunk_ids = getattr(
                sample, "relevant_chunk_ids", []
            ) or []

            retrieved_chunks = []
            retrieved_chunk_ids = []
            retrieval_metrics = None

            if relevant_chunk_ids:

                retrieved_chunks = retrieval_service.search(
                    query=question,
                    top_k=top_k
                )

                retrieved_chunk_ids = [
                    chunk["chunk_id"]
                    for chunk in retrieved_chunks
                ]

                retrieval_metrics = evaluate_retrieval(
                    retrieved_ids=retrieved_chunk_ids,
                    relevant_ids=relevant_chunk_ids,
                    k=top_k
                )

                retrieval_metric_results.append(retrieval_metrics)

            if supplied_context and supplied_context.strip():

                context = supplied_context.strip()
                context_source = "dataset"

            else:

                if not retrieved_chunks:
                    retrieved_chunks = retrieval_service.search(
                        query=question,
                        top_k=top_k
                    )

                    retrieved_chunk_ids = [
                        chunk["chunk_id"]
                        for chunk in retrieved_chunks
                    ]

                if not retrieved_chunks:
                    raise ValueError(
                        f"No relevant document chunks found for sample {index + 1}."
                    )

                context = "\n\n".join(
                    chunk["text"] for chunk in retrieved_chunks
                )

                context_source = "retrieval"

            result = self.generate_and_evaluate(
                question=question,
                context=context,
                expected_answer=expected_answer
            )

            evaluation = result["evaluation"]

            results.append({
                "sample_index": index,
                "question": question,
                "expected_answer": expected_answer,
                "generated_answer": result["answer"],
                "context": context,
                "context_source": context_source,
                "retrieved_chunks": retrieved_chunks,
                "retrieved_chunk_ids": retrieved_chunk_ids,
                "relevant_chunk_ids": relevant_chunk_ids,
                "retrieval_metrics": retrieval_metrics,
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

        if retrieval_metric_results:

            metric_names = retrieval_metric_results[0].keys()

            for metric_name in metric_names:
                aggregate_metrics[metric_name] = mean(
                    item[metric_name]
                    for item in retrieval_metric_results
                )

        return {
            "dataset_id": dataset_id,
            "total_samples": len(results),
            "completed_samples": len(results),
            "retrieval_metrics_available": bool(retrieval_metric_results),
            "aggregate_metrics": aggregate_metrics,
            "results": results
        }
