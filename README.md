# HealthBot Copilot

HealthBot Copilot is a full-stack healthcare assistant with a React frontend and a FastAPI/LangGraph backend. It combines conversational AI, patient profile data, RAG over healthcare guidelines, episodic chat memory, image analysis, and web search with a multi-agent workflow.

The first version of the frontend was built with **Streamlit** (`app.py`), which made it quick to
prototype the chat flow, login, and profile editor against the FastAPI backend.

As the project matured, I migrated the frontend to **React (Vite)** for a more flexible,
production-style UI. The React app (`frontend/`) keeps the same features and talks to
the same backend endpoints

> **Medical disclaimer:** This project is a demonstration and not a medical device. It does not replace a licensed healthcare professional. Do not use it for emergency care or rely on it as the sole source of medical advice.

## Features

- Phone-number-based login and patient onboarding
- Editable patient profile, medical history, medications, and allergies
- Intent-aware LangGraph routing
- Parallel clinical analysis from patient and database agents
- PDF-guideline retrieval with FAISS
- Episodic conversation memory per user
- Multimodal chat with base64-encoded image attachments
- Web search for nearby clinics and doctors
- Compliance-oriented final responses
- Live token streaming to the React chat interface
- SQLite persistence with SQLAlchemy

## Agent Architecture

The backend uses a LangGraph state machine:

1. **Orchestrator** - classifies the latest request as clinical, search, or general chat.
2. **Patient Agent** - uses profile context and vision support for symptoms, reports, and prescriptions.
3. **Data Agent** - retrieves relevant patient and clinical data.
4. **Personalization Agent** - combines patient context with retrieved information.
5. **Marketing Agent** - performs Tavily-backed clinic or doctor searches and handles search/booking intent.
6. **Compliance Agent** - produces the final response and asks suitable follow-up questions.

The clinical track runs the patient and data agents in parallel, merges their output, and sends it through personalization before compliance. General chat and search requests follow their corresponding downstream paths.

## Technology Stack

### Frontend

- React 18
- Vite 6
- React Markdown and remark-gfm
- Native Fetch API with streaming response support

### Backend

- Python 3.13+
- FastAPI and Uvicorn
- LangGraph and LangChain
- Groq-hosted Llama and vision models
- SQLAlchemy and SQLite
- FAISS and Hugging Face embeddings
- PyPDF and RAG document ingestion

## Project Structure

```text
.
├── backend/
│   ├── agents/                 # LangGraph agent nodes
│   ├── core/                   # LLM, state, utilities, and workflow
│   ├── data/                   # Source PDFs for RAG ingestion
│   ├── db/                     # SQLAlchemy models and database setup
│   ├── memory/                 # Episodic memory and RAG stores
│   ├── scripts/ingest_rag.py   # PDF-to-FAISS ingestion
│   ├── tools/                  # Database, marketing, and vector tools
│   ├── healthcare_copilot.db   # Local SQLite database
│   └── main.py                 # FastAPI application
├── frontend/
│   ├── src/components/         # Login, chat, onboarding, and profile UI
│   ├── src/api.js              # Backend API and streaming client
│   └── package.json
├── pyproject.toml
└── requirements.txt
```

## Prerequisites

- Python 3.13 or newer
- Node.js 18 or newer and npm
- A Groq API key
- A Tavily API key if web search is used

## Environment Configuration

Create a `.env` file in the repository root:

```dotenv
GROQ_API_KEY=your_groq_api_key
TAVILY_API_KEY=your_tavily_api_key
```

The backend loads this file when started from the repository root or from the `backend` directory. Keep API keys out of source control.

Create `frontend/.env` if the backend is not available at the default URL:

```dotenv
VITE_BACKEND_URL=http://127.0.0.1:8000
```

## Installation

### 1. Install backend dependencies

From the repository root, the recommended setup is:

```powershell
uv sync
```

If `uv` is not available, create a virtual environment and install the package dependencies from `pyproject.toml`:

```powershell
py -3.13 -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -e .
```

### 2. Build the guideline knowledge base

Place one or more healthcare guideline PDFs in `backend/data/`, then run:

```powershell
cd backend
python scripts\ingest_rag.py
cd ..
```

This creates or updates `backend/guidelines_faiss_index/`.

### 3. Install frontend dependencies

```powershell
cd frontend
npm install
cd ..
```

## Running the Application

Open two terminals.

### Terminal 1: Backend

```powershell
cd backend
python main.py
```

The API will be available at `http://127.0.0.1:8000`. Startup also creates or initializes the SQLite tables.

Interactive API documentation is available at:

- Swagger UI: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`

### Terminal 2: Frontend

```powershell
cd frontend
npm run dev
```

Open `http://localhost:5173`.

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/users/phone/{phone_number}` | Check whether a phone number is registered |
| `POST` | `/users/onboard` | Create a patient and profile |
| `GET` | `/users/profile/{user_id}` | Retrieve a patient profile |
| `PUT` | `/users/profile/{user_id}` | Update a patient profile |
| `POST` | `/chat` | Stream a response from the agent workflow |

Example chat request:

```json
{
  "user_id": "pat_example",
  "message": "I have had a persistent headache for three days.",
  "image_base64": null
}
```

The chat endpoint accepts an optional base64 image in `image_base64`. The frontend also supports JPG and PNG attachments.

## Data and Generated Stores

- `backend/healthcare_copilot.db` stores profiles and normalized clinical records.
- `backend/guidelines_faiss_index/` stores the guideline RAG index.
- `backend/faiss_index_memory/` stores episodic chat memory.

SQLite and FAISS files are local runtime data. Back them up or replace them when moving environments.

