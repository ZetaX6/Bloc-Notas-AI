from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, Field


class NoteCreate(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    content: str = Field(default="", max_length=100_000)


class NoteUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=120)
    content: Optional[str] = Field(default=None, max_length=100_000)


class NoteOut(BaseModel):
    id: UUID
    title: str
    content: str
    created_at: datetime
    updated_at: datetime


class RewriteRequest(BaseModel):
    content: str = Field(min_length=1)
    style: str = Field(default="claro", max_length=30)


class SummarizeRequest(BaseModel):
    content: str = Field(min_length=1)


class ExtractTodosRequest(BaseModel):
    content: str = Field(min_length=1)


class AITextResponse(BaseModel):
    result: str


class AITodosResponse(BaseModel):
    todos: list[str]

