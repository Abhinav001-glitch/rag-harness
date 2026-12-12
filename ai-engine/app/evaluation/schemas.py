from pydantic import BaseModel, Field, ConfigDict


class EvaluationSample(BaseModel):
    model_config = ConfigDict(extra="ignore")

    question: str = Field(min_length=1, max_length=5000)
    expectedAnswer: str = Field(min_length=1, max_length=10000)


class DatasetEvaluationRequest(BaseModel):
    dataset_id: str = Field(min_length=1)
    samples: list[EvaluationSample] = Field(min_length=1, max_length=100)
    top_k: int = Field(default=5, ge=1, le=20)