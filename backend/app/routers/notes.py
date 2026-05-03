from datetime import datetime, timezone
from uuid import UUID, uuid4

from fastapi import APIRouter, HTTPException

from app.schemas import NoteCreate, NoteOut, NoteUpdate

router = APIRouter(prefix="/notes", tags=["notes"])

NOTES: dict[UUID, NoteOut] = {}


@router.get("", response_model=list[NoteOut])
def list_notes() -> list[NoteOut]:
    return sorted(NOTES.values(), key=lambda n: n.updated_at, reverse=True)


@router.post("", response_model=NoteOut)
def create_note(payload: NoteCreate) -> NoteOut:
    now = datetime.now(timezone.utc)
    note = NoteOut(
        id=uuid4(),
        title=payload.title,
        content=payload.content,
        created_at=now,
        updated_at=now,
    )
    NOTES[note.id] = note
    return note


@router.get("/{note_id}", response_model=NoteOut)
def get_note(note_id: UUID) -> NoteOut:
    note = NOTES.get(note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Nota no encontrada")
    return note


@router.patch("/{note_id}", response_model=NoteOut)
def update_note(note_id: UUID, payload: NoteUpdate) -> NoteOut:
    note = NOTES.get(note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Nota no encontrada")

    updated = note.model_copy(
        update={
            "title": payload.title if payload.title is not None else note.title,
            "content": payload.content if payload.content is not None else note.content,
            "updated_at": datetime.now(timezone.utc),
        }
    )
    NOTES[note_id] = updated
    return updated


@router.delete("/{note_id}")
def delete_note(note_id: UUID) -> dict[str, bool]:
    if note_id not in NOTES:
        raise HTTPException(status_code=404, detail="Nota no encontrada")
    del NOTES[note_id]
    return {"ok": True}

