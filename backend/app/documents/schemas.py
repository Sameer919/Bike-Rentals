from pydantic import BaseModel
import uuid

class DocumentResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    document_type: str
    file_path: str
    status: str

    class Config:
        from_attributes = True
