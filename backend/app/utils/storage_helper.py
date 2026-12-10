# backend/app/utils/storage_helper.py
import uuid
from dotenv import load_dotenv
import os
from pathlib import Path 
from app.journal_entry.exceptions import InvalidKey, EmptyAudio

load_dotenv()

storage_root = os.getenv("AUDIO_STORAGE_ROOT")

# Helper function to create audio object key
def audio_object_key(user_id: uuid.UUID, entry_id: uuid.UUID, ext=".webm") -> str :
    if ext.startswith("."):
        key = f"{user_id}/{entry_id}{ext}"
    else: 
        key = f"{user_id}/{entry_id}.{ext}"
    return key

# Helper function to create file path from key
def file_path_for_key(key: str) -> Path:
    # Key validation
    if key.startswith("/"):
        raise InvalidKey()
    if ".." in key:
        raise InvalidKey()

    root = Path(storage_root or "uploads/audio").resolve()

    # Ensure resolved path is under root
    path = (root / key).resolve()
    try:
        path.relative_to(root)
    except ValueError:
        raise InvalidKey()
    return path

# Helper function to write audio to file
def write_audio(key: str, data: bytes) -> None:
    # If audio is empty
    if not data:
        raise EmptyAudio()

    # Get file path
    path = file_path_for_key(key)    

    # Ensure parent folders exist before writing
    path.parent.mkdir(parents=True, exist_ok=True)

    # Write complete audio file bytes directly
    path.write_bytes(data)

# Helper function to delete audio from file path
def delete_audio(key: str) -> None:
    path = file_path_for_key(key)

    # Delete file
    path.unlink(missing_ok=True)