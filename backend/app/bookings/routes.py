from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_
from sqlalchemy.orm import joinedload
from typing import List
from datetime import datetime, date
import uuid
import urllib.parse

from app.config.settings import settings
from app.database.engine import get_db
from app.bookings.models import Booking
from app.bookings.schemas import BookingCreate, BookingResponse
from app.bikes.models import Bike
from app.payments.models import Payment
from app.users.routes import get_current_user, get_current_admin
from app.users.models import User

router = APIRouter(prefix="/bookings", tags=["bookings"])

def format_booking(b: Booking) -> dict:
    try:
        start = datetime.strptime(b.start_date, "%Y-%m-%d")
        end = datetime.strptime(b.end_date, "%Y-%m-%d")
        duration = max(1, (end - start).days)
    except Exception:
        duration = 1

    payment_status = b.payment.payment_status if b.payment else "unpaid"
    payment_reference = b.payment.payment_reference if b.payment else ""
    
    # Generate UPI QR link and image URL dynamically
    upi_payee = settings.UPI_PAYEE_ID
    payee_name = urllib.parse.quote(settings.UPI_PAYEE_NAME)
    upi_link = f"upi://pay?pa={upi_payee}&pn={payee_name}&am={b.total_amount}&cu=INR&tn={payment_reference}"
    qr_code_url = f"https://api.qrserver.com/v1/create-qr-code/?size=300x300&data={urllib.parse.quote(upi_link)}"
    
    # Prepare serializable bike object that preserves legacy fields
    bike_data = None
    if b.bike:
        bike_data = {
            "id": str(b.bike.id),
            "name": b.bike.bike_name,
            "brand": b.bike.brand,
            "model": b.bike.model,
            "category": b.bike.category,
            "price": b.bike.price_per_day,
            "price_per_day": b.bike.price_per_day,
            "mileage": b.bike.mileage,
            "seating": b.bike.seating_capacity,
            "seating_capacity": b.bike.seating_capacity,
            "image": b.bike.thumbnail_image,
            "thumbnail_image": b.bike.thumbnail_image,
            "available": b.bike.availability_status == "available",
            "availability_status": b.bike.availability_status,
            "description": b.bike.description,
            "features": b.bike.features,
            "rating": b.bike.rating,
            "review_count": b.bike.review_count
        }

    user_data = None
    if b.user:
        user_data = {
            "id": str(b.user.id),
            "name": b.user.full_name,
            "email": b.user.email,
            "phone": b.user.phone_number,
            "role": b.user.role,
            "is_verified": b.user.is_verified,
            "is_active": b.user.is_active
        }

    return {
        "id": b.id,
        "user_id": b.user_id,
        "bike_id": b.bike_id,
        "pickup_date": b.start_date,
        "pickupDate": b.start_date,
        "return_date": b.end_date,
        "returnDate": b.end_date,
        "pickup_location": b.pickup_location,
        "pickupLocation": b.pickup_location,
        "drop_location": b.drop_location,
        "dropLocation": b.drop_location,
        "booking_reference": b.booking_reference,
        "total_amount": b.total_amount,
        "totalAmount": b.total_amount,
        "status": b.booking_status,
        "booking_status": b.booking_status,
        "payment_status": payment_status,
        "paymentStatus": payment_status,
        "security_deposit_status": b.security_deposit_status,
        "duration": duration,
        "bike": bike_data,
        "bikeName": b.bike.bike_name if b.bike else "Unknown Bike",
        "bikeImage": b.bike.thumbnail_image if b.bike else "",
        "user": user_data,
        "payment_reference": payment_reference,
        "upi_link": upi_link,
        "qr_code_url": qr_code_url
    }

@router.post("/create", response_model=BookingResponse)
async def create_booking(
    booking_in: BookingCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Verify bike exists
    result = await db.execute(select(Bike).where(Bike.id == booking_in.bike_id))
    bike = result.scalar_one_or_none()
    if not bike:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vehicle not found",
        )
    
    if bike.availability_status != "available":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Vehicle is currently marked as unavailable or in maintenance.",
        )
        
    # Date Range Validations
    try:
        pickup = datetime.strptime(booking_in.pickup_date, "%Y-%m-%d").date()
        return_d = datetime.strptime(booking_in.return_date, "%Y-%m-%d").date()
        today = date.today()
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid date formats. Must be YYYY-MM-DD",
        )
        
    if pickup < today:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Pickup date cannot be in the past.",
        )
    if return_d <= pickup:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Return date must be after pickup date.",
        )
        
    total_days = max(1, (return_d - pickup).days)
    
    # Double Booking Prevention: Check overlapping dates for this bike
    overlap_stmt = select(Booking).where(
        and_(
            Booking.bike_id == booking_in.bike_id,
            Booking.booking_status != "cancelled",
            # (start_date < requested_return) AND (end_date > requested_pickup)
            Booking.start_date < booking_in.return_date,
            Booking.end_date > booking_in.pickup_date
        )
    )
    overlap_result = await db.execute(overlap_stmt)
    overlapping_booking = overlap_result.scalar_one_or_none()
    if overlapping_booking:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Vehicle is already booked for these dates.",
        )

    # Dynamic secure price verification
    expected_amount = total_days * bike.price_per_day
    
    # Set references
    booking_ref = f"BK-RIDE-{uuid.uuid4().hex[:8].upper()}"
    payment_ref = f"PAY-UPI-{uuid.uuid4().hex[:12].upper()}"
    
    booking_status = "confirmed" if booking_in.razorpay_payment_id else "pending"
    payment_status = "paid" if booking_in.razorpay_payment_id else "unpaid"
    
    new_booking = Booking(
        user_id=current_user.id,
        bike_id=booking_in.bike_id,
        booking_reference=booking_ref,
        pickup_location=booking_in.pickup_location,
        drop_location=booking_in.drop_location or "Goa",
        start_date=booking_in.pickup_date,
        end_date=booking_in.return_date,
        total_days=total_days,
        total_amount=expected_amount,
        booking_status=booking_status,
        payment_status=payment_status,
        security_deposit_status="pending"
    )
    db.add(new_booking)
    await db.flush() # Populate Booking ID
    
    # Create payment record
    order_id = booking_in.razorpay_order_id or f"order_mock_{uuid.uuid4().hex[:10]}"
    
    new_payment = Payment(
        booking_id=new_booking.id,
        razorpay_order_id=order_id,
        razorpay_payment_id=booking_in.razorpay_payment_id,
        razorpay_signature=booking_in.razorpay_signature,
        payment_reference=payment_ref,
        amount=expected_amount,
        payment_method="UPI",
        payment_status=payment_status
    )
    db.add(new_payment)
    await db.commit()
    
    # Fetch complete booking object with joint loads
    stmt = (
        select(Booking)
        .where(Booking.id == new_booking.id)
        .options(joinedload(Booking.bike), joinedload(Booking.payment), joinedload(Booking.user))
    )
    res = await db.execute(stmt)
    booking_db = res.scalar_one()
    
    return format_booking(booking_db)

@router.get("/my", response_model=List[BookingResponse])
async def list_my_bookings(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = (
        select(Booking)
        .where(Booking.user_id == current_user.id)
        .options(joinedload(Booking.bike), joinedload(Booking.payment), joinedload(Booking.user))
        .order_by(Booking.created_at.desc())
    )
    res = await db.execute(stmt)
    bookings = res.scalars().all()
    return [format_booking(b) for b in bookings]

@router.get("/all", response_model=List[BookingResponse])
async def list_all_bookings(
    current_admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    stmt = (
        select(Booking)
        .options(joinedload(Booking.bike), joinedload(Booking.payment), joinedload(Booking.user))
        .order_by(Booking.created_at.desc())
    )
    res = await db.execute(stmt)
    bookings = res.scalars().all()
    return [format_booking(b) for b in bookings]
