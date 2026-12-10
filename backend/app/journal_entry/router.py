# backend/app/journal_entry/router.py
from uuid import UUID
from fastapi import APIRouter, Depends, UploadFile, status, File, Form, HTTPException
from sqlmodel import Session
from .schema import JournalEntryResponse, JournalEntryCreate, JournalEntryUpdate, JournalAudioAttach
from .service import create_entry, get_user_entries, get_entry_by_id, update_entry, delete_entry, delete_all_entries, attach_audio, get_audio
from app.database import get_session
from app.auth.dependencies import get_current_user
from app.models.user import User
from app.utils.parse_audio_mime import parse_audio_mime
from fastapi.responses import FileResponse

router = APIRouter(prefix="/journals")

MAX_FILE_SIZE = 25 * 1024 * 1024  # 25 MB

# POST route for creating entry
@router.post(path="/", response_model=JournalEntryResponse, status_code=status.HTTP_201_CREATED)
def journal_create(
    payload: JournalEntryCreate,
    user: User = Depends(get_current_user),
    db_session: Session = Depends(get_session)
):
    entry = create_entry(entry_payload=payload, current_user=user, db_session=db_session)

    return JournalEntryResponse.model_validate(entry)

# POST async route for uploading audio
@router.post(path="/{entry_id}/upload", response_model=JournalEntryResponse, status_code=status.HTTP_201_CREATED)
async def upload_journal_audio(
    entry_id: UUID,
    file: UploadFile = File(...),
    duration: int = Form(...),
    user: User = Depends(get_current_user),
    db_session: Session = Depends(get_session)
):

    data = await file.read()
    # Max file size validation 25MB
    if len(data) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="Audio file exceeds 25 MB limit")

    mime = parse_audio_mime(file.content_type)
    payload = JournalAudioAttach(duration=duration, mime_type=mime)
    entry = attach_audio(data, payload, entry_id, user, db_session)
    return JournalEntryResponse.model_validate(entry)

# GET route for getting all user's journal entries
@router.get(path="/", response_model=list[JournalEntryResponse], status_code=status.HTTP_200_OK)
def get_journals(
    user: User = Depends(get_current_user),
    db_session: Session = Depends(get_session)
):
    entries = get_user_entries(current_user=user, db_session=db_session)

    return [
        JournalEntryResponse.model_validate(entry) for entry in entries
    ]

# GET route to get a single user journal entry
@router.get(path="/{entry_id}", response_model=JournalEntryResponse, status_code=status.HTTP_200_OK)
def get_journal_entry(
    entry_id: UUID,
    user: User = Depends(get_current_user),
    db_session: Session = Depends(get_session)
):
    entry = get_entry_by_id(entry_id=entry_id, current_user=user, db_session=db_session)

    return JournalEntryResponse.model_validate(entry)

# GET route to get audio for playback
@router.get(path="/{entry_id}/audio", status_code=status.HTTP_200_OK)
def get_audio_playback(
    entry_id: UUID,
    user: User = Depends(get_current_user),
    db_session: Session = Depends(get_session)
): 
    file_path, mime_type = get_audio(entry_id=entry_id, current_user=user, db_session=db_session)

    return FileResponse(
        path=file_path,
        media_type=mime_type
    )

# PATCH route to update an entry
@router.patch(path="/{entry_id}", response_model=JournalEntryResponse, status_code=status.HTTP_200_OK)
def update_journal_entry(
    payload: JournalEntryUpdate,
    entry_id: UUID,
    user: User = Depends(get_current_user),
    db_session: Session = Depends(get_session)
):
    entry = update_entry(update_data=payload, entry_id=entry_id, current_user=user, db_session=db_session)

    return JournalEntryResponse.model_validate(entry)

# DELETE route to delete all entries
@router.delete(path="/", status_code=status.HTTP_204_NO_CONTENT)
def delete_journal_entries(
    user: User = Depends(get_current_user),
    db_session: Session = Depends(get_session)
):
    delete_all_entries(current_user=user, db_session=db_session)

    return None

# DELETE route to delete an entry
@router.delete(path="/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_journal_entry(
    entry_id: UUID,
    user: User = Depends(get_current_user),
    db_session: Session = Depends(get_session)
):
    delete_entry(entry_id=entry_id, current_user=user, db_session=db_session)

    return None