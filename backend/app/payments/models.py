import uuid
from sqlalchemy import String, ForeignKey, Float, DateTime, func, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.base import Base
from typing import TYPE_CHECKING, Optional

if TYPE_CHECKING:
    from app.bookings.models import Booking

class Payment(Base):
    __tablename__ = "payments"
    
    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    booking_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("bookings.id", ondelete="CASCADE"), nullable=False)
    razorpay_order_id: Mapped[str] = mapped_column(String, index=True, nullable=False)
    razorpay_payment_id: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    razorpay_signature: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    
    # New Field: Unique Alphanumeric reference code generated for scans and payment confirmations
    payment_reference: Mapped[str] = mapped_column(String, unique=True, index=True, nullable=False)
    
    amount: Mapped[float] = mapped_column(Float, nullable=False)
    currency: Mapped[str] = mapped_column(String, default="INR")
    payment_method: Mapped[str] = mapped_column(String, default="UPI") # 'UPI', 'card', 'netbanking'
    payment_status: Mapped[str] = mapped_column(String, default="pending", index=True) # 'pending', 'paid', 'failed', 'refunded'
    transaction_date: Mapped[DateTime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    booking: Mapped["Booking"] = relationship("Booking", back_populates="payment")

    # Legacy Compatibility
    @property
    def status(self) -> str:
        return self.payment_status

    @status.setter
    def status(self, value: str):
        self.payment_status = value
