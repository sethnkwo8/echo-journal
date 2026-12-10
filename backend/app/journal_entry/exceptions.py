# backend/app/journal_entry/exceptions.py
from uuid import UUID

# Base class for all journal errors
class JournalError(Exception):
    def __init__(self, message: str, status_code: int, code: str):
        self.message = message
        self.status_code = status_code
        self.code = code
        super().__init__(self.message)

# Exception for journal not found
class JournalNotFoundError(JournalError):
    def __init__(self, entry_id: UUID):
        super().__init__(
            message=f"Journal with ID {entry_id} not found",
            status_code=404,
            code="JOURNAL_NOT_FOUND"
        )

# Exception for unauthorized journal
class UnauthorizedJournalAccess(JournalError):
    def __init__(self):
        super().__init__(
            message="Unauthorized to access journal",
            status_code=401,
            code="UNAUTHORIZED_JOURNAL_ACCESS",
        )

# Exception for invalid audio object key
class InvalidKey(JournalError):
    def __init__(self):
        super().__init__(
            message="Object key format is invalid",
            status_code=400,
            code="INVALID_KEY",
        )

# Exception for empty audio
class EmptyAudio(JournalError):
    def __init__(self):
        super().__init__(
            message="Audio is empty",
            status_code=400,
            code="EMPTY_AUDIO",
        )

# Exception for no audio object key
class NoAudioObjectKey(JournalError):
    def __init__(self):
        super().__init__(
            message="No audio recording for this entry",
            status_code=404,
            code="NO_AUDIO_OBJECT_KEY",
        )

# Exception no audio file path
class AudioFilePathDoesNotExist(JournalError):
    def __init__(self):
        super().__init__(
            message="Audio file path does not exist",
            status_code=404,
            code="AUDIO_FILE_PATH_DOES_NOT_EXIST",
        )

