from pydantic import BaseModel
from typing import Optional, Any
import uuid

class BookingCreate(BaseModel):
    bike_id: uuid.UUID
    pickup_date: str
    return_date: str
    pickup_location: str
    drop_location: Optional[str] = "Goa"
    total_amount: float
    
    # Razorpay details for direct checkout integration
    razorpay_order_id: Optional[str] = None
    razorpay_payment_id: Optional[str] = None
    razorpay_signature: Optional[str] = None

class BookingResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    bike_id: uuid.UUID
    pickup_date: str
    return_date: str
    pickup_location: str
    drop_location: Optional[str] = "Goa"
    booking_reference: Optional[str] = None
    total_amount: float
    status: str
    booking_status: Optional[str] = None
    payment_status: Optional[str] = None
    security_deposit_status: Optional[str] = None
    duration: int
    bike: Any
    bikeName: str
    bikeImage: str
    paymentStatus: str
    user: Any
    
    # Newly requested unique UPI scan parameters
    payment_reference: Optional[str] = None
    upi_link: Optional[str] = None
    qr_code_url: Optional[str] = None

    class Config:
        from_attributes = True
