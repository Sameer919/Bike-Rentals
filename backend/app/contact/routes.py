from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from pydantic import BaseModel, EmailStr
import uuid
from datetime import datetime

from app.database.engine import get_db
from app.contact.models import ContactMessage
from app.users.routes import get_current_admin
from app.users.models import User

router = APIRouter(prefix="/contact", tags=["contact"])

class ContactCreate(BaseModel):
    full_name: str
    email: EmailStr
    phone: str
    message: str

class ContactResponse(BaseModel):
    id: uuid.UUID
    full_name: str
    email: str
    phone: str
    message: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

@router.post("", response_model=ContactResponse)
async def create_contact_message(
    msg_in: ContactCreate,
    db: AsyncSession = Depends(get_db)
):
    new_msg = ContactMessage(
        full_name=msg_in.full_name,
        email=msg_in.email,
        phone=msg_in.phone,
        message=msg_in.message,
        status="unread"
    )
    db.add(new_msg)
    await db.commit()
    await db.refresh(new_msg)
    return new_msg

@router.get("", response_model=List[ContactResponse])
async def list_contact_messages(
    current_admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(ContactMessage).order_by(ContactMessage.created_at.desc())
    res = await db.execute(stmt)
    messages = res.scalars().all()
    return messages
