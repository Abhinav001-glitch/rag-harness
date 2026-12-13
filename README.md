# RAG Harness

**A full-stack framework for evaluating Retrieval-Augmented Generation (RAG) systems and detecting performance regressions.**

RAG Harness is an evaluation and experiment-management platform designed to measure RAG pipeline quality across retrieval performance, answer quality, and regression detection.

It combines a Python-based AI evaluation engine, Spring Boot backend, PostgreSQL database, and React dashboard into a containerized application.

## Overview

RAG Harness helps developers systematically evaluate RAG systems instead of relying solely on subjective answer quality.

The platform supports:

- Document ingestion and text chunking.
- Embedding generation and vector retrieval.
- Evaluation dataset management.
- LLM-based answer quality evaluation.
- Retrieval performance measurement using labeled ground truth.
- Experiment and evaluation run management.
- Baseline-versus-candidate regression analysis.
- Persistent evaluation history and reports.

## Architecture

| Component | Technology | Responsibility |
|---|---|---|
| Frontend | React, TypeScript, Vite | Dashboard and experiment management |
| Backend | Java 21, Spring Boot | REST APIs and application services |
| AI Engine | Python 3.11, FastAPI | Document processing, retrieval, and evaluation |
| Database | PostgreSQL 18 | Persistent application data |
| Vector Search | FAISS | Similarity-based document retrieval |
| Embeddings | Sentence Transformers | Text embedding generation |
| LLM Provider | Groq | Answer generation and LLM-as-a-judge |
| Containerization | Docker, Docker Compose | Multi-service deployment |
| CI/CD | GitHub Actions | Automated testing and builds |

### System Workflow

1. Documents are uploaded to the AI Engine.
2. Documents are processed, cleaned, and divided into chunks.
3. Sentence embeddings are generated and indexed using FAISS.
4. Evaluation datasets provide questions, expected answers, and optional ground-truth retrieval labels.
5. The AI Engine retrieves relevant chunks and evaluates generated answers.
6. The Spring Boot backend manages experiments, datasets, evaluation runs, and regression reports.
7. PostgreSQL stores persistent application records.
8. The React dashboard displays evaluation results and regression comparisons.

## Key Features

### 1. Document Ingestion

- Upload and process documents.
- Extract and clean document text.
- Divide documents into overlapping chunks.
- Persist document data for subsequent retrieval.

### 2. Vector Retrieval

- Generate text embeddings using Sentence Transformers.
- Store and search vectors using FAISS.
- Retrieve relevant document chunks using similarity search.

### 3. Evaluation Dataset Management

- Create and manage evaluation datasets.
- Store questions and expected answers.
- Support optional context-based evaluation.
- Support ground-truth relevant chunk identifiers for retrieval evaluation.

### 4. Answer Quality Evaluation

Uses Groq-powered evaluation to assess:

- Faithfulness
- Answer relevance
- Answer correctness

### 5. Retrieval Evaluation

Measures retrieval performance using labeled relevant document chunks.

Supported metrics:

- Precision@K
- Recall@K
- Mean Reciprocal Rank (MRR)
- Normalized Discounted Cumulative Gain (NDCG)

Retrieval metrics depend on the availability of ground-truth relevant chunk identifiers.

### 6. Experiment Management

- Create and manage experiments.
- Execute evaluation runs against datasets.
- Store evaluation results.
- Track metrics across runs.

### 7. Regression Detection

Compare two completed evaluation runs using configurable metric tolerance.

The regression workflow identifies:

- Regressions
- Improvements
- Stable metrics
- Metrics that cannot be compared

The current backend uses a default tolerance of 0.05 for supported quality metrics.

### 8. Interactive Dashboard

The React dashboard provides:

- Experiment overview
- Dataset management
- Evaluation run history
- Metric visualizations
- Regression report generation
- Baseline and candidate comparisons

## Evaluation Metrics

| Category | Metric | Purpose |
|---|---|---|
| Retrieval | Precision@K | Measures the proportion of retrieved results that are relevant |
| Retrieval | Recall@K | Measures how many relevant documents were retrieved |
| Retrieval | MRR | Measures the rank of the first relevant result |
| Retrieval | NDCG | Measures ranking quality with position-based relevance |
| Answer Quality | Faithfulness | Measures whether generated answers are supported by context |
| Answer Quality | Answer Relevance | Measures how relevant an answer is to the question |
| Answer Quality | Answer Correctness | Measures answer correctness against the expected answer |

Metric availability depends on the evaluation workflow and supplied ground-truth information.

## Project Structure

```text
rag-harness/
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
│   │   ├── services/
│   │   └── storage/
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
│   ├── nginx.conf
│   └── package.json
├── data/
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Git
- Docker Desktop
- Docker Compose
- Groq API key

### 1. Clone the repository

```bash
git clone https://github.com/Abhinav001-glitch/rag-harness.git
cd rag-harness
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
POSTGRES_DB=rag_harness_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=replace_with_a_strong_password
```

Create another file at `ai-engine/.env`:

```env
GROQ_API_KEY=your_groq_api_key
```

**Security:** Never commit either environment file or expose API keys in source code.

### 3. Create the document volume

The Docker Compose configuration expects an existing external Docker volume.

```bash
docker volume create rag-harness-documents
```

### 4. Build the backend image

The backend image is referenced by Docker Compose and must be built separately.

Run from the project root:

```bash
docker build -t rag-harness-backend:latest ./backend
```

### 5. Build and start the application

Docker Compose automatically builds the AI Engine and frontend images.

```bash
docker compose up -d --build
```

### 6. Verify the services

```bash
docker compose ps
```

Check the application health endpoints:

```bash
curl http://localhost:8000/health
curl http://localhost:8080/api/health
```

Open the dashboard:

**http://localhost**

## Application Endpoints

| Service | URL |
|---|---|
| React Dashboard | http://localhost |
| Spring Boot Backend | http://localhost:8080 |
| Python AI Engine | http://localhost:8000 |
| FastAPI Swagger Documentation | http://localhost:8000/docs |
| PostgreSQL | localhost:5433 |

The frontend uses Nginx to proxy `/api/` requests to the Spring Boot backend.

All published Docker ports are bound to `127.0.0.1` for local development.

## Running Tests

### Python AI Engine

```bash
cd ai-engine

python -m pip install -r requirements.txt
python -m pytest -v
```

### React Frontend

```bash
cd frontend

npm ci
npm run lint
npm run build
```

### Spring Boot Backend

```bash
cd backend

mvn clean package -DskipTests
```

The backend currently has no automated Java test suite. This command verifies compilation and packaging.

## Continuous Integration

GitHub Actions provides three automated jobs:

| Workflow Job | Checks |
|---|---|
| Python AI Engine Tests | Installs dependencies and runs pytest |
| Spring Boot Backend Build | Builds the backend using Java 21 and Maven |
| React Frontend Checks | Runs ESLint and production build |

The workflow runs on:

- Pushes
- Pull requests
- Manual dispatches

Workflow configuration: `.github/workflows/ci.yml`

## Data Persistence

Docker Compose uses persistent volumes for:

- PostgreSQL application data.
- Uploaded document storage.

To stop the application:

```bash
docker compose down
```

To restart it:

```bash
docker compose up -d
```

**Important:** Do not use `docker compose down -v` unless you intentionally want to remove the managed database volume. Also, do not manually delete the external document volume if you want to preserve uploaded documents.

## Current Scope and Limitations

- Designed as an evaluation and regression-testing framework rather than a production-hosted RAG service.
- Retrieval metrics require labeled ground-truth relevant chunk identifiers.
- Answer quality evaluation depends on the configured Groq service.
- Docker Compose is configured for local development and testing.
- Production authentication, authorization, monitoring, and cloud deployment are not yet implemented.
- Backend automated Java tests remain a future improvement.

## Future Improvements

- Cloud deployment with cost-effective hosting.
- Automated backend integration tests.
- Advanced experiment comparison and analytics.
- Improved observability and monitoring.
- Authentication and role-based access control.
- More comprehensive retrieval evaluation datasets.

## License

No open-source license has been selected yet. Add an appropriate license before distributing the project under open-source terms.

---

**Built as an end-to-end RAG evaluation and regression-monitoring project.**