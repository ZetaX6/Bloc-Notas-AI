from fastapi import APIRouter

from app.schemas import (
    AITextResponse,
    AITodosResponse,
    ExtractTodosRequest,
    RewriteRequest,
    SummarizeRequest,
)
from app.services.ai_service import ai_service

router = APIRouter(prefix="/ai", tags=["ai"])


@router.post("/summarize", response_model=AITextResponse)
def summarize(payload: SummarizeRequest) -> AITextResponse:
    result = ai_service.summarize(payload.content)
    return AITextResponse(result=result)


@router.post("/rewrite", response_model=AITextResponse)
def rewrite(payload: RewriteRequest) -> AITextResponse:
    result = ai_service.rewrite(payload.content, payload.style)
    return AITextResponse(result=result)


@router.post("/extract-todos", response_model=AITodosResponse)
def extract_todos(payload: ExtractTodosRequest) -> AITodosResponse:
    todos = ai_service.extract_todos(payload.content)
    return AITodosResponse(todos=todos)

