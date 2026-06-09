from fastapi import APIRouter, Depends, HTTPException, status
import uuid

from app.payments.schemas import PaymentCreateOrder, PaymentCreateOrderResponse
from app.users.routes import get_current_user
from app.users.models import User
from app.config.settings import settings

router = APIRouter(prefix="/payments", tags=["payments"])

@router.post("/create-order", response_model=PaymentCreateOrderResponse)
async def create_order(
    order_in: PaymentCreateOrder,
    current_user: User = Depends(get_current_user)
):
    # Generate a realistic Razorpay Order ID format: order_14chars
    order_id = f"order_{uuid.uuid4().hex[:14]}"
    
    # If Razorpay keys are configured in the future, we can add Razorpay SDK integration:
    # if settings.RAZORPAY_KEY_ID and settings.RAZORPAY_KEY_SECRET:
    #     # client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
    #     # ...
    #     pass
    
    return {
        "razorpay_order_id": order_id,
        "amount": order_in.amount,
        "currency": "INR"
    }
