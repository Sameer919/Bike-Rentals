from pydantic import BaseModel
from typing import Optional
import uuid

class PaymentCreateOrder(BaseModel):
    amount: float

class PaymentCreateOrderResponse(BaseModel):
    razorpay_order_id: str
    amount: float
    currency: str = "INR"

class PaymentResponse(BaseModel):
    id: uuid.UUID
    booking_id: uuid.UUID
    razorpay_order_id: str
    razorpay_payment_id: Optional[str] = None
    payment_reference: str
    amount: float
    status: str

    class Config:
        from_attributes = True
