from google import genai          #type:ignore
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Request, Query       #type:ignore
from fastapi.middleware.cors import CORSMiddleware  # type: ignore
import pymupdf                    # type: ignore
import numpy as np                #type:ignore
import os
from dotenv import load_dotenv    #type:ignore
import re
import docx                       #type:ignore
from PIL import Image             #type:ignore
import io                         #type:ignore
import bcrypt                     #type:ignore
from pymongo import MongoClient   #type:ignore
import uuid
from pathlib import Path

load_dotenv(dotenv_path=Path(__file__).resolve().parent / ".env")
load_dotenv()

app = FastAPI()

allowed_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ALLOWED_ORIGINS", "*").split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = genai.Client(
    api_key=os.getenv("gemini-api-key")
)


from pymongo.read_preferences import ReadPreference       #type:ignore

MONGO_URI = os.getenv("my_mongo_uri")

client_2 = MongoClient(MONGO_URI, read_preference=ReadPreference.PRIMARY_PREFERRED)
print("MongoDB connection initialized!")

db = client_2["RAG_db"]
Users = db["Users"]                          # collection name where user data is stored


@app.get("/")
def root_check():
    return {
        "status": "ok",
        "service": "rag_backend",
        "message": "RAG backend is running. Use /health for diagnostics.",
    }


@app.post("/register")
def register_user(user: dict):
    if "email" not in user or "password" not in user:
        return {
            "status": False,
            "message": "Email and password are required"
        }
        
    try:
        existing_user = Users.find_one({"email": user["email"]})
        if existing_user:
            return {
                "status": False,
                "message": "User already exists with this email"
            }

        password = user["password"]
        password_bytes = password.encode('utf-8')            # Unicode Transformation Format.
        hashed_password = bcrypt.hashpw(password_bytes, bcrypt.gensalt())
        user["password"] = hashed_password.decode("utf-8")
        token = str(uuid.uuid4())                            # generate 128 bits token (uuid4)
        user["token"] = token
        result = Users.insert_one(user)
        return {
            "status": True,
            "message": "User registered successfully",
            "inserted_id": str(result.inserted_id),
            "token": token
        }
    except Exception as e:
        return {
            "status": False,
            "message": f"Database temporarily unavailable ({str(e)}). Please retry in a moment."
        }


@app.post("/login")
def login_user(user: dict):
    if "email" not in user or "password" not in user:
        return {
            "status": False,
            "message": "Email and password are required"
        }

    try:
        email = user["email"]
        password = user["password"]
        existing_user = Users.find_one({
            "email": email
        })
        if existing_user is None:
            return {
                "status": False,
                "message": "Invalid email"
            }
        
        password_bytes = password.encode('utf-8')
        stored_password = existing_user["password"].encode("utf-8")
        
        password_correct = bcrypt.checkpw(
            password_bytes,
            stored_password
        )
        if not password_correct:
            return {
                "status": False,
                "message": "Invalid password"
            }
        token = existing_user.get("token")
        if not token:
            token = str(uuid.uuid4())
            Users.update_one({"_id": existing_user["_id"]}, {"$set": {"token": token}})
        return {
            "status": True,
            "message": "Login successful", 
            "user_id": str(existing_user["_id"]), 
            "name": existing_user.get("name", existing_user.get("username", "")),
            "email": existing_user["email"], 
            "token": token
        }
    except Exception as e:
        return {
            "status": False,
            "message": f"Database temporarily unavailable ({str(e)}). Please retry in a moment."
        }


@app.get("/health")
def health_check():
    db_status = "disconnected"
    try:
        client_2.admin.command('ping')
        db_status = "connected"
    except Exception:
        pass
    return {
        "status": "ok",
        "service": "rag_backend",
        "database": db_status
    }


@app.get("/auth/me")
def get_current_user(token: str = Query(None)):
    if not token:
        raise HTTPException(status_code=401, detail="Authentication token required.")

    try:
        user = Users.find_one({"token": token.strip()})
        if not user:
            raise HTTPException(status_code=401, detail="Invalid or expired token.")
        return {
            "status": True,
            "user": {
                "user_id": str(user["_id"]),
                "name": user.get("name", user.get("username", "")),
                "email": user["email"]
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")


def chunk_text(text: str, chunk_size: int = 6, overlap: int = 2) -> list[str]:
    """Splits text into chunks of `chunk_size` sentences with `overlap` sentences overlap."""
    sentences = re.split(r'(?<=[.!?])\s+', text)
    sentences = [s.strip() for s in sentences if s.strip()]
    
    if not sentences:
        return []

    chunks = []
    start = 0
    while start < len(sentences):
        end = start + chunk_size
        chunk = " ".join(sentences[start:end])
        chunks.append(chunk)
        step = max(1, chunk_size - overlap)
        start += step
        
    return chunks


def get_embedding(text: str) -> np.ndarray:
    """Helper to get a single embedding."""
    response = client.models.embed_content(
        model="gemini-embedding-2",
        contents=text
    )
    return np.array(response.embeddings[0].values)


def extract_text_from_bytes(file_bytes: bytes, filename: str) -> str:
    """Extracts raw text from multiple supported document/image formats."""
    filename = filename.lower()
    full_text = ""

    try:
        if filename.endswith(".pdf"):
            doc = pymupdf.open(stream=file_bytes, filetype="pdf")
            for page in doc:
                full_text += page.get_text()
            doc.close()
        elif filename.endswith(".txt"):
            full_text = file_bytes.decode("utf-8", errors="replace")
        elif filename.endswith(".docx"):
            doc = docx.Document(io.BytesIO(file_bytes))
            full_text = "\n".join([para.text for para in doc.paragraphs])
        elif filename.endswith((".png", ".jpg", ".jpeg")):
            image = Image.open(io.BytesIO(file_bytes))
            ocr_response = client.models.generate_content(
                model="gemini-3.5-flash-lite",
                contents=["Extract all the text from this document or image accurately. Return only the extracted text. If no text exists, return empty.", image]
            )
            full_text = ocr_response.text or ""
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format. Please upload PDF, DOCX, TXT, or Image (.png/.jpg).")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error processing file: {str(e)}")

    if not full_text.strip():
        raise HTTPException(status_code=400, detail="No readable text found in the uploaded file.")
    
    return full_text


def build_retrieval_query(question: str, conversation_history: list[dict] | None = None) -> str:
    """Enrich short follow-up questions with recent turn context for better vector retrieval."""
    clean_q = (question or "").strip()
    if not conversation_history:
        return clean_q
    word_count = len(clean_q.split())
    lower_q = clean_q.lower()
    pronoun_hint = any(
        token in lower_q
        for token in ("that", "this", "it", "they", "them", "those", "these", "above", "example", "elaborate", "explain more", "why")
    )
    if word_count <= 10 or pronoun_hint:
        last_turn = conversation_history[-1]
        prev_q = (last_turn.get("question") or "").strip()
        if prev_q:
            return f"{prev_q} — {clean_q}"
    return clean_q


def prepare_rag_context(
    chunks: list[str],
    question: str,
    sources: list[str] = None,
    source_doc_ids: list[str] = None,
    conversation_history: list[dict] = None,
) -> tuple[str, list[dict]]:
    """Compute vector similarity over chunks and construct a grounded, citation-indexed prompt."""
    if not chunks:
        raise HTTPException(status_code=400, detail="No valid chunks found across uploaded file(s).")

    retrieval_query = build_retrieval_query(question, conversation_history)
    chunk_embeddings = [get_embedding(c) for c in chunks]
    vector_store = np.array(chunk_embeddings)
    question_embedding = get_embedding(retrieval_query)

    norms = np.linalg.norm(vector_store, axis=1) * np.linalg.norm(question_embedding)
    norms = np.where(norms == 0, 1e-10, norms)
    similarities = np.dot(vector_store, question_embedding) / norms

    unique_sources = list(dict.fromkeys(sources)) if sources else []
    if len(unique_sources) > 1:
        selected_indices = set()
        for src in unique_sources:
            src_indices = [i for i, s in enumerate(sources) if s == src]
            if src_indices:
                src_sorted = sorted(src_indices, key=lambda i: similarities[i], reverse=True)
                selected_indices.update(src_sorted[:2])
        global_sorted = np.argsort(similarities)[::-1]
        target_k = min(max(6, len(unique_sources) * 3), len(chunks), 12)
        for idx in global_sorted:
            if len(selected_indices) >= target_k:
                break
            selected_indices.add(int(idx))
        top_indices = sorted(list(selected_indices), key=lambda i: similarities[i], reverse=True)
    else:
        top_k = min(5, len(chunks))
        top_indices = np.argsort(similarities)[-top_k:][::-1].tolist()

    numbered_excerpts = []
    citations = []
    for ref_num, idx in enumerate(top_indices, start=1):
        snippet = chunks[idx].strip()
        src_name = sources[idx] if sources and idx < len(sources) else None
        doc_id = source_doc_ids[idx] if source_doc_ids and idx < len(source_doc_ids) else None
        header = f"[{ref_num}]" + (f" ({src_name})" if src_name else "")
        numbered_excerpts.append(f"{header}\n{snippet}")
        citation_item = {
            "ref_number": ref_num,
            "chunk_id": int(idx),
            "similarity_score": round(float(similarities[idx]), 4),
            "text_snippet": snippet,
        }
        if src_name:
            citation_item["source_file"] = src_name
        if doc_id:
            citation_item["document_id"] = doc_id
        citations.append(citation_item)

    context = "\n\n---\n\n".join(numbered_excerpts)

    history_block = ""
    if conversation_history:
        recent_turns = conversation_history[-4:]
        history_lines = []
        for turn in recent_turns:
            q_txt = (turn.get("question") or "").strip()
            a_txt = (turn.get("answer") or "").strip()
            if q_txt:
                history_lines.append(f"User: {q_txt}")
            if a_txt:
                trimmed_a = a_txt[:900] + ("..." if len(a_txt) > 900 else "")
                history_lines.append(f"Assistant: {trimmed_a}")
        if history_lines:
            history_block = "Recent Conversation:\n" + "\n".join(history_lines) + "\n\n"

    prompt = f"""You are Second Brain, a precise and thoughtful AI study assistant.
Answer the question clearly and thoroughly using ONLY the provided numbered document excerpts and conversation history.
Format your answer with readable Markdown (headings, lists, code blocks, tables, and LaTeX math $...$ or $$...$$ when helpful).
Cite relevant sources inline immediately after supported claims using bracketed numbers like [1] or [2] that match the excerpt numbers below. Do not invent citation numbers that are not in the Context.
If specific requested information is not present in the excerpts, state explicitly what was not found in the attached documents.

{history_block}Context:
{context}

Question: {question}
"""
    return prompt, citations


def build_general_study_prompt(question: str, conversation_history: list[dict] | None = None) -> str:
    """Prompt for questions sent before study files are attached."""
    history_block = ""
    if conversation_history:
        recent_turns = conversation_history[-4:]
        lines = []
        for turn in recent_turns:
            if turn.get("question"):
                lines.append(f"User: {turn['question'].strip()}")
            if turn.get("answer"):
                trimmed = turn["answer"].strip()
                lines.append(f"Assistant: {trimmed[:900]}")
        if lines:
            history_block = "Recent Conversation:\n" + "\n".join(lines) + "\n\n"

    return f"""You are Second Brain, an AI study assistant.
Note: No study documents are attached to this message yet.
Help the user clearly with structured Markdown (and LaTeX math $...$ / $$...$$ if useful), and briefly suggest attaching relevant study files if document-specific citations are desired.

{history_block}Question: {question}
"""


def run_rag_pipeline_on_chunks(
    chunks: list[str],
    question: str,
    sources: list[str] = None,
    source_doc_ids: list[str] = None,
    conversation_history: list[dict] = None,
) -> dict:
    """Executes embedding generation, vector similarity search, and Gemini response synthesis over chunks."""
    prompt, citations = prepare_rag_context(
        chunks,
        question,
        sources=sources,
        source_doc_ids=source_doc_ids,
        conversation_history=conversation_history,
    )
    generate_response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
    )

    return {
        "status": True,
        "question": question,
        "answer": generate_response.text or "",
        "citations": citations,
    }


def run_rag_pipeline(full_text: str, question: str) -> dict:
    """Backwards-compatible helper for single text RAG execution."""
    chunks = chunk_text(full_text, chunk_size=6, overlap=2)
    return run_rag_pipeline_on_chunks(chunks, question)


@app.post("/rag_3")
async def rag_3(
    request: Request,
    files: list[UploadFile] = File(default=[]),
    file: list[UploadFile] = File(default=[]),
    question: str = Form(None),
):
    """
    RAG endpoint supporting single or multiple files (PDF, DOCX, TXT, Images) simultaneously.
    Accepts multiple files under 'files', 'file', or repeated form keys in Postman/frontends.
    """
    upload_list = []
    if files:
        upload_list.extend(files)
    if file:
        upload_list.extend(file)

    form = await request.form()
    if not question:
        question = form.get("question", "")

    if not upload_list:
        for _, val in form.multi_items():
            if isinstance(val, UploadFile):
                upload_list.append(val)

    if not upload_list:
        raise HTTPException(status_code=400, detail="At least one file must be uploaded.")

    if not question or not str(question).strip():
        raise HTTPException(status_code=400, detail="question is required.")

    all_chunks = []
    chunk_sources = []
    processed_files = []

    for uploaded_file in upload_list:
        file_bytes = await uploaded_file.read()
        if not file_bytes:
            continue
        fname = uploaded_file.filename or "document.txt"
        extracted_text = extract_text_from_bytes(file_bytes, fname)
        file_chunks = chunk_text(extracted_text, chunk_size=6, overlap=2)
        for chunk in file_chunks:
            labeled_chunk = f"[{fname}] {chunk}"
            all_chunks.append(labeled_chunk)
            chunk_sources.append(fname)
        processed_files.append(fname)

    if not all_chunks:
        raise HTTPException(status_code=400, detail="No readable text found in any of the uploaded files.")

    result = run_rag_pipeline_on_chunks(all_chunks, str(question).strip(), sources=chunk_sources)
    result["processed_files"] = processed_files
    return result



# Persistent document storage API. The existing RAG endpoint above remains unchanged.
from datetime import datetime, timezone
from pathlib import Path
from threading import Lock
from uuid import uuid4
import json
from fastapi import Query   #type:ignore
from fastapi.responses import FileResponse, StreamingResponse    #type:ignore

DOCUMENT_STORAGE_DIR = Path(__file__).resolve().parent / "document_storage"
DOCUMENT_METADATA_FILE = DOCUMENT_STORAGE_DIR / "metadata.json"
DOCUMENT_STORAGE_DIR.mkdir(parents=True, exist_ok=True)
document_storage_lock = Lock()
stored_document_extensions = {".pdf", ".docx", ".txt", ".png", ".jpg", ".jpeg"}


def get_authenticated_user(request: Request, token: str | None = None) -> dict:
    """Resolve authenticated user from Authorization Bearer header or query token."""
    raw_token = ""
    auth_header = request.headers.get("Authorization", "")
    if auth_header.lower().startswith("bearer "):
        raw_token = auth_header[7:].strip()
    elif token:
        raw_token = token.strip()
    elif request.query_params.get("token"):
        raw_token = request.query_params.get("token", "").strip()

    if not raw_token:
        raise HTTPException(status_code=401, detail="Authentication token required.")

    try:
        user = Users.find_one({"token": raw_token})
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Authentication lookup failed: {str(exc)}")

    if not user:
        raise HTTPException(status_code=401, detail="Invalid or expired session token.")

    return {
        "user_id": str(user["_id"]),
        "email": user["email"].lower().strip(),
        "name": user.get("name", user.get("username", "")),
    }


def resolve_authorized_email(request: Request, requested_email: str | None = None, token: str | None = None) -> str:
    """Authenticate request and verify any provided owner_email matches the authenticated user."""
    auth_user = get_authenticated_user(request, token=token)
    if requested_email and requested_email.lower().strip() != auth_user["email"]:
        raise HTTPException(status_code=403, detail="Not authorized to access another user's resources.")
    return auth_user["email"]


def read_document_metadata():
    if not DOCUMENT_METADATA_FILE.exists():
        return []

    try:
        return json.loads(DOCUMENT_METADATA_FILE.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return []


def write_document_metadata(documents):
    temporary_file = DOCUMENT_METADATA_FILE.with_suffix(".tmp")
    temporary_file.write_text(json.dumps(documents, indent=2), encoding="utf-8")
    temporary_file.replace(DOCUMENT_METADATA_FILE)


def get_document_for_user(document_id, owner_email):
    return next(
        (
            document
            for document in read_document_metadata()
            if document["id"] == document_id
            and document["owner_email"] == owner_email.lower()
        ),
        None,
    )


def extract_document_preview(stored_file: Path, filename: str, content_type: str) -> dict:
    """Return a lightweight preview without calling external AI APIs."""
    ext = Path(filename).suffix.lower()
    if ext in {".png", ".jpg", ".jpeg"}:
        return {
            "status": True,
            "kind": "image",
            "label": "Image preview",
            "content_type": content_type,
        }

    try:
        raw_bytes = stored_file.read_bytes()
        text = ""
        label = "Document preview"
        if ext == ".pdf":
            doc = pymupdf.open(stream=raw_bytes, filetype="pdf")
            page_count = len(doc)
            if page_count > 0:
                text = doc[0].get_text() or ""
            doc.close()
            label = f"Page 1 of {page_count}" if page_count > 1 else "Page 1"
        elif ext == ".docx":
            doc = docx.Document(io.BytesIO(raw_bytes))
            paragraphs = [p.text.strip() for p in doc.paragraphs if p.text and p.text.strip()]
            text = "\n\n".join(paragraphs[:10])
            label = "Document excerpt"
        elif ext == ".txt":
            text = raw_bytes.decode("utf-8", errors="replace")
            label = "Text excerpt"
        else:
            return {
                "status": True,
                "kind": "unavailable",
                "label": "Preview unavailable",
                "message": "Preview is not supported for this file format.",
            }
    except Exception as exc:
        return {
            "status": True,
            "kind": "unavailable",
            "label": "Preview unavailable",
            "message": f"Unable to generate preview ({str(exc)}).",
        }

    cleaned = text.strip()
    if not cleaned:
        return {
            "status": True,
            "kind": "unavailable",
            "label": label,
            "message": "No selectable text found on the first page (scanned PDF or empty file).",
        }

    max_chars = 900
    truncated = len(cleaned) > max_chars
    excerpt = cleaned[:max_chars].rstrip() + ("..." if truncated else "")
    return {
        "status": True,
        "kind": "text",
        "label": label,
        "excerpt": excerpt,
        "truncated": truncated,
    }


@app.post("/documents")
async def store_document(
    request: Request,
    file: UploadFile = File(...),
    owner_email: str = Form(None),
    token: str = Query(None),
):
    auth_email = resolve_authorized_email(request, owner_email, token=token)
    original_name = Path(file.filename or "document").name
    extension = Path(original_name).suffix.lower()
    if extension not in stored_document_extensions:
        raise HTTPException(status_code=400, detail="Unsupported document format.")

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(status_code=400, detail="The uploaded document is empty.")
    if len(file_bytes) > 20 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Documents must be 20 MB or smaller.")

    document_id = str(uuid4())
    stored_file = DOCUMENT_STORAGE_DIR / f"{document_id}{extension}"
    document = {
        "id": document_id,
        "owner_email": auth_email,
        "name": original_name,
        "content_type": file.content_type or "application/octet-stream",
        "size": len(file_bytes),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    with document_storage_lock:
        stored_file.write_bytes(file_bytes)
        documents = read_document_metadata()
        documents.insert(0, document)
        write_document_metadata(documents)

    return document


@app.get("/documents")
def list_documents(request: Request, owner_email: str = Query(None), token: str = Query(None)):
    auth_email = resolve_authorized_email(request, owner_email, token=token)
    return [
        document
        for document in read_document_metadata()
        if document["owner_email"] == auth_email
    ]


@app.get("/documents/{document_id}/preview")
def preview_document(
    document_id: str,
    request: Request,
    owner_email: str = Query(None),
    token: str = Query(None),
):
    auth_email = resolve_authorized_email(request, owner_email, token=token)
    document = get_document_for_user(document_id, auth_email)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found.")

    extension = Path(document["name"]).suffix.lower()
    stored_file = DOCUMENT_STORAGE_DIR / f"{document_id}{extension}"
    if not stored_file.exists():
        return {
            "status": True,
            "kind": "missing",
            "label": "File missing",
            "message": "The original document file is no longer present on disk.",
        }

    return extract_document_preview(stored_file, document["name"], document.get("content_type", "application/octet-stream"))


@app.get("/documents/{document_id}/download")
def download_document(
    document_id: str,
    request: Request,
    owner_email: str = Query(None),
    token: str = Query(None),
):
    auth_email = resolve_authorized_email(request, owner_email, token=token)
    document = get_document_for_user(document_id, auth_email)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found.")

    extension = Path(document["name"]).suffix.lower()
    stored_file = DOCUMENT_STORAGE_DIR / f"{document_id}{extension}"
    if not stored_file.exists():
        raise HTTPException(status_code=404, detail="Stored document file not found.")

    return FileResponse(
        stored_file,
        media_type=document["content_type"],
        filename=document["name"],
    )


@app.delete("/documents/{document_id}")
def delete_document(
    document_id: str,
    request: Request,
    owner_email: str = Query(None),
    token: str = Query(None),
):
    auth_email = resolve_authorized_email(request, owner_email, token=token)
    with document_storage_lock:
        document = get_document_for_user(document_id, auth_email)
        if not document:
            raise HTTPException(status_code=404, detail="Document not found.")

        extension = Path(document["name"]).suffix.lower()
        stored_file = DOCUMENT_STORAGE_DIR / f"{document_id}{extension}"
        stored_file.unlink(missing_ok=True)
        (DOCUMENT_STORAGE_DIR / f"{document_id}.ocr.txt").unlink(missing_ok=True)
        documents = [item for item in read_document_metadata() if item["id"] != document_id]
        write_document_metadata(documents)

    return {"status": True, "id": document_id}


@app.post("/documents/{document_id}/ask")
async def ask_stored_document(
    document_id: str,
    request: Request,
    owner_email: str = Query(None),
    token: str = Query(None),
):
    """Executes RAG directly on a stored document without requiring re-upload."""
    question = ""
    email = owner_email or ""
    content_type = request.headers.get("content-type", "")

    if "application/json" in content_type:
        body = await request.json()
        question = body.get("question", "")
        if not email:
            email = body.get("owner_email", "")
    else:
        form = await request.form()
        question = form.get("question", "")
        if not email:
            email = form.get("owner_email", "")

    auth_email = resolve_authorized_email(request, email, token=token)
    if not question or not str(question).strip():
        raise HTTPException(status_code=400, detail="question is required.")

    document = get_document_for_user(document_id, auth_email)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found.")

    extension = Path(document["name"]).suffix.lower()
    stored_file = DOCUMENT_STORAGE_DIR / f"{document_id}{extension}"
    if not stored_file.exists():
        raise HTTPException(status_code=404, detail="Stored document file not found on disk.")

    file_bytes = stored_file.read_bytes()
    full_text = extract_text_from_bytes(file_bytes, document["name"])
    result = run_rag_pipeline(full_text, str(question).strip())
    result["document_id"] = document_id
    result["fileName"] = document["name"]
    return result


# Cross-Device Conversation History (persistent threads + backward-compatible records)
CONVERSATIONS_FILE = DOCUMENT_STORAGE_DIR / "conversations.json"


def read_file_conversations():
    if not CONVERSATIONS_FILE.exists():
        return []
    try:
        return json.loads(CONVERSATIONS_FILE.read_text(encoding="utf-8"))
    except Exception:
        return []


def write_file_conversations(convs):
    tmp = CONVERSATIONS_FILE.with_suffix(".tmp")
    tmp.write_text(json.dumps(convs, indent=2), encoding="utf-8")
    tmp.replace(CONVERSATIONS_FILE)


def derive_conversation_title(question: str, fallback: str = "Study conversation") -> str:
    cleaned = re.sub(r'\s+', ' ', (question or '').strip()).rstrip('?.!')
    if not cleaned:
        return fallback
    if len(cleaned) <= 64:
        return cleaned
    return cleaned[:61].rstrip() + "..."


def extract_cached_document_text(stored_file: Path, filename: str, doc_id: str) -> str:
    """Extract document text and reuse cached OCR output for images to speed up follow-ups."""
    ext = Path(filename).suffix.lower()
    ocr_cache = DOCUMENT_STORAGE_DIR / f"{doc_id}.ocr.txt"
    if ext in {".png", ".jpg", ".jpeg"} and ocr_cache.exists():
        cached = ocr_cache.read_text(encoding="utf-8", errors="replace").strip()
        if cached:
            return cached

    extracted = extract_text_from_bytes(stored_file.read_bytes(), filename)
    if ext in {".png", ".jpg", ".jpeg"} and extracted.strip():
        try:
            ocr_cache.write_text(extracted, encoding="utf-8")
        except OSError:
            pass
    return extracted


def collect_chunks_for_doc_ids(doc_ids: list[str], auth_email: str) -> tuple[list[str], list[str], list[str], list[dict]]:
    """Collect text chunks, filenames, document IDs, and surviving metadata for requested docs."""
    all_chunks = []
    chunk_sources = []
    chunk_doc_ids = []
    resolved_docs = []

    unique_ids = list(dict.fromkeys([d for d in doc_ids if d]))
    for doc_id in unique_ids:
        doc = get_document_for_user(doc_id, auth_email)
        if not doc:
            continue
        ext = Path(doc["name"]).suffix.lower()
        stored_file = DOCUMENT_STORAGE_DIR / f"{doc_id}{ext}"
        if not stored_file.exists():
            continue
        extracted_text = extract_cached_document_text(stored_file, doc["name"], doc_id)
        file_chunks = chunk_text(extracted_text, chunk_size=6, overlap=2)
        for chunk in file_chunks:
            labeled = f"[{doc['name']}] {chunk}" if len(unique_ids) > 1 else chunk
            all_chunks.append(labeled)
            chunk_sources.append(doc["name"])
            chunk_doc_ids.append(doc_id)
        resolved_docs.append(doc)

    return all_chunks, chunk_sources, chunk_doc_ids, resolved_docs


def normalize_conversation_record(record: dict) -> dict:
    """Ensure both legacy single-turn records and multi-turn threads share a consistent thread shape."""
    conv = dict(record)
    conv.pop("_id", None)
    thread_id = conv.get("thread_id") or conv.get("id") or str(uuid4())
    conv["id"] = conv.get("id") or thread_id
    conv["thread_id"] = thread_id
    conv["pinned"] = bool(conv.get("pinned", False))

    doc_ids = conv.get("document_ids")
    if not isinstance(doc_ids, list):
        doc_ids = [conv["document_id"]] if conv.get("document_id") else []
    conv["document_ids"] = doc_ids
    if not conv.get("document_id") and doc_ids:
        conv["document_id"] = doc_ids[0]

    file_names = conv.get("file_names")
    if not isinstance(file_names, list):
        raw_name = conv.get("fileName") or ""
        file_names = [n.strip() for n in raw_name.split(",") if n.strip()] if raw_name else []
    conv["file_names"] = file_names
    if not conv.get("fileName") and file_names:
        conv["fileName"] = ", ".join(file_names)

    messages = conv.get("messages")
    if not isinstance(messages, list) or len(messages) == 0:
        initial_q = conv.get("question", "")
        initial_a = conv.get("answer", "")
        if initial_q or initial_a:
            messages = [{
                "id": f"{thread_id}-turn-1",
                "question": initial_q,
                "answer": initial_a,
                "citations": conv.get("citations") or [],
                "created_at": conv.get("created_at") or datetime.now(timezone.utc).isoformat(),
            }]
        else:
            messages = []
    conv["messages"] = messages

    if not conv.get("title"):
        first_q = messages[0].get("question", "") if messages else conv.get("question", "")
        conv["title"] = derive_conversation_title(first_q, conv.get("fileName") or "Study conversation")

    if messages:
        last_turn = messages[-1]
        conv["question"] = last_turn.get("question", conv.get("question", ""))
        conv["answer"] = last_turn.get("answer", conv.get("answer", ""))
        conv["citations"] = last_turn.get("citations", conv.get("citations", []))
        conv["updated_at"] = conv.get("updated_at") or last_turn.get("created_at") or conv.get("created_at")
    else:
        conv["updated_at"] = conv.get("updated_at") or conv.get("created_at")

    return conv


@app.get("/conversations")
def get_conversations(request: Request, owner_email: str = Query(None), token: str = Query(None)):
    auth_email = resolve_authorized_email(request, owner_email, token=token)
    with document_storage_lock:
        user_convs = [
            normalize_conversation_record(c)
            for c in read_file_conversations()
            if c.get("owner_email", "").lower().strip() == auth_email
        ]
    user_convs.sort(
        key=lambda c: (1 if c.get("pinned") else 0, c.get("updated_at") or c.get("created_at") or ""),
        reverse=True,
    )
    return user_convs


@app.post("/conversations")
def save_conversation(conversation: dict, request: Request, token: str = Query(None)):
    auth_email = resolve_authorized_email(request, conversation.get("owner_email"), token=token)
    now = datetime.now(timezone.utc).isoformat()
    thread_id = str(conversation.get("thread_id") or conversation.get("id") or uuid4())

    doc_ids = conversation.get("document_ids")
    if not isinstance(doc_ids, list):
        doc_ids = [conversation["document_id"]] if conversation.get("document_id") else []

    file_names = conversation.get("file_names")
    if not isinstance(file_names, list):
        raw_name = conversation.get("fileName") or ""
        file_names = [n.strip() for n in raw_name.split(",") if n.strip()] if raw_name else []

    initial_messages = conversation.get("messages")
    if not isinstance(initial_messages, list) or len(initial_messages) == 0:
        initial_messages = [{
            "id": str(uuid4()),
            "question": conversation.get("question", ""),
            "answer": conversation.get("answer", ""),
            "citations": conversation.get("citations") or [],
            "created_at": conversation.get("created_at") or now,
        }]

    stored_record = {
        "id": thread_id,
        "thread_id": thread_id,
        "owner_email": auth_email,
        "pinned": bool(conversation.get("pinned", False)),
        "title": conversation.get("title") or derive_conversation_title(
            conversation.get("question", ""),
            ", ".join(file_names) or "Study conversation",
        ),
        "document_id": doc_ids[0] if doc_ids else conversation.get("document_id"),
        "document_ids": doc_ids,
        "fileName": conversation.get("fileName") or ", ".join(file_names),
        "file_names": file_names,
        "question": initial_messages[-1].get("question", ""),
        "answer": initial_messages[-1].get("answer", ""),
        "citations": initial_messages[-1].get("citations") or [],
        "messages": initial_messages,
        "created_at": conversation.get("created_at") or now,
        "updated_at": now,
    }

    with document_storage_lock:
        convs = read_file_conversations()
        convs.insert(0, stored_record)
        write_file_conversations(convs)

    return {"status": True, "conversation": stored_record}


@app.patch("/conversations/{conversation_id}")
def update_conversation_metadata(
    conversation_id: str,
    payload: dict,
    request: Request,
    token: str = Query(None),
):
    """Rename, pin/unpin, or attach documents to a conversation owned by the caller."""
    auth_email = resolve_authorized_email(request, payload.get("owner_email"), token=token)

    with document_storage_lock:
        all_convs = read_file_conversations()
        target_index = next(
            (
                idx
                for idx, item in enumerate(all_convs)
                if (item.get("id") == conversation_id or item.get("thread_id") == conversation_id)
                and item.get("owner_email", "").lower().strip() == auth_email
            ),
            None,
        )
        if target_index is None:
            raise HTTPException(status_code=404, detail="Conversation not found.")

        updated_thread = normalize_conversation_record(all_convs[target_index])
        if "title" in payload:
            new_title = str(payload.get("title") or "").strip()
            if not new_title:
                raise HTTPException(status_code=400, detail="Conversation title cannot be empty.")
            updated_thread["title"] = new_title[:120]
        if "pinned" in payload:
            updated_thread["pinned"] = bool(payload.get("pinned"))
        if isinstance(payload.get("document_ids"), list):
            merged_ids = list(dict.fromkeys([*updated_thread.get("document_ids", []), *[d for d in payload["document_ids"] if d]]))
            names = []
            for d_id in merged_ids:
                doc = get_document_for_user(d_id, auth_email)
                if doc:
                    names.append(doc["name"])
            updated_thread["document_ids"] = merged_ids
            updated_thread["document_id"] = merged_ids[0] if merged_ids else None
            if names:
                updated_thread["file_names"] = names
                updated_thread["fileName"] = ", ".join(names)

        all_convs[target_index] = updated_thread
        write_file_conversations(all_convs)

    return {"status": True, "conversation": updated_thread}


@app.delete("/conversations/{conversation_id}")
def delete_conversation(
    conversation_id: str,
    request: Request,
    owner_email: str = Query(None),
    token: str = Query(None),
):
    """Delete a saved conversation thread without deleting its uploaded source documents."""
    auth_email = resolve_authorized_email(request, owner_email, token=token)

    with document_storage_lock:
        all_convs = read_file_conversations()
        remaining = [
            item
            for item in all_convs
            if not (
                (item.get("id") == conversation_id or item.get("thread_id") == conversation_id)
                and item.get("owner_email", "").lower().strip() == auth_email
            )
        ]
        if len(remaining) == len(all_convs):
            raise HTTPException(status_code=404, detail="Conversation not found.")
        write_file_conversations(remaining)

    return {"status": True, "id": conversation_id}


def persist_conversation_turn(
    auth_email: str,
    conversation_id: str | None,
    doc_ids: list[str],
    file_names: list[str],
    question: str,
    answer: str,
    citations: list[dict],
) -> tuple[dict, dict]:
    """Create or append a Q&A turn into a persistent conversation thread atomically."""
    now = datetime.now(timezone.utc).isoformat()
    new_turn = {
        "id": str(uuid4()),
        "question": question,
        "answer": answer,
        "citations": citations,
        "created_at": now,
    }

    with document_storage_lock:
        all_convs = read_file_conversations()
        if conversation_id:
            target_index = next(
                (
                    idx
                    for idx, item in enumerate(all_convs)
                    if (item.get("id") == conversation_id or item.get("thread_id") == conversation_id)
                    and item.get("owner_email", "").lower().strip() == auth_email
                ),
                None,
            )
            if target_index is None:
                raise HTTPException(status_code=404, detail="Conversation not found.")
            updated_thread = normalize_conversation_record(all_convs[target_index])
            merged_ids = list(dict.fromkeys([*updated_thread.get("document_ids", []), *doc_ids]))
            merged_names = list(dict.fromkeys([*updated_thread.get("file_names", []), *file_names]))
            updated_thread["document_ids"] = merged_ids
            updated_thread["document_id"] = merged_ids[0] if merged_ids else updated_thread.get("document_id")
            updated_thread["file_names"] = merged_names
            updated_thread["fileName"] = ", ".join(merged_names)
            updated_thread["messages"].append(new_turn)
            updated_thread["question"] = new_turn["question"]
            updated_thread["answer"] = new_turn["answer"]
            updated_thread["citations"] = new_turn["citations"]
            updated_thread["updated_at"] = now
            all_convs[target_index] = updated_thread
            write_file_conversations(all_convs)
            return updated_thread, new_turn

        thread_id = str(uuid4())
        new_thread = {
            "id": thread_id,
            "thread_id": thread_id,
            "owner_email": auth_email,
            "pinned": False,
            "title": derive_conversation_title(question, ", ".join(file_names) or "Study conversation"),
            "document_id": doc_ids[0] if doc_ids else None,
            "document_ids": doc_ids,
            "fileName": ", ".join(file_names),
            "file_names": file_names,
            "question": new_turn["question"],
            "answer": new_turn["answer"],
            "citations": new_turn["citations"],
            "messages": [new_turn],
            "created_at": now,
            "updated_at": now,
        }
        all_convs.insert(0, new_thread)
        write_file_conversations(all_convs)
        return new_thread, new_turn


def _resolve_chat_inputs(auth_email: str, payload: dict):
    """Validate chat request and build prompt, citations, and surviving document metadata."""
    question = str(payload.get("question", "")).strip()
    if not question:
        raise HTTPException(status_code=400, detail="question is required.")

    conversation_id = payload.get("conversation_id")
    requested_doc_ids = payload.get("document_ids")
    if not isinstance(requested_doc_ids, list):
        requested_doc_ids = [payload["document_id"]] if payload.get("document_id") else []
    requested_doc_ids = [str(d).strip() for d in requested_doc_ids if d]

    existing_thread = None
    if conversation_id:
        with document_storage_lock:
            found = next(
                (
                    item
                    for item in read_file_conversations()
                    if (item.get("id") == conversation_id or item.get("thread_id") == conversation_id)
                    and item.get("owner_email", "").lower().strip() == auth_email
                ),
                None,
            )
            if found is None:
                raise HTTPException(status_code=404, detail="Conversation not found.")
            existing_thread = normalize_conversation_record(found)

    merged_doc_ids = list(
        dict.fromkeys([*(existing_thread.get("document_ids", []) if existing_thread else []), *requested_doc_ids])
    )
    conversation_history = existing_thread.get("messages", []) if existing_thread else []

    if merged_doc_ids:
        all_chunks, chunk_sources, chunk_doc_ids, resolved_docs = collect_chunks_for_doc_ids(merged_doc_ids, auth_email)
        if not all_chunks:
            raise HTTPException(
                status_code=404,
                detail="The source document(s) for this conversation are no longer available in your library.",
            )
        prompt, citations = prepare_rag_context(
            all_chunks,
            question,
            sources=chunk_sources,
            source_doc_ids=chunk_doc_ids,
            conversation_history=conversation_history,
        )
        file_names = [d["name"] for d in resolved_docs]
        surviving_doc_ids = [d["id"] for d in resolved_docs]
    else:
        prompt = build_general_study_prompt(question, conversation_history=conversation_history)
        citations = []
        file_names = []
        surviving_doc_ids = []

    return {
        "question": question,
        "conversation_id": existing_thread["id"] if existing_thread else None,
        "prompt": prompt,
        "citations": citations,
        "doc_ids": surviving_doc_ids,
        "file_names": file_names,
    }


@app.post("/chat/ask")
def chat_ask(
    payload: dict,
    request: Request,
    token: str = Query(None),
):
    """Create or continue a contextual chat turn with JSON response."""
    auth_email = resolve_authorized_email(request, payload.get("owner_email"), token=token)
    prepared = _resolve_chat_inputs(auth_email, payload)

    generate_response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prepared["prompt"],
    )
    answer_text = generate_response.text or ""
    updated_thread, new_turn = persist_conversation_turn(
        auth_email=auth_email,
        conversation_id=prepared["conversation_id"],
        doc_ids=prepared["doc_ids"],
        file_names=prepared["file_names"],
        question=prepared["question"],
        answer=answer_text,
        citations=prepared["citations"],
    )
    return {
        "status": True,
        "conversation": updated_thread,
        "turn": new_turn,
        "answer": answer_text,
        "citations": prepared["citations"],
    }


@app.post("/chat/ask/stream")
async def chat_ask_stream(
    payload: dict,
    request: Request,
    token: str = Query(None),
):
    """Stream grounded AI responses using Server-Sent Events and persist the completed turn."""
    auth_email = resolve_authorized_email(request, payload.get("owner_email"), token=token)

    def format_sse(event_name: str, data: dict) -> str:
        return f"event: {event_name}\ndata: {json.dumps(data)}\n\n"

    async def event_generator():
        try:
            yield format_sse(
                "status",
                {
                    "stage": "Reading attached documents…"
                    if (payload.get("document_ids") or payload.get("conversation_id"))
                    else "Preparing your answer…",
                },
            )
            prepared = _resolve_chat_inputs(auth_email, payload)
            yield format_sse(
                "meta",
                {
                    "conversation_id": prepared["conversation_id"],
                    "citations": prepared["citations"],
                    "document_ids": prepared["doc_ids"],
                    "file_names": prepared["file_names"],
                },
            )
            yield format_sse("status", {"stage": "Preparing your answer…"})

            full_answer_parts = []
            stream = client.models.generate_content_stream(
                model="gemini-3.5-flash-lite",
                contents=prepared["prompt"],
            )
            for chunk in stream:
                if await request.is_disconnected():
                    return
                chunk_text_piece = getattr(chunk, "text", None) or ""
                if chunk_text_piece:
                    full_answer_parts.append(chunk_text_piece)
                    yield format_sse("delta", {"text": chunk_text_piece})

            answer_text = "".join(full_answer_parts).strip()
            if not answer_text:
                answer_text = "I could not generate an answer for that question."

            updated_thread, new_turn = persist_conversation_turn(
                auth_email=auth_email,
                conversation_id=prepared["conversation_id"],
                doc_ids=prepared["doc_ids"],
                file_names=prepared["file_names"],
                question=prepared["question"],
                answer=answer_text,
                citations=prepared["citations"],
            )
            yield format_sse(
                "done",
                {
                    "status": True,
                    "conversation": updated_thread,
                    "turn": new_turn,
                },
            )
        except HTTPException as exc:
            yield format_sse("error", {"message": exc.detail})
        except Exception as exc:
            yield format_sse("error", {"message": str(exc) or "Unable to complete your request."})

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@app.post("/conversations/{conversation_id}/reply")
def reply_to_conversation(
    conversation_id: str,
    payload: dict,
    request: Request,
    token: str = Query(None),
):
    """Continue an existing conversation thread against its associated stored document(s)."""
    auth_email = resolve_authorized_email(request, payload.get("owner_email"), token=token)
    question = str(payload.get("question", "")).strip()
    if not question:
        raise HTTPException(status_code=400, detail="question is required.")

    extra_doc_ids = payload.get("document_ids") if isinstance(payload.get("document_ids"), list) else []

    with document_storage_lock:
        all_convs = read_file_conversations()
        target_index = next(
            (
                idx
                for idx, item in enumerate(all_convs)
                if (item.get("id") == conversation_id or item.get("thread_id") == conversation_id)
                and item.get("owner_email", "").lower().strip() == auth_email
            ),
            None,
        )
        if target_index is None:
            raise HTTPException(status_code=404, detail="Conversation not found.")
        thread = normalize_conversation_record(all_convs[target_index])

    base_doc_ids = thread.get("document_ids") or ([thread["document_id"]] if thread.get("document_id") else [])
    doc_ids = list(dict.fromkeys([*base_doc_ids, *[d for d in extra_doc_ids if d]]))
    if not doc_ids:
        raise HTTPException(status_code=400, detail="This conversation has no linked documents.")

    all_chunks, chunk_sources, chunk_doc_ids, resolved_docs = collect_chunks_for_doc_ids(doc_ids, auth_email)
    if not all_chunks:
        raise HTTPException(
            status_code=404,
            detail="The source document(s) for this conversation have been deleted from your library.",
        )

    result = run_rag_pipeline_on_chunks(
        all_chunks,
        question,
        sources=chunk_sources,
        source_doc_ids=chunk_doc_ids,
        conversation_history=thread.get("messages", []),
    )
    updated_thread, new_turn = persist_conversation_turn(
        auth_email=auth_email,
        conversation_id=thread["id"],
        doc_ids=[d["id"] for d in resolved_docs],
        file_names=[d["name"] for d in resolved_docs],
        question=question,
        answer=result.get("answer", ""),
        citations=result.get("citations") or [],
    )
    return {"status": True, "conversation": updated_thread, "turn": new_turn}

