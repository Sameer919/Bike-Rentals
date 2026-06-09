from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
import uuid

from app.database.engine import get_db
from app.bikes.models import Bike
from app.bikes.schemas import BikeCreate, BikeResponse
from app.users.routes import get_current_admin
from app.users.models import User
from app.admin.models import AdminActivityLog

router = APIRouter(prefix="/bikes", tags=["bikes"])

@router.get("", response_model=List[BikeResponse])
async def list_bikes(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Bike).order_by(Bike.created_at.desc()))
    bikes = result.scalars().all()
    return bikes

@router.post("", response_model=BikeResponse)
async def create_bike(
    bike_in: BikeCreate,
    current_admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    # Parse brand and model if missing
    brand_val = bike_in.brand or (bike_in.name.split()[0] if bike_in.name else "Generic")
    model_val = bike_in.model or (" ".join(bike_in.name.split()[1:]) if len(bike_in.name.split()) > 1 else "Bike")

    new_id = bike_in.id or uuid.uuid4()
    
    # Check if ID already exists
    result = await db.execute(select(Bike).where(Bike.id == new_id))
    existing_bike = result.scalar_one_or_none()
    if existing_bike:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Bike with this ID already exists",
        )
    
    new_bike = Bike(
        id=new_id,
        bike_name=bike_in.name,
        brand=brand_val,
        model=model_val,
        category=bike_in.category,
        price_per_day=bike_in.price,
        mileage=bike_in.mileage,
        seating_capacity=bike_in.seating,
        thumbnail_image=bike_in.image,
        availability_status="available" if bike_in.available else "unavailable",
        description=bike_in.description,
        features=bike_in.features,
        engine_capacity=bike_in.engine_capacity or "125cc",
        transmission=bike_in.transmission or "automatic",
        fuel_type=bike_in.fuel_type or "petrol",
        security_deposit=bike_in.security_deposit or 0,
        location=bike_in.location or "Goa"
    )
    db.add(new_bike)
    
    # Securely log admin action
    log = AdminActivityLog(
        admin_id=current_admin.id,
        action="CREATE_BIKE",
        entity_type="bike",
        entity_id=str(new_bike.id)
    )
    db.add(log)
    
    await db.commit()
    await db.refresh(new_bike)
    return new_bike

@router.get("/{bike_id}", response_model=BikeResponse)
async def get_bike(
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
        
    result = await db.execute(select(Bike).where(Bike.id == bike_uuid))
    bike = result.scalar_one_or_none()
    if not bike:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bike not found",
        )
    return bike

@router.put("/{bike_id}", response_model=BikeResponse)
async def update_bike(
    bike_id: str,
    bike_in: BikeCreate,
    current_admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    try:
        bike_uuid = uuid.UUID(bike_id)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid UUID format for bike ID",
        )
        
    result = await db.execute(select(Bike).where(Bike.id == bike_uuid))
    bike = result.scalar_one_or_none()
    if not bike:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bike not found",
        )
    
    bike.bike_name = bike_in.name
    bike.brand = bike_in.brand or bike_in.name.split()[0]
    bike.model = bike_in.model or " ".join(bike_in.name.split()[1:])
    bike.category = bike_in.category
    bike.price_per_day = bike_in.price
    bike.mileage = bike_in.mileage
    bike.seating_capacity = bike_in.seating
    bike.thumbnail_image = bike_in.image
    bike.availability_status = "available" if bike_in.available else "unavailable"
    
    if bike_in.description:
        bike.description = bike_in.description
    if bike_in.engine_capacity:
        bike.engine_capacity = bike_in.engine_capacity
    if bike_in.transmission:
        bike.transmission = bike_in.transmission
    if bike_in.fuel_type:
        bike.fuel_type = bike_in.fuel_type
    if bike_in.security_deposit:
        bike.security_deposit = bike_in.security_deposit
        
    # Securely log admin action
    log = AdminActivityLog(
        admin_id=current_admin.id,
        action="UPDATE_BIKE",
        entity_type="bike",
        entity_id=str(bike.id)
    )
    db.add(log)
    
    await db.commit()
    await db.refresh(bike)
    return bike

@router.delete("/{bike_id}", response_model=dict)
async def delete_bike(
    bike_id: str,
    current_admin: User = Depends(get_current_admin),
    db: AsyncSession = Depends(get_db)
):
    try:
        bike_uuid = uuid.UUID(bike_id)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid UUID format for bike ID",
        )
        
    result = await db.execute(select(Bike).where(Bike.id == bike_uuid))
    bike = result.scalar_one_or_none()
    if not bike:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bike not found",
        )
    
    # Securely log admin action before deleting
    log = AdminActivityLog(
        admin_id=current_admin.id,
        action="DELETE_BIKE",
        entity_type="bike",
        entity_id=str(bike.id)
    )
    db.add(log)
    
    await db.delete(bike)
    await db.commit()
    return {"message": f"Bike {bike_id} successfully deleted"}
