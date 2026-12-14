# RAG Harness

<p align="center">
  <strong>Evaluate, compare, and improve Retrieval-Augmented Generation (RAG) systems.</strong>
</p>

<p align="center">
  A full-stack RAG evaluation platform with document ingestion, vector retrieval, LLM-based answer evaluation, experiment tracking, and regression analysis.
</p>

## Live Application

| Service | Description | Link |
|---|---|---|
| **Main Website** | React dashboard and user interface | [Open RAG Harness](https://rag-harness.vercel.app/) |
| **AI Engine** | Python/FastAPI service for ingestion, retrieval, generation, and evaluation | [Open AI Engine](https://rag-harness.onrender.com/) |
| **Backend API** | Spring Boot service for application APIs and experiment management | [Open Backend](https://rag-harness-backend.onrender.com/) |

> **Note:** The frontend is the main entry point. The AI Engine and Backend are supporting services used by the application. API routes may require specific request methods or payloads, so opening a service's root URL in a browser may not display the application UI.

## Overview

RAG Harness is built to make RAG quality measurable rather than relying only on subjective inspection of generated answers. It brings document processing, retrieval evaluation, answer-quality scoring, experiment management, and regression detection into one workflow.

### What it does

- Ingests documents, extracts text, and splits it into overlapping chunks.
- Generates embeddings and retrieves relevant chunks using vector similarity search.
- Organizes evaluation datasets containing questions and expected answers.
- Evaluates generated answers with an LLM-as-a-judge workflow.
- Measures retrieval quality against labeled relevant chunks.
- Tracks experiments and evaluation runs over time.
- Compares baseline and candidate runs to identify regressions and improvements.
- Presents evaluation history, metrics, and comparisons in a dashboard.

## Architecture & Technology Stack

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React, TypeScript, Vite | Dashboard and experiment management |
| Backend | Java 21, Spring Boot | REST APIs and application services |
| AI Engine | Python 3.11, FastAPI | Document processing, retrieval, generation, and evaluation |
| Database | PostgreSQL / Supabase Database | Persistent application data |
| Vector Search | FAISS | Similarity-based document retrieval |
| Embeddings | Sentence Transformers | Text embedding generation |
| LLM Providers | Google Gemini, Groq | Answer generation and LLM-based evaluation |
| Document Storage | Local storage / Supabase Storage configuration | Uploaded document storage |
| Containerization | Docker, Docker Compose | Local multi-service setup |
| CI/CD | GitHub Actions | Automated tests and build checks |

### High-level workflow

1. A user uploads documents through the application.
2. The AI Engine extracts and cleans the text, then splits it into chunks.
3. Sentence Transformer embeddings are generated and indexed with FAISS.
4. An evaluation dataset supplies questions, expected answers, and optional ground-truth retrieval labels.
5. The AI Engine retrieves relevant chunks and evaluates generated answers.
6. The Spring Boot backend coordinates datasets, experiments, evaluation runs, and regression reports.
7. Application records are persisted in the configured database.
8. The React dashboard presents the results and run comparisons.

## Key Features

### 1. Document Ingestion
- Upload and process documents.
- Extract and clean document text.
- Split content into overlapping chunks.
- Store document data for later retrieval.

### 2. Vector Retrieval
- Generate embeddings with Sentence Transformers.
- Index and search vectors using FAISS.
- Retrieve relevant document chunks through similarity search.

### 3. Evaluation Dataset Management
- Create and manage evaluation datasets.
- Store questions and expected answers.
- Support optional context-based evaluation.
- Include ground-truth relevant chunk identifiers for retrieval scoring.

### 4. Answer Quality Evaluation

LLM-based evaluation assesses:
- **Faithfulness** — whether the answer is supported by the retrieved context.
- **Answer relevance** — whether the answer addresses the question.
- **Answer correctness** — whether the answer matches the expected answer.

The AI Engine configuration supports Google Gemini as the primary provider and Groq as an optional fallback.

### 5. Retrieval Evaluation

When ground-truth relevant chunk identifiers are provided, the platform can calculate:

- **Precision@K** — proportion of the top-K retrieved chunks that are relevant.
- **Recall@K** — proportion of all relevant chunks found in the top-K results.
- **Mean Reciprocal Rank (MRR)** — ranking quality based on the first relevant result.
- **Normalized Discounted Cumulative Gain (NDCG)** — ranking quality with position-sensitive relevance.

> Retrieval metrics depend on the availability and quality of ground-truth relevance labels.

### 6. Experiment Tracking
- Create and manage experiments.
- Run evaluations against datasets.
- Store evaluation results and history.
- Track metrics across multiple runs.

### 7. Regression Detection

Compare two completed evaluation runs to identify:
- Regressions
- Improvements
- Stable metrics
- Metrics that cannot be compared

The backend currently uses a default tolerance of `0.05` for supported quality metrics.

### 8. Dashboard & Reporting
- Experiment overview
- Dataset management
- Evaluation run history
- Metric visualizations
- Regression reports
- Baseline-versus-candidate comparisons

## Evaluation Metrics

| Category | Metric | What it measures |
|---|---|---|
| Retrieval | Precision@K | Relevance of the retrieved top-K results |
| Retrieval | Recall@K | Coverage of the relevant results |
| Retrieval | MRR | Rank of the first relevant result |
| Retrieval | NDCG | Quality of the ranked retrieval list |
| Answer Quality | Faithfulness | Whether the answer is grounded in context |
| Answer Quality | Answer Relevance | Whether the answer addresses the query |
| Answer Quality | Answer Correctness | Whether the answer matches the expected answer |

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

## Getting Started (Local Setup)

### Prerequisites

- Git
- Docker Desktop
- Docker Compose
- Java 21 and Maven (for running/building the backend outside Docker)
- Python 3.11 (for running the AI Engine outside Docker)
- Node.js and npm (for running the frontend outside Docker)
- API credentials for the configured LLM provider

### 1. Clone the repository

```bash
git clone https://github.com/Abhinav001-glitch/rag-harness.git
cd rag-harness
```

### 2. Configure environment variables

Create a `.env` file in the project root. The Compose configuration uses database settings and Supabase connection details:

```env
POSTGRES_DB=rag_harness_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=replace_with_a_strong_password

SUPABASE_DB_HOST=your_supabase_database_host
SUPABASE_DB_NAME=your_database_name
SUPABASE_DB_USERNAME=your_database_username
SUPABASE_DB_PASSWORD=your_database_password
```

Create `ai-engine/.env` for the AI Engine:

```env
GEMINI_API_KEY=your_gemini_api_key

# Optional Groq fallback
GROQ_API_KEY=your_groq_api_key

# Optional, if using Supabase Storage
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
SUPABASE_STORAGE_BUCKET=rag-harness-documents
```

Only configure the credentials for services you use. Check the application configuration before changing provider or storage settings.

**Security:** Never commit `.env` files, database passwords, API keys, or service-role keys. Use your hosting provider's environment-variable settings for deployed services.

### 3. Create the external document volume

The Docker Compose configuration expects the document volume to exist:

```bash
docker volume create rag-harness-documents
```

### 4. Build the backend image

Run from the project root:

```bash
docker build -t rag-harness-backend:latest ./backend
```

### 5. Build and start the application

```bash
docker compose up -d --build
```

### 6. Check service status

```bash
docker compose ps
```

For a local Docker setup, the configured service endpoints are:

| Service | Local URL |
|---|---|
| React Dashboard | http://localhost |
| Spring Boot Backend | http://localhost:8080 |
| Python AI Engine | http://localhost:8000 |
| FastAPI Swagger UI | http://localhost:8000/docs |
| PostgreSQL container port | `5432` (published locally as `5433`) |

AI Engine health check:

```bash
curl http://localhost:8000/health
```

Backend health check:

```bash
curl http://localhost:8080/api/health
```

The Compose file binds published ports to `127.0.0.1` for local development. The frontend's Nginx configuration proxies `/api/` requests to the Spring Boot backend.

## Running Checks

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

The backend build command above verifies compilation and packaging; it does not run an automated Java test suite.

## Continuous Integration

GitHub Actions is configured to run checks for:

| Job | Checks |
|---|---|
| Python AI Engine | Installs dependencies and runs `pytest` |
| Spring Boot Backend | Builds with Java 21 and Maven |
| React Frontend | Runs ESLint and the production build |

The workflow runs on pushes, pull requests, and manual dispatches. Configuration: `.github/workflows/ci.yml`.

## Data Persistence & Shutdown

Docker Compose defines persistent storage for PostgreSQL data and uploaded documents.

Stop the services:

```bash
docker compose down
```

Start them again:

```bash
docker compose up -d
```

**Important:** Avoid `docker compose down -v` unless you intentionally want to remove the Compose-managed volumes. Do not delete the external `rag-harness-documents` volume if you need to retain uploaded documents.

## Current Scope & Limitations

- The project focuses on RAG evaluation and regression testing rather than serving as a general-purpose production RAG platform.
- Retrieval metrics require labeled ground-truth relevant chunk identifiers.
- Answer evaluation depends on the availability and configuration of an LLM provider.
- Docker Compose is primarily intended for local development and testing.
- Production authentication, authorization, and comprehensive monitoring are not yet implemented.
- Automated backend Java tests are a future improvement.

## Potential Future Improvements

- Automated backend integration tests.
- More advanced experiment comparison and analytics.
- Improved observability and monitoring.
- Authentication and role-based access control.
- More comprehensive retrieval evaluation datasets.

## License

No open-source license has been selected yet. Add an appropriate license before distributing the project under open-source terms.

---

<p align="center">
  <strong>RAG Harness</strong><br/>
  Measure RAG quality. Track experiments. Catch regressions.
</p>
