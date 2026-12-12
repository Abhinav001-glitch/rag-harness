import re
from uuid import uuid4

def generate_questions(chunk: dict)->list[dict]:
    text = chunk.get("text", "").strip()
    if not text:
        return []

    sentences = re.split(r"(?<=[.!?])\s+", text)
    questions = []
    for sentence in sentences:
        sentence = sentence.strip()
        if len(sentence.strip())<5:
            continue
        question = (f"what information does the document provide about: "
                     f"{sentence[:100]}?")
        questions.append({
            "question_id": str(uuid4()),
            "question": question,
            "ground_truth": sentence,
            "source_chunk_id": chunk["chunk_id"],
            "source_document_id": chunk["document_id"]
        })
    return questions

def generate_evaluation_dataset(chunks: list[dict])->dict:
    dataset_id = str(uuid4())
    evaluation_samples = []
    for chunk in chunks:
        questions = generate_questions(chunk)
        evaluation_samples.extend(questions)

    return{
        "dataset_id":dataset_id,
        "total_questions":len(evaluation_samples),
        "samples":evaluation_samples
    }
