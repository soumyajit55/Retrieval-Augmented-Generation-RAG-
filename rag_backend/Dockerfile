FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

# Install Python dependencies first to leverage Docker layer caching
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend source and ensure persistent storage directory exists
COPY . .
RUN mkdir -p /app/document_storage

EXPOSE 8000

CMD ["uvicorn", "RAG:app", "--host", "0.0.0.0", "--port", "8000"]
