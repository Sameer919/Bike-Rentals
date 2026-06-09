from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession
import os
import uuid

from app.database.engine import get_db
from app.documents.models import Document
from app.documents.schemas import DocumentResponse
from app.users.routes import get_current_user
from app.users.models import User

router = APIRouter(prefix="/documents", tags=["documents"])

# Ensure uploads folder path is configured
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "uploads")


@router.post("/upload", response_model=dict)
async def upload_document(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Verify file content type
    content_type = file.content_type
    if not (content_type.startswith("image/") or content_type == "application/pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only images (JPEG/PNG) or PDF files are accepted",
        )
    
    # Save file with a unique name
    extension = os.path.splitext(file.filename)[1] or (".jpg" if "image" in content_type else ".pdf")
    filename = f"{current_user.id}_{uuid.uuid4().hex}{extension}"
    file_path = os.path.join(UPLOAD_DIR, filename)
    
    try:
        os.makedirs(UPLOAD_DIR, exist_ok=True)
        with open(file_path, "wb") as f:
            f.write(await file.read())
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Could not save file: {str(e)}"
        )
    
    # Save document records in database
    web_path = f"/uploads/{filename}"
    new_doc = Document(
        user_id=current_user.id,
        document_type="driving_license",
        document_url=web_path,
        verification_status="pending"
    )
    db.add(new_doc)
    await db.commit()
    
    return {"file_path": web_path}
