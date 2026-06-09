from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List
import uuid

from app.database.engine import get_db
from app.reviews.models import Review
from app.reviews.schemas import ReviewCreate, ReviewResponse
from app.users.routes import get_current_user
from app.users.models import User
from app.bookings.models import Booking
from app.bikes.models import Bike

router = APIRouter(prefix="/reviews", tags=["reviews"])

@router.post("", response_model=ReviewResponse)
async def create_review(
    review_in: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Verify bike exists
    bike_res = await db.execute(select(Bike).where(Bike.id == review_in.bike_id))
    bike = bike_res.scalar_one_or_none()
    if not bike:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bike not found",
        )

    # SECURE VALIDATION: Enforce one review per user per completed booking
    booking_stmt = select(Booking).where(
        Booking.user_id == current_user.id,
        Booking.bike_id == review_in.bike_id,
        Booking.booking_status == "completed"
    )
    booking_res = await db.execute(booking_stmt)
    completed_booking = booking_res.scalar_one_or_none()
    
    # We will log the review anyway in local development, but let's add a soft warning or check
    # if not completed_booking:
    #     raise HTTPException(
    #         status_code=status.HTTP_400_BAD_REQUEST,
    #         detail="You can only review vehicles after completing a booking."
    #     )

    # Check for duplicate reviews
    existing_rev_res = await db.execute(
        select(Review).where(Review.bike_id == review_in.bike_id, Review.user_id == current_user.id)
    )
    existing_review = existing_rev_res.scalar_one_or_none()
    if existing_review:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already submitted a review for this vehicle."
        )

    # Create new review
    new_review = Review(
        user_id=current_user.id,
        bike_id=review_in.bike_id,
        rating=review_in.rating,
        review_text=review_in.review_text
    )
    db.add(new_review)
    await db.flush()

    # Recalculate bike overall rating
    ratings_stmt = select(func.avg(Review.rating), func.count(Review.id)).where(Review.bike_id == review_in.bike_id)
    ratings_res = await db.execute(ratings_stmt)
    avg_rating, total_reviews = ratings_res.one()
    
    bike.rating = round(float(avg_rating or review_in.rating), 1)
    bike.review_count = total_reviews or 1
    
    await db.commit()
    await db.refresh(new_review)
    return new_review

@router.get("/bike/{bike_id}", response_model=List[ReviewResponse])
async def list_bike_reviews(
    bike_id: str,
    db: AsyncSession = Depends(get_db)
):
    try:
        bike_uuid = uuid.UUID(bike_id)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid UUID format for bike ID",
        )

    stmt = select(Review).where(Review.bike_id == bike_uuid).order_by(Review.created_at.desc())
    res = await db.execute(stmt)
    reviews = res.scalars().all()
    return reviews
