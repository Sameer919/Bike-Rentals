import asyncio
import uuid
from datetime import datetime, date
from sqlalchemy import select
from app.database.engine import async_session_factory, engine
from app.database.base import Base
from app.users.models import User
from app.bikes.models import Bike, BikeImage
from app.bookings.models import Booking
from app.payments.models import Payment
from app.reviews.models import Review
from app.config.security import get_password_hash

bikes_data = [
    {
        "bike_name": "Honda Activa 6G",
        "brand": "Honda",
        "model": "Activa 6G",
        "category": "scooter",
        "price_per_day": 399,
        "original_price": 499,
        "mileage": "50 km/l",
        "seating_capacity": 2,
        "rating": 4.8,
        "review_count": 234,
        "thumbnail_image": "/images/bikes/activa.png",
        "availability_status": "available",
        "engine_capacity": "110cc",
        "transmission": "automatic",
        "fuel_type": "petrol",
        "security_deposit": 500,
        "location": "Calangute, Goa",
        "description": "The Honda Activa 6G is the most popular and reliable scooter for exploring Goa. Perfect for beach rides and city commutes with excellent fuel efficiency.",
        "features": ["LED Headlamp", "External Fuel Lid", "USB Charging", "Combi Brake System", "Under-seat Storage"]
    },
    {
        "bike_name": "Royal Enfield Classic 350",
        "brand": "Royal Enfield",
        "model": "Classic 350",
        "category": "premium",
        "price_per_day": 1299,
        "original_price": 1599,
        "mileage": "35 km/l",
        "seating_capacity": 2,
        "rating": 4.9,
        "review_count": 189,
        "thumbnail_image": "/images/bikes/royal-enfield.png",
        "availability_status": "available",
        "engine_capacity": "349cc",
        "transmission": "manual",
        "fuel_type": "petrol",
        "security_deposit": 2000,
        "location": "Anjuna, Goa",
        "description": "The Royal Enfield Classic 350 is the ultimate ride for exploring Goa's scenic coastal roads. A timeless classic with a thumping engine and retro styling.",
        "features": ["Dual Channel ABS", "Tripper Navigation", "Halogen Headlamp", "Electric Start", "Touring Friendly"]
    },
    {
        "bike_name": "Vespa VXL 125",
        "brand": "Vespa",
        "model": "VXL 125",
        "category": "scooter",
        "price_per_day": 599,
        "original_price": None,
        "mileage": "45 km/l",
        "seating_capacity": 2,
        "rating": 4.6,
        "review_count": 156,
        "thumbnail_image": "/images/bikes/vespa.png",
        "availability_status": "available",
        "engine_capacity": "124cc",
        "transmission": "automatic",
        "fuel_type": "petrol",
        "security_deposit": 1000,
        "location": "Panaji, Goa",
        "description": "The iconic Vespa VXL 125 combines Italian style with modern engineering. A head-turner on every Goa road with premium build quality.",
        "features": ["LED DRL", "Digital Speedometer", "Chrome Accents", "USB Charging Port", "Premium Finish"]
    },
    {
        "bike_name": "KTM Duke 200",
        "brand": "KTM",
        "model": "Duke 200",
        "category": "motorcycle",
        "price_per_day": 999,
        "original_price": 1199,
        "mileage": "35 km/l",
        "seating_capacity": 2,
        "rating": 4.7,
        "review_count": 142,
        "thumbnail_image": "/images/bikes/ktm.png",
        "availability_status": "available",
        "engine_capacity": "199cc",
        "transmission": "manual",
        "fuel_type": "petrol",
        "security_deposit": 1500,
        "location": "Candolim, Goa",
        "description": "The KTM Duke 200 is a sporty streetfighter perfect for thrill-seekers exploring Goa's winding roads. Powerful and agile with an aggressive design.",
        "features": ["ABS", "LED Headlamp", "Digital Instrument Cluster", "Slipper Clutch", "Underbelly Exhaust"]
    },
    {
        "bike_name": "Bajaj Pulsar 150",
        "brand": "Bajaj",
        "model": "Pulsar 150",
        "category": "motorcycle",
        "price_per_day": 699,
        "original_price": None,
        "mileage": "40 km/l",
        "seating_capacity": 2,
        "rating": 4.5,
        "review_count": 198,
        "thumbnail_image": "/images/bikes/pulsar.png",
        "availability_status": "available",
        "engine_capacity": "149cc",
        "transmission": "manual",
        "fuel_type": "petrol",
        "security_deposit": 1000,
        "location": "Baga, Goa",
        "description": "The Bajaj Pulsar 150 is a reliable commuter motorcycle that balances power and efficiency. Great for long rides across Goa with comfortable ergonomics.",
        "features": ["Twin Disc Brakes", "DTS-i Engine", "Projection Headlamp", "Digital Console", "Nitrox Suspension"]
    },
    {
        "bike_name": "Suzuki Access 125",
        "brand": "Suzuki",
        "model": "Access 125",
        "category": "scooter",
        "price_per_day": 449,
        "original_price": None,
        "mileage": "48 km/l",
        "seating_capacity": 2,
        "rating": 4.6,
        "review_count": 167,
        "thumbnail_image": "/images/bikes/access.png",
        "availability_status": "available",
        "engine_capacity": "124cc",
        "transmission": "automatic",
        "fuel_type": "petrol",
        "security_deposit": 500,
        "location": "Colva, Goa",
        "description": "The Suzuki Access 125 offers a smooth riding experience with class-leading mileage. Perfect for couples exploring Goa comfortably.",
        "features": ["LED Headlamp", "Bluetooth Connectivity", "External Fuel Filler", "Disc Brake", "Large Boot Space"]
    },
    {
        "bike_name": "Honda Activa 6G DLX",
        "brand": "Honda",
        "model": "Activa 6G DLX",
        "category": "scooter",
        "price_per_day": 449,
        "original_price": None,
        "mileage": "48 km/l",
        "seating_capacity": 2,
        "rating": 4.7,
        "review_count": 145,
        "thumbnail_image": "/images/bikes/activa.png",
        "availability_status": "unavailable",
        "engine_capacity": "110cc",
        "transmission": "automatic",
        "fuel_type": "petrol",
        "security_deposit": 500,
        "location": "Margao, Goa",
        "description": "The deluxe edition of the popular Honda Activa 6G with added features and premium finish.",
        "features": ["LED Headlamp", "Deluxe Seat", "USB Charging", "Alloy Wheels", "Chrome Accents"]
    },
    {
        "bike_name": "Royal Enfield Himalayan",
        "brand": "Royal Enfield",
        "model": "Himalayan",
        "category": "premium",
        "price_per_day": 1599,
        "original_price": 1899,
        "mileage": "30 km/l",
        "seating_capacity": 2,
        "rating": 4.8,
        "review_count": 98,
        "thumbnail_image": "/images/bikes/royal-enfield.png",
        "availability_status": "available",
        "engine_capacity": "411cc",
        "transmission": "manual",
        "fuel_type": "petrol",
        "security_deposit": 2500,
        "location": "Arambol, Goa",
        "description": "The Royal Enfield Himalayan is built for adventure. Explore Goa's off-the-beaten-path trails and scenic backroads with confidence.",
        "features": ["Dual Channel ABS", "Tripper Navigation", "Long Travel Suspension", "Windscreen", "Adventure Ready"]
    }
]

async def seed_db():
    print("Seeding database tables...")
    
    # Initialize engine tables cleanly if needed
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        
    async with async_session_factory() as session:
        # 1. Seed admin: admin@sanandsand.com (SanSand@123)
        print("Checking admin profile...")
        res = await session.execute(select(User).where(User.email == "admin@sanandsand.com"))
        admin_exists = res.scalar_one_or_none()
        
        if not admin_exists:
            print("Creating administrative profile admin@sanandsand.com...")
            admin_user = User(
                email="admin@sanandsand.com",
                full_name="San & Sand Admin",
                phone_number="+918050455546",
                password_hash=get_password_hash("SanSand@123"),
                role="admin",
                is_verified=True,
                is_active=True
            )
            session.add(admin_user)
            await session.flush() # Populate UUID
            admin_uuid = admin_user.id
        else:
            admin_uuid = admin_exists.id

        # 2. Seed normal explorer user: explorer@gmail.com (user123)
        res = await session.execute(select(User).where(User.email == "explorer@gmail.com"))
        user_exists = res.scalar_one_or_none()
        if not user_exists:
            print("Creating test explorer account explorer@gmail.com...")
            test_user = User(
                email="explorer@gmail.com",
                full_name="Goa Explorer",
                phone_number="+919988776655",
                password_hash=get_password_hash("user123"),
                role="user",
                is_verified=True,
                is_active=True
            )
            session.add(test_user)
            await session.flush()
            user_uuid = test_user.id
        else:
            user_uuid = user_exists.id

        # 3. Seed vehicles
        print("Checking fleet inventory...")
        seeded_bikes = []
        for b_data in bikes_data:
            res = await session.execute(select(Bike).where(Bike.bike_name == b_data["bike_name"]))
            bike_exists = res.scalar_one_or_none()
            if not bike_exists:
                print(f"Adding bike: {b_data['bike_name']}...")
                new_bike = Bike(
                    bike_name=b_data["bike_name"],
                    brand=b_data["brand"],
                    model=b_data["model"],
                    category=b_data["category"],
                    price_per_day=b_data["price_per_day"],
                    original_price=b_data["original_price"],
                    mileage=b_data["mileage"],
                    seating_capacity=b_data["seating_capacity"],
                    rating=b_data["rating"],
                    review_count=b_data["review_count"],
                    thumbnail_image=b_data["thumbnail_image"],
                    availability_status=b_data["availability_status"],
                    engine_capacity=b_data["engine_capacity"],
                    transmission=b_data["transmission"],
                    fuel_type=b_data["fuel_type"],
                    security_deposit=b_data["security_deposit"],
                    location=b_data["location"],
                    description=b_data["description"],
                    features=b_data["features"]
                )
                session.add(new_bike)
                await session.flush() # Populate ID
                seeded_bikes.append(new_bike)
                
                # Add a few nested images inside bike_images table
                new_img = BikeImage(
                    bike_id=new_bike.id,
                    image_url=new_bike.thumbnail_image,
                    is_primary=True
                )
                session.add(new_img)
            else:
                seeded_bikes.append(bike_exists)

        # 4. Seed a few ratings/reviews for seeded bikes
        print("Checking fleet reviews...")
        if seeded_bikes:
            # Seed review for first bike
            target_bike = seeded_bikes[0]
            rev_res = await session.execute(
                select(Review).where(Review.bike_id == target_bike.id, Review.user_id == user_uuid)
            )
            if not rev_res.scalar_one_or_none():
                print(f"Adding seed review for: {target_bike.bike_name}...")
                new_review = Review(
                    user_id=user_uuid,
                    bike_id=target_bike.id,
                    rating=5,
                    review_text="Excellent condition! The Activa 6G was fully serviced, had great mileage, and Calangute pickup was extremely smooth."
                )
                session.add(new_review)

        await session.commit()
        print("Database seeding completed successfully!")

if __name__ == "__main__":
    asyncio.run(seed_db())
