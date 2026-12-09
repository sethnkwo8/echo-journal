# backend/app/utils/parse_audio_mime.py
from app.journal_entry.schema import AudioMimeType
from fastapi import HTTPException

# Parse mime type with the file content type
def parse_audio_mime(content_type: str | None) -> AudioMimeType:
    if not content_type:
        raise HTTPException(status_code=415, detail="Unsupported audio format")
    base = content_type.split(";")[0].strip().lower()
    try:
        return AudioMimeType(base)
    except ValueError:
        raise HTTPException(status_code=415, detail="Unsupported audio format")