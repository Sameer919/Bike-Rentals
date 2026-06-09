import uuid
from sqlalchemy import String, DateTime, func, Uuid
from sqlalchemy.orm import Mapped, mapped_column
from app.database.base import Base

class ContactMessage(Base):
    __tablename__ = "contact_messages"
    
    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    full_name: Mapped[str] = mapped_column(String, nullable=False)
    email: Mapped[str] = mapped_column(String, index=True, nullable=False)
    phone: Mapped[str] = mapped_column(String, nullable=False)
    message: Mapped[str] = mapped_column(String, nullable=False)
    status: Mapped[str] = mapped_column(String, default="unread", index=True) # 'unread', 'read', 'replied'
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), server_default=func.now())
