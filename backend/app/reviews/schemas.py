from pydantic import BaseModel, Field
import uuid
from datetime import datetime
from typing import Optional

class ReviewBase(BaseModel):
    bike_id: uuid.UUID
    rating: int = Field(..., ge=1, le=5, description="Rating must be between 1 and 5")
    review_text: str

class ReviewCreate(ReviewBase):
    pass

class ReviewResponse(ReviewBase):
    id: uuid.UUID
    user_id: uuid.UUID
    created_at: datetime

    class Config:
        from_attributes = True
