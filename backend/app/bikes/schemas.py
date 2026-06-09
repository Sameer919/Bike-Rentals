from pydantic import BaseModel
from typing import List, Optional
import uuid

class BikeBase(BaseModel):
    name: str # maps to bike_name
    category: str # 'scooter', 'motorcycle', 'premium'
    price: int # maps to price_per_day
    mileage: str
    seating: int = 2 # maps to seating_capacity
    image: str # maps to thumbnail_image
    available: bool = True # maps to availability_status == 'available'
    description: Optional[str] = None
    features: List[str] = []
    
    # PostgreSQL fields
    brand: Optional[str] = None
    model: Optional[str] = None
    engine_capacity: Optional[str] = None
    transmission: Optional[str] = "automatic"
    fuel_type: Optional[str] = "petrol"
    security_deposit: int = 0
    location: Optional[str] = "Goa"
    availability_status: Optional[str] = "available"

class BikeCreate(BikeBase):
    id: Optional[uuid.UUID] = None

class BikeResponse(BikeBase):
    id: uuid.UUID
    original_price: Optional[int] = None
    rating: float = 4.8
    review_count: int = 0

    class Config:
        from_attributes = True
