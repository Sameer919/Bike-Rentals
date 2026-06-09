import uuid
from sqlalchemy import String, Boolean, Integer, Float, JSON, ForeignKey, DateTime, func, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.base import Base
from typing import List, TYPE_CHECKING, Optional

if TYPE_CHECKING:
    from app.bookings.models import Booking
    from app.reviews.models import Review

class Bike(Base):
    __tablename__ = "bikes"
    
    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    bike_name: Mapped[str] = mapped_column(String, index=True, nullable=False)
    brand: Mapped[str] = mapped_column(String, index=True, nullable=False)
    model: Mapped[str] = mapped_column(String, index=True, nullable=False)
    category: Mapped[str] = mapped_column(String, index=True, nullable=False) # 'scooter', 'motorcycle', 'premium'
    engine_capacity: Mapped[Optional[str]] = mapped_column(String, nullable=True) # e.g. '125cc', '350cc'
    transmission: Mapped[Optional[str]] = mapped_column(String, default="automatic") # 'automatic' or 'manual'
    fuel_type: Mapped[Optional[str]] = mapped_column(String, default="petrol")
    mileage: Mapped[str] = mapped_column(String, nullable=False)
    seating_capacity: Mapped[int] = mapped_column(Integer, default=2)
    price_per_day: Mapped[int] = mapped_column(Integer, nullable=False)
    security_deposit: Mapped[int] = mapped_column(Integer, default=0)
    location: Mapped[Optional[str]] = mapped_column(String, default="Goa")
    availability_status: Mapped[str] = mapped_column(String, default="available", index=True) # 'available', 'rented', 'maintenance'
    thumbnail_image: Mapped[str] = mapped_column(String, nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    features: Mapped[list] = mapped_column(JSON, default=list) # Store features as JSON list
    
    # Rating metadata retained for presentation
    rating: Mapped[float] = mapped_column(Float, default=4.8)
    review_count: Mapped[int] = mapped_column(Integer, default=0)
    original_price: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relationships
    bookings: Mapped[List["Booking"]] = relationship("Booking", back_populates="bike", cascade="all, delete-orphan")
    reviews: Mapped[List["Review"]] = relationship("Review", back_populates="bike", cascade="all, delete-orphan")
    images: Mapped[List["BikeImage"]] = relationship("BikeImage", back_populates="bike", cascade="all, delete-orphan")

    # Legacy Compatibility Getters/Setters for Next.js Frontend
    @property
    def name(self) -> str:
        return self.bike_name

    @name.setter
    def name(self, value: str):
        self.bike_name = value

    @property
    def price(self) -> int:
        return self.price_per_day

    @price.setter
    def price(self, value: int):
        self.price_per_day = value

    @property
    def seating(self) -> int:
        return self.seating_capacity

    @seating.setter
    def seating(self, value: int):
        self.seating_capacity = value

    @property
    def available(self) -> bool:
        return self.availability_status == "available"

    @available.setter
    def available(self, value: bool):
        self.availability_status = "available" if value else "unavailable"

    @property
    def image(self) -> str:
        return self.thumbnail_image

    @image.setter
    def image(self, value: str):
        self.thumbnail_image = value


class BikeImage(Base):
    __tablename__ = "bike_images"
    
    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    bike_id: Mapped[uuid.UUID] = mapped_column(Uuid, ForeignKey("bikes.id", ondelete="CASCADE"), nullable=False)
    image_url: Mapped[str] = mapped_column(String, nullable=False)
    is_primary: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    bike: Mapped["Bike"] = relationship("Bike", back_populates="images")
