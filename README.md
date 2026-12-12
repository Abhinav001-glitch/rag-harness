# RAG Harness

**A full-stack framework for evaluating Retrieval-Augmented Generation (RAG) systems and detecting performance regressions.**

RAG Harness provides a centralized environment to manage evaluation datasets, run experiments, assess generated answers, and monitor changes in RAG system quality.

## Overview

RAG Harness evaluates RAG pipelines across answer quality, retrieval quality, and regression monitoring. It combines a Python-based evaluation engine with a Spring Boot backend, PostgreSQL database, and React dashboard.

## Architecture

| Component | Technology | Responsibility |
|---|---|---|
| Frontend | React, TypeScript, Vite | Dashboard and experiment management |
| Backend | Java, Spring Boot | REST APIs and application services |
| AI Engine | Python, FastAPI | Document processing, retrieval, and evaluation |
| Database | PostgreSQL | Persistent application data |
| LLM Provider | Groq | Answer generation and LLM-as-a-judge |
| Containerization | Docker, Docker Compose | Local multi-service deployment |
| CI/CD | GitHub Actions | Automated checks and builds |

## Key Features

- **Document ingestion:** Process and chunk documents for retrieval.
- **Vector retrieval:** Generate embeddings and retrieve relevant document chunks using FAISS.
- **Evaluation datasets:** Manage question-and-expected-answer datasets.
- **Answer evaluation:** Assess faithfulness, answer relevance, and answer correctness.
- **Retrieval evaluation:** Evaluate retrieval quality using supported retrieval metrics.
- **Experiment management:** Create and manage evaluation experiments and runs.
- **Regression detection:** Compare evaluation results and identify quality degradation.
- **Dashboard:** View experiments, datasets, evaluation runs, metrics, and regression reports.

## Evaluation Metrics

The evaluation engine supports:

- Precision@K
- Recall@K
- Mean Reciprocal Rank (MRR)
- Normalized Discounted Cumulative Gain (NDCG)
- Faithfulness
- Answer relevance
- Answer correctness

Metric availability depends on the evaluation workflow and the ground-truth information supplied.

## Project Structure

```text
RAG-Harness/
├── .github/
│   └── workflows/
│       └── ci.yml
├── ai-engine/
│   ├── app/
│   │   ├── evaluation/
│   │   ├── generation/
│   │   ├── ingestion/
│   │   ├── regression/
│   │   ├── retrieval/
│   │   └── services/
│   ├── tests/
│   ├── Dockerfile
│   └── requirements.txt
├── backend/
│   ├── src/
│   ├── Dockerfile
│   └── pom.xml
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   └── package.json
├── reports/
├── docker-compose.yml
└── README.md
```

## Getting Started

### Prerequisites

- Docker Desktop
- Docker Compose
- A Groq API key

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd RAG-Harness
```

### 2. Configure environment variables

Create a root `.env` file:

```env
POSTGRES_DB=rag_harness_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=replace_with_a_strong_password
```

Create `ai-engine/.env`:

```env
GROQ_API_KEY=your_groq_api_key
```

Keep both files private. They must never be committed to Git.

### 3. Build the Docker images

Run these commands from the project root:

```bash
docker build -t rag-harness-ai-engine:latest ./ai-engine

docker build -t rag-harness-backend:latest ./backend

docker build -t rag-harness-frontend:latest ./frontend
```

### 4. Start the application

```bash
docker compose up -d
```

Check service status:

```bash
docker compose ps
```

### 5. Access the application

| Service | URL |
|---|---|
| React Dashboard | http://localhost |
| Spring Boot Backend | http://localhost:8080 |
| Python AI Engine | http://localhost:8000 |
| Python API Documentation | http://localhost:8000/docs |
| PostgreSQL | localhost:5433 |

Stop the services:

```bash
docker compose down
```

To preserve database and document data, do not add `-v` when stopping the application.

## Running Tests

### Python AI Engine

```bash
cd ai-engine

python -m pip install -r requirements.txt
python -m pytest -v
```

### Frontend

```bash
cd frontend

npm ci
npm run lint
npm run build
```

### Backend

```bash
cd backend

mvn clean package -DskipTests
```

## Continuous Integration

GitHub Actions runs three jobs:

1. Python AI engine test suite.
2. Spring Boot backend build.
3. React frontend lint and production build.

The workflow runs on pushes, pull requests, and manual dispatches.

## Current Scope and Limitations

- The project is designed as an evaluation and regression-testing framework, not a production-hosted RAG service.
- Retrieval metrics requiring ground-truth relevant document identifiers depend on the availability of that information.
- Docker Compose is configured for local development and testing.
- Production deployment, authentication, and production-grade operational monitoring are separate deployment concerns.

## Future Improvements

- Cloud deployment with a free-tier hosting setup.
- Improved retrieval evaluation using labeled ground-truth documents.
- More detailed experiment comparisons and regression visualizations.
- Backend automated tests.
- Improved observability and production deployment configuration.

## License

Choose and add an appropriate open-source license before distributing the project publicly.