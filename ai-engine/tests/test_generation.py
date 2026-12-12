from app.generation.synthetic_dataset import generate_questions, generate_evaluation_dataset

def sample_chunk():
    return {
        "chunk_id":"doc1_0",
        "document_id":"doc1",
        "text":(
            "The company provides a 30-day refund policy. "
            "Customers must submit their refund requests "
            "within 30 days of purchase."
        )
    }

def test_question_generation():
    questions = generate_questions(sample_chunk())
    for question in questions:
        assert question["source_chunk_id"]=="doc1_0"
        assert question["source_document_id"]=="doc1"

def test_emplty_chunk():
    chunk = sample_chunk()
    chunk['text']=""
    assert generate_questions(chunk)==[]

def test_evaluation_dataset():
    result = generate_evaluation_dataset([sample_chunk()])
    assert result["total_questions"] > 0
    assert len(result["samples"]) == result["total_questions"]
    assert "dataset_id" in result