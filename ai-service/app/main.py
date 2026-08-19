import os
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from app.routes.matching_routes import router as matching_router

app = FastAPI(
    title="AI Resume & Job Matching RAG Service",
    description="Python FastAPI Microservice executing Retrieval-Augmented Generation for candidate resume matching",
    version="1.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
@app.get("/health")
def health_check():
    api_key = os.getenv("OPENAI_API_KEY", "")
    key_configured = bool(api_key and api_key != "your_openai_api_key_here")
    return {
        "status": "online",
        "service": "Python RAG AI Matching Microservice",
        "openai_key_configured": key_configured,
        "model": os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    }

# Mount Routers
app.include_router(matching_router, prefix="/api")

if __name__ == "__main__":
    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", 8000))
    print(f"[Python AI Service] Starting server on http://{host}:{port}")
    uvicorn.run("app.main:app", host=host, port=port, reload=True)
