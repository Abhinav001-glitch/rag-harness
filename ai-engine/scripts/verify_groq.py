
from app.services.groq_service import GroqService
from app.services.evaluation_service import RAGEvaluationService


def main():

    print("\nConnecting to Groq...\n")

    groq = GroqService()

    # Test 1: Answer generation
    question = "What is the capital of France?"
    context = "Paris is the capital and largest city of France."

    print("TEST 1: Answer Generation")

    answer = groq.generate_answer(
        question=question,
        context=context
    )

    print("Generated answer:", answer)

    # Test 2: LLM-as-a-judge
    print("\nTEST 2: Evaluation Judge")

    evaluation_service = RAGEvaluationService(
        groq_service=groq
    )

    result = evaluation_service.evaluate_answer(
        question=question,
        answer=answer,
        context=context
    )

    print("\nFaithfulness:")
    print(result["faithfulness"])

    print("\nAnswer Relevance:")
    print(result["answer_relevance"])

    print("\nGroq integration verified successfully!")


if __name__ == "__main__":
    main()
