import uuid
from sqlalchemy import String, ForeignKey, DateTime, func, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.base import Base
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from app.users.models import User

class Document(Base):
    __tablename__ = "documents"
    
    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    document_type: Mapped[str] = mapped_column(String, default="driving_license", index=True)
    document_url: Mapped[str] = mapped_column(String, nullable=False) # Stores file path or absolute URL
    verification_status: Mapped[str] = mapped_column(String, default="pending", index=True) # 'pending', 'verified', 'rejected'
    uploaded_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="documents")

    # Legacy Compatibility
    @property
    def file_path(self) -> str:
        return self.document_url

    @file_path.setter
    def file_path(self, value: str):
        self.document_url = value

    @property
    def status(self) -> str:
        return self.verification_status

    @status.setter
    def status(self, value: str):
        self.verification_status = value
