"""
CropGuard AI - Riko Chatbot API Router
POST /api/chat/riko
"""
from typing import Dict, Any, List, Optional
from fastapi import APIRouter
from pydantic import BaseModel
from backend.app.services.riko_chat_service import process_riko_query

router = APIRouter(prefix="/chat", tags=["Riko Agricultural AI Assistant"])


class RikoChatRequest(BaseModel):
    query: str
    language: Optional[str] = "en"
    context: Optional[Dict[str, Any]] = None


class RikoChatResponse(BaseModel):
    reply: str
    language: str
    suggestions: List[str]


@router.post("/riko", response_model=RikoChatResponse)
def chat_with_riko(req: RikoChatRequest):
    return process_riko_query(req.query, req.language, req.context)
