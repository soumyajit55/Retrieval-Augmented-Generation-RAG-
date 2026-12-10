# 🧠 Second Brain: Multi-Format RAG & Document Intelligence Platform

<p align="center">
  <img src="https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Python%203.12-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python 3.12" />
  <img src="https://img.shields.io/badge/React%2019-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite%208-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS_v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Google%20Gemini-8E75B2?style=for-the-badge&logo=google&logoColor=white" alt="Google Gemini" />
  <img src="https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
</p>

<p align="center">
  <strong>Transform your PDFs, Word documents, text notes, and images into an interactive, queryable Second Brain with streaming AI answers, verifiable inline citations, and an integrated document workspace.</strong>
</p>

---

## 📑 Table of Contents

- [✨ Overview](#-overview)
- [⚡ Key Highlights & Recent Upgrades](#-key-highlights--recent-upgrades)
- [🏗️ System Architecture](#️-system-architecture)
- [📂 Supported File Formats](#-supported-file-formats)
- [🎯 RAG Pipeline: How It Works](#-rag-pipeline-how-it-works)
- [💻 Tech Stack](#-tech-stack)
- [🚀 Quickstart & Installation](#-quickstart--installation)
  - [Prerequisites](#prerequisites)
  - [Option A: Run Backend with Docker (Recommended)](#option-a-run-backend-with-docker-recommended)
  - [Option B: Manual Local Backend Setup](#option-b-manual-local-backend-setup)
  - [Frontend Setup](#frontend-setup)
- [📡 API Documentation](#-api-documentation)
- [📁 Project Structure](#-project-structure)
- [🛡️ Security & Privacy](#️-security--privacy)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)

---

## ✨ Overview

**Second Brain** is an end-to-end Retrieval-Augmented Generation (RAG) platform built for students, researchers, and knowledge workers. Upload lecture notes, textbooks, Word documents, plain text files, or scanned diagrams, ask questions in natural language, and inspect every claim alongside exact grounded excerpts from your original sources.

---

## ⚡ Key Highlights & Recent Upgrades

### Frontend Workspace (`client/`)
- **Midnight Editorial Design System**: Unified dark-mode palette (`#0C100F` surface, `#101512` sidebar, `#191F1C` elevated containers, `#B6D5C1` sage accent) paired with `Instrument Sans`, `Newsreader Italic`, and `Red Hat Mono`. *(Light mode toggle is currently disabled with dark mode enforced by default via `ThemeContext` while a dedicated light palette is finalized.)*
- **Editorial Marketing & Onboarding Pages**:
  - **Landing Page (`/`)**: Hero showcase (*"Ask your notes. See the source."*), engraved SVG open-book contour backdrop, interactive demo, library preview, and CTA.
  - **How It Works (`/how-it-works`)**: Step-by-step RAG walkthrough, grounded citation breakdown, and interactive FAQ.
  - **Authentication (`/login`, `/register`)**: Split-screen Sign In / Registration workspace with paper-cut book artwork and inline validation.
- **Full AI Chatbot Workspace (`/chat` & `/chat/:conversationId`)**:
  - **Collapsible History Sidebar**: Expands on desktop (`256px`) or collapses to a compact icon rail (`56px`), with mobile Chakra Drawer navigation, date-grouped threads (`Pinned`, `Today`, `Yesterday`, `Previous 7 days`, `Previous 30 days`, `Older`), inline rename, pin/unpin, delete confirmation, and `⌘K` / `Ctrl+K` command-palette history search.
  - **Welcome & Expanding Drag-and-Drop Composer**: Personalised greeting, editable starter prompts, `react-dropzone` drag-and-drop, 20 MB per-file validation, real-time XHR upload progress chips, `"Choose from My Library"` picker, IME-safe `Enter`/`Shift+Enter`, and active `Stop` generation controls.
  - **Real-Time SSE Streaming & Rich Markdown**: Streams token deltas smoothly over `POST /chat/ask/stream`, renders GitHub-Flavored Markdown tables, copyable code blocks, and LaTeX equations (`remark-gfm`, `remark-math`, `rehype-katex`), and uses `@tanstack/react-virtual` automatically for long threads (`25+` turns).
  - **Interactive Citations & Universal Document Preview Modal**: Hover/focus inline `[1]`, `[2]` pills for excerpt previews, expand the `Sources` accordion, or open the lazy-loaded Document Preview Modal supporting **PDF** (`react-pdf` pagination + zoom/fit width), **DOCX** (`mammoth` + `DOMPurify`), **TXT** (search-highlighted text), and zoomable **Images** (`PNG`, `JPG`, `JPEG`).
- **My Library Workspace (`/library`)**:
  - Collapsible workspace sidebar (`All files`, `Conversations`, `Recent`, file-type counts), `⌘K` search, sorting, List/Grid switching, incremental pagination (`Load more files`), lazy **Document Details Drawer**, file downloads, delete confirmation preserving conversation history, and `Continue chat →` routing directly back into `/chat/:conversationId`.
- **Bundle & Cross-Device Performance**: Route-level `React.lazy` code splitting (`72.60 kB` main JS entry chunk), manual Rolldown vendor chunking, `100dvh` mobile-safe layout with safe-area insets, async image decoding, and `prefers-reduced-motion` support across Framer Motion animations.

### Backend (`rag_backend/`)
- **Dockerized FastAPI Runtime**: Containerised with `Dockerfile`, `docker-compose.yml` (`rag-backend` on port `8000` + optional `--profile local-mongo` MongoDB container), and `.env.example`.
- **Bearer Token Session & Ownership Enforcement**: `resolve_authorized_email` validates `Authorization: Bearer <token>` (or `?token=`) against MongoDB `Users` across all document and conversation endpoints, preventing cross-user access.
- **Persistent Multi-Turn Threads & SSE Streaming**: Normalizes legacy single-turn records and multi-turn threads in `conversations.json`, adds contextual follow-up retrieval history + inline numbered citations (`document_id`, `ref_number`), caches image OCR text (`.ocr.txt`), and exposes `POST /chat/ask`, `POST /chat/ask/stream`, `PATCH /conversations/{id}`, `DELETE /conversations/{id}`, and `POST /conversations/{id}/reply`.
- **Lightweight Document Previews**: `GET /documents/{id}/preview` returns opening text excerpts (PDF page 1, DOCX paragraphs, TXT) or image metadata without invoking external Gemini quotas.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Client ["Frontend (React 19 + Vite 8 + Tailwind v4 + Chakra UI v3)"]
        Router["Lazy Routes (/, /how-it-works, /login, /chat, /library)"]
        ChatUI["ChatPage + SSE Stream + Markdown/KaTeX + Citation Preview"]
        LibUI["LibraryPage + List/Grid + Details Drawer"]
        RQ["TanStack Query Cache + Bearer Token Client (lib/api.js)"]

        Router --> ChatUI
        Router --> LibUI
        ChatUI --> RQ
        LibUI --> RQ
    end

    subgraph Backend ["Backend (FastAPI + Python 3.12 · Docker)"]
        FastAPI["FastAPI Router + Auth Guard (resolve_authorized_email)"]

        subgraph Auth ["User Auth"]
            AuthRoutes["/register, /login, /auth/me"]
            Bcrypt["bcrypt + UUID Token"]
            Mongo[(MongoDB Users)]
            AuthRoutes --> Bcrypt --> Mongo
        end

        subgraph Ingestion ["Ingestion & Preview Engine"]
            PyMuPDF["PyMuPDF (PDF)"]
            Docx["python-docx (DOCX)"]
            Txt["UTF-8 Reader (TXT)"]
            VisionOCR["Gemini Vision OCR + .ocr.txt Cache"]
        end

        subgraph RAGCore ["Contextual RAG Pipeline"]
            Chunker["Sentence Chunker (6 sentences, overlap 2)"]
            Embedder["gemini-embedding-2"]
            Retriever["Balanced Multi-Source Cosine Retrieval"]
            LLM["gemini-3.5-flash-lite (JSON & SSE Stream)"]
            Chunker --> Embedder --> Retriever --> LLM
        end

        subgraph Storage ["Thread-Safe Persistence (document_storage/)"]
            Files["Uploaded Files + OCR Cache"]
            MetaJSON["metadata.json"]
            ConvJSON["conversations.json (Multi-Turn Threads)"]
        end
    end

    RQ -->|Vite /api Proxy or API Base URL| FastAPI
    FastAPI --> Auth
    FastAPI --> Ingestion
    Ingestion --> RAGCore
    FastAPI --> Storage
    RAGCore -->|SSE Deltas / Grounded Citations| RQ
```

---

## 📂 Supported File Formats

| Format | Extension | Backend Extractor | Frontend Previewer |
| :--- | :--- | :--- | :--- |
| **PDF Documents** | `.pdf` | `PyMuPDF` (`pymupdf`) | `react-pdf` (`pdfjs-dist` worker, pagination & zoom) |
| **Word Documents** | `.docx` | `python-docx` | `mammoth` HTML conversion + `DOMPurify` |
| **Text Documents** | `.txt` | Native UTF-8 IO | Preformatted monospace with citation highlighting |
| **Images & Scans** | `.png`, `.jpg`, `.jpeg` | `gemini-3.5-flash-lite` OCR (cached) | Zoomable image viewer (`fit screen` / zoom `%`) |

*(Maximum upload size: **20 MB per file**.)*

---

## 🎯 RAG Pipeline: How It Works

1. **Multimodal Text & OCR Extraction**: Text is extracted via `PyMuPDF` (`.pdf`), `python-docx` (`.docx`), UTF-8 decoding (`.txt`), or Gemini Vision OCR (`.png`/`.jpg`/`.jpeg`, cached to `.ocr.txt` on disk for fast follow-ups).
2. **Sentence Chunking with Sliding Overlap**: Text is split into **6-sentence chunks** with a **2-sentence overlap**, prefixed with `[filename]` when querying multiple files.
3. **Contextual Query Enrichment**: Short or pronoun-heavy follow-up questions (`build_retrieval_query`) are paired with the prior turn's topic before embedding.
4. **Balanced Multi-Source Cosine Retrieval**: Embeds chunks and query with `gemini-embedding-2`, guarantees top chunks from every attached document to avoid multi-document starvation, and selects top passages globally.
5. **Grounded Streaming / JSON Synthesis**: Sends numbered excerpts (`[1]`, `[2]`, ...) plus recent turn history to `gemini-3.5-flash-lite`, returning Markdown/LaTeX answers with clickable inline citation metadata (`document_id`, `source_file`, `similarity_score`, `text_snippet`).

---

## 💻 Tech Stack

### Frontend (`client/`)
- **Core**: React `19.2`, Vite `8.3`, React Router `7.18`
- **UI & Styling**: Tailwind CSS `v4`, Chakra UI `v3.38`, Framer Motion `15`, Lucide React
- **State & Performance**: `@tanstack/react-query`, `@tanstack/react-virtual`
- **Markdown & File Viewers**: `react-markdown`, `remark-gfm`, `remark-math`, `rehype-katex`, `katex`, `react-pdf`, `mammoth`, `dompurify`, `react-dropzone`

### Backend (`rag_backend/`)
- **Core**: FastAPI, Uvicorn (`uvicorn[standard]`), Python `3.12`
- **AI & Embeddings**: `google-genai` (`gemini-3.5-flash-lite`, `gemini-embedding-2`)
- **Document & Auth Libraries**: `pymupdf`, `python-docx`, `Pillow`, `numpy`, `bcrypt`, `pymongo`, `python-dotenv`, `python-multipart`
- **Containerisation**: Docker & Docker Compose

---

## 🚀 Quickstart & Installation

### Prerequisites
- **Option A (Docker Backend)**: [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
- **Option B (Local Python Backend)**: Python `3.11+`
- **Frontend**: Node.js `18+` and `npm`
- **Database & AI**: MongoDB Atlas URI (or local Docker MongoDB profile) + Google Gemini API key from [Google AI Studio](https://aistudio.google.com/)

First, clone the repository and configure environment variables:

```bash
git clone https://github.com/Akash10-cell/Retrieval-Augmented-Generation-RAG-.git
cd Retrieval-Augmented-Generation-RAG-
cp rag_backend/.env.example rag_backend/.env
```

Edit `rag_backend/.env`:

```env
gemini-api-key=your_gemini_api_key_here
my_mongo_uri=mongodb+srv://<username>:<password>@cluster.mongodb.net/?retryWrites=true&w=majority
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

---

### Option A: Run Backend with Docker (Recommended)

Run the FastAPI backend container (mounts `./rag_backend/document_storage` so uploaded files and chats persist on your host):

```bash
docker compose up -d --build
```

If you want a local MongoDB container instead of MongoDB Atlas, set `my_mongo_uri=mongodb://mongo:27017` in `rag_backend/.env` and start the `local-mongo` profile:

```bash
docker compose --profile local-mongo up -d --build
```

Verify the backend health endpoint at `http://127.0.0.1:8000/health` (Swagger UI: `http://127.0.0.1:8000/docs`).

---

### Option B: Manual Local Backend Setup

```bash
cd rag_backend
python3 -m venv venv
source venv/bin/activate        # Windows: .\venv\Scripts\activate
pip install -r requirements.txt
uvicorn RAG:app --reload --port 8000
```

---

### Frontend Setup

Open a terminal in the project root:

```bash
cd client
npm install
npm run dev
```

The app runs at `http://localhost:5173` and proxies `/api/*` requests to `http://127.0.0.1:8000` (configurable via `VITE_API_BASE_URL` in `client/.env` from `client/.env.example`).

Useful frontend checks:

```bash
npm --prefix client run lint
npm --prefix client run build
```

---

## 📡 API Documentation

### 1. Authentication & Diagnostics

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Root service check |
| `GET` | `/health` | Backend and MongoDB ping status |
| `POST` | `/register` | Create user account (`bcrypt` hash + session token) |
| `POST` | `/login` | Verify credentials and return user profile + Bearer token |
| `GET` | `/auth/me` | Resolve user profile by `?token=...` |

### 2. Chat & RAG Endpoints
*(Protected endpoints require `Authorization: Bearer <token>` or `?token=`.)*

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/chat/ask/stream` | SSE stream (`status`, `meta`, `delta`, `done`, `error`) creating or continuing a contextual thread |
| `POST` | `/chat/ask` | Non-streaming JSON equivalent for creating or continuing a contextual thread |
| `POST` | `/rag_3` | Legacy stateless multi-file `multipart/form-data` RAG endpoint |

### 3. Document Management Endpoints *(Bearer Auth Required)*

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/documents` | Upload & persist a document (max 20 MB; `.pdf`, `.docx`, `.txt`, `.png`, `.jpg`, `.jpeg`) |
| `GET` | `/documents` | List stored documents scoped to the authenticated user |
| `GET` | `/documents/{document_id}/preview` | Return text excerpt or image preview indicator without external AI calls |
| `GET` | `/documents/{document_id}/download` | Download the original stored document |
| `DELETE` | `/documents/{document_id}` | Delete stored document bytes, OCR cache, and metadata (conversations remain intact) |
| `POST` | `/documents/{document_id}/ask` | Query a single stored document directly |

### 4. Conversation Thread Endpoints *(Bearer Auth Required)*

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/conversations` | List normalized multi-turn conversation threads (pinned first, then latest activity) |
| `POST` | `/conversations` | Save a new conversation thread |
| `PATCH` | `/conversations/{conversation_id}` | Rename `title`, toggle `pinned`, or attach additional `document_ids` |
| `DELETE` | `/conversations/{conversation_id}` | Delete a conversation thread without removing stored documents |
| `POST` | `/conversations/{conversation_id}/reply` | Append a contextual follow-up turn against surviving thread document(s) |

---

## 📁 Project Structure

```text
Retrieval-Augmented-Generation-RAG-/
├── README.md
├── docker-compose.yml                        # rag-backend + optional local MongoDB profile
├── client/                                   # React 19 + Vite 8 Frontend
│   ├── .env.example
│   ├── index.html                            # Viewport, theme-color, Google Fonts
│   ├── package.json
│   ├── postcss.config.js
│   ├── vite.config.js                        # /api proxy + manual Rolldown vendor chunking
│   ├── public/
│   │   ├── _redirects
│   │   └── favicon.svg
│   └── src/
│       ├── App.jsx                           # Lazy routes & ProtectedRoute wrapper
│       ├── main.jsx                          # QueryClientProvider, ChakraProvider, MotionConfig
│       ├── index.css                         # Midnight Editorial Tailwind v4 @theme & typography
│       ├── assets/
│       │   └── auth-book-landscape.webp
│       ├── theme/
│       │   └── chakraSystem.js               # Chakra UI v3 config (preflight: false)
│       ├── context/
│       │   ├── AuthContext.jsx               # Authenticated session & token persistence
│       │   └── ThemeContext.jsx              # Enforces dark mode default
│       ├── lib/
│       │   └── api.js                        # Bearer-authenticated REST, XHR progress, & SSE client
│       ├── hooks/
│       │   ├── useChat.js                    # Active chat state, RAF SSE buffering, abort, retry
│       │   ├── useChatAnimation.js           # Shared Framer Motion variants & reduced-motion support
│       │   ├── useChatScroll.js              # Smart auto-scroll & jump-to-latest state
│       │   ├── useConversations.js           # TanStack Query threads, date grouping, CRUD
│       │   ├── useDocumentPreview.js         # Authenticated blob preview & URL cleanup
│       │   ├── useFileUpload.js              # Dropzone validation (20 MB), progress, Library picker
│       │   ├── useLibraryConversations.js    # Library thread normalization & state
│       │   ├── useLibraryDocuments.js        # Library document CRUD, preview cache & downloads
│       │   └── useLibraryFilters.js          # Search (⌘K), type filter, sorting, pagination
│       ├── components/
│       │   ├── BrandMark.jsx
│       │   ├── Navbar.jsx
│       │   ├── Footer.jsx
│       │   ├── landing/                      # HeroSection, ChatDemo, HowItWorks, LibraryPreview, CTASection
│       │   ├── howitworks/                   # HowItWorksHero, WalkthroughSection, BehindTheAnswer, FaqSection, HowItWorksCTA
│       │   ├── chat/                         # ChatLayout, ChatSidebar, ChatWelcome, ChatComposer, ChatMessages, MarkdownRenderer, CitationReference, SourcesPanel, DocumentPreviewModal, ChatSearchModal, LibraryFilePickerModal, ...
│       │   └── library/                      # LibrarySidebar, LibraryHeader, LibraryToolbar, DocumentTable, DocumentGrid, DocumentDetailsDrawer, ConversationHistory, DeleteDocumentModal, ...
│       └── pages/
│           ├── LandingPage.jsx
│           ├── HowItWorksPage.jsx
│           ├── AuthPage.jsx
│           ├── ChatPage.jsx
│           └── LibraryPage.jsx
└── rag_backend/                              # FastAPI Backend
    ├── Dockerfile
    ├── .dockerignore
    ├── .env.example
    ├── requirements.txt
    ├── RAG.py                                # Auth guards, RAG pipeline, SSE streaming, & document APIs
    ├── Walkthrough.md
    └── document_storage/                     # Persisted files, OCR cache, metadata.json, conversations.json
```

---

## 🛡️ Security & Privacy

- **Authenticated Resource Ownership**: All `/documents` and `/conversations` endpoints validate the user's Bearer token against MongoDB and reject spoofed or cross-user requests (`401`/`403`/`404`).
- **Password Security**: User passwords are salted and hashed with `bcrypt` before being stored in MongoDB.
- **Safe Rendering**: Markdown output avoids raw HTML injection, and converted DOCX HTML from `mammoth` is sanitised through `DOMPurify` before rendering.
- **Thread-Safe Atomic Writes**: JSON registries (`metadata.json` and `conversations.json`) write to `.tmp` files and swap atomically under `threading.Lock`.
- **No Data Hallucination**: Prompts restrict Gemini answers to retrieved numbered passages and explicitly report missing information.

---

## 🤝 Contributing

Contributions, feedback, and feature requests are welcome!

1. Fork the Project.
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`).
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the Branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.

<p align="center">
  Built with ❤️ for curious minds and lifelong learners.
</p>
