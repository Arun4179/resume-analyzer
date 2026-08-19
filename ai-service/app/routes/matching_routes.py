from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any

from app.services.openai_service import RAGMatchingService

router = APIRouter()
rag_service = RAGMatchingService()

class MatchRequest(BaseModel):
    resume_text: str = Field(..., description="Full text extracted from candidate resume document")
    job_description: str = Field(..., description="Target job description and skill requirements")
    candidate_info: Optional[Dict[str, Any]] = None

@router.post("/analyze")
async def analyze_match(request: MatchRequest):
    if not request.resume_text or not request.resume_text.strip():
        raise HTTPException(status_code=400, detail="resume_text cannot be empty.")
    if not request.job_description or not request.job_description.strip():
        raise HTTPException(status_code=400, detail="job_description cannot be empty.")

    try:
        result = rag_service.analyze_resume_job_match(
            resume_text=request.resume_text,
            job_description=request.job_description
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"RAG Analysis Failure: {str(e)}")
