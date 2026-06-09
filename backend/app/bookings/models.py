import uuid
from sqlalchemy import String, Integer, ForeignKey, DateTime, func, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.base import Base
from typing import TYPE_CHECKING, Optional

if TYPE_CHECKING:
    from app.users.models import User
    from app.bikes.models import Bike
    from app.payments.models import Payment

class Booking(Base):
    __tablename__ = "bookings"
    
    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    bike_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("bikes.id", ondelete="CASCADE"), nullable=False)
    booking_reference: Mapped[str] = mapped_column(String, unique=True, index=True, nullable=False)
    pickup_location: Mapped[str] = mapped_column(String, nullable=False)
    drop_location: Mapped[str] = mapped_column(String, default="Goa")
    start_date: Mapped[str] = mapped_column(String, nullable=False) # Store as string YYYY-MM-DD for simpler sync with frontend
    end_date: Mapped[str] = mapped_column(String, nullable=False)   # Store as string YYYY-MM-DD
    total_days: Mapped[int] = mapped_column(Integer, nullable=False)
    total_amount: Mapped[float] = mapped_column(Integer, nullable=False)
    booking_status: Mapped[str] = mapped_column(String, default="pending", index=True) # 'pending', 'confirmed', 'cancelled', 'completed'
    payment_status: Mapped[str] = mapped_column(String, default="unpaid", index=True) # 'unpaid', 'paid', 'refunded'
    security_deposit_status: Mapped[str] = mapped_column(String, default="pending") # 'pending', 'paid', 'refunded'
    
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="bookings")
    bike: Mapped["Bike"] = relationship("Bike", back_populates="bookings")
    payment: Mapped["Payment"] = relationship("Payment", back_populates="booking", uselist=False, cascade="all, delete-orphan")

    # Legacy Compatibility Getters/Setters for Next.js Frontend
    @property
    def pickup_date(self) -> str:
        return self.start_date

    @pickup_date.setter
    def pickup_date(self, value: str):
        self.start_date = value

    @property
    def return_date(self) -> str:
        return self.end_date

    @return_date.setter
    def return_date(self, value: str):
        self.end_date = value

    @property
    def status(self) -> str:
        return self.booking_status

    @status.setter
    def status(self, value: str):
        self.booking_status = value
