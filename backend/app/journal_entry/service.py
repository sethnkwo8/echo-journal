# backend/app/journal_entry/service.py
from uuid import UUID
from .schema import JournalEntryCreate, JournalEntryUpdate, JournalAudioAttach
from .exceptions import JournalNotFoundError, UnauthorizedJournalAccess, AudioFilePathDoesNotExist, NoAudioObjectKey
from app.models.user import User
from app.models.journal_entry import JournalEntry
from sqlmodel import Session, select, delete
from app.utils.storage_helper import delete_audio, audio_object_key, write_audio, file_path_for_key

# Create journal entry service
def create_entry(entry_payload: JournalEntryCreate, current_user: User, db_session: Session):
    # Create journal entry
    entry = JournalEntry(user_id=current_user.id, title=entry_payload.title, content=entry_payload.content, feeling=entry_payload.feeling, tags=entry_payload.tags)

    db_session.add(entry)
    db_session.commit()
    db_session.refresh(entry)

    return entry

# Get all user entries service
def get_user_entries(current_user: User, db_session: Session):
    # Get user entries
    statement = select(JournalEntry).where(JournalEntry.user_id == current_user.id)
    entries = db_session.exec(statement).all()

    return entries

# Get single entry by id
def get_entry_by_id(entry_id: UUID, current_user: User, db_session: Session):
    # Get single journal entry
    statement = select(JournalEntry).where(JournalEntry.id == entry_id)
    entry = db_session.exec(statement).first()

    # If entry doesn't exist
    if not entry:
        raise JournalNotFoundError(entry_id)

    # If entry doesn't belong to current user
    if entry.user_id != current_user.id:
        raise UnauthorizedJournalAccess()

    return entry

# Service to upload journal audio entry
def attach_audio(data: bytes, payload: JournalAudioAttach, entry_id: UUID, current_user: User, db_session: Session):
    # Get entry by id
    entry = get_entry_by_id(entry_id, current_user, db_session)

    # Create audio onject key
    audio_key = audio_object_key(current_user.id, entry.id)

    # Delete id there's already one so no duplicates
    if entry.audio_object_key:
        delete_audio(entry.audio_object_key)

    # Write audio to file
    write_audio(audio_key, data)

    # Set entry audio details
    entry.audio_object_key = audio_key
    entry.audio_duration = payload.duration
    entry.audio_mime_type = payload.mime_type.value if payload.mime_type else "audio/webm"

    db_session.commit()
    db_session.refresh(entry)

    return entry

# Service to get audio playback
def get_audio(entry_id: UUID, current_user: User, db_session: Session):
    # Get entry by id
    entry = get_entry_by_id(entry_id, current_user, db_session)

    # Validate entry has audio object key
    if not entry.audio_object_key:
        raise NoAudioObjectKey()

    # Get audio file path
    file_path = file_path_for_key(entry.audio_object_key)

    # Validate file path
    if not file_path.is_file():
        raise AudioFilePathDoesNotExist()

    mime_type = entry.audio_mime_type if entry.audio_mime_type else "audio/webm"

    return (file_path, mime_type)

# Service to update an entry
def update_entry(update_data: JournalEntryUpdate, entry_id: UUID, current_user: User, db_session: Session):
    # Get entry
    entry = get_entry_by_id(entry_id, current_user, db_session)

    # Convert update data to a dict
    update_dict = update_data.model_dump(exclude_unset=True)

    # Update entry attributes
    for key, value in update_dict.items():
        setattr(entry, key, value)

    # Commit updated entry
    db_session.commit()
    db_session.refresh(entry)

    return entry


# Service to delete an entry
def delete_entry(entry_id: UUID, current_user: User, db_session: Session):
    # Get entry
    entry = get_entry_by_id(entry_id, current_user, db_session)

    if entry.audio_object_key:
        delete_audio(entry.audio_object_key)

    # Delete entry
    db_session.delete(entry)
    db_session.commit()

    return None

# Service to delete all journal entries
def delete_all_entries(current_user: User, db_session: Session):
    # Get all user entries
    entries = get_user_entries(current_user, db_session)

    # Loop through entries and delete all audio files
    for entry in entries:
        if entry.audio_object_key:
            delete_audio(entry.audio_object_key)

    # Delete all user entries
    statement = delete(JournalEntry).where(JournalEntry.user_id == current_user.id)
    db_session.exec(statement)
    db_session.commit()

    return None