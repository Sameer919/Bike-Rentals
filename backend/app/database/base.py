from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    pass

# Import all models to register them on the Base declarative metadata
from app.users.models import User
from app.bikes.models import Bike, BikeImage
from app.bookings.models import Booking
from app.documents.models import Document
from app.payments.models import Payment
from app.reviews.models import Review
from app.chat.models import ChatHistory
from app.contact.models import ContactMessage
from app.admin.models import AdminActivityLog
