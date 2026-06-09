from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import os

from app.config.settings import settings
from app.database.base import Base
from app.database.engine import engine

# Import routers
from app.users.routes import router as auth_router
from app.bikes.routes import router as bikes_router
from app.bookings.routes import router as bookings_router
from app.documents.routes import router as documents_router
from app.payments.routes import router as payments_router
from app.admin.routes import router as admin_router
from app.reviews.routes import router as reviews_router
from app.contact.routes import router as contact_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Auto-create tables on startup (useful safety net)
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
    except Exception as e:
        print(f"Skipping table creation (likely read-only database): {str(e)}")
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    lifespan=lifespan
)

# Set up CORS middleware dynamically from environment or settings
cors_origins = settings.BACKEND_CORS_ORIGINS
env_origins = os.getenv("BACKEND_CORS_ORIGINS")
if env_origins:
    cors_origins = [o.strip() for o in env_origins.split(",") if o.strip()]

# Safely prevent wildcard conflicts when credentials=True is required for secure HTTP-only cookies
if "*" in cors_origins:
    cors_origins = ["http://localhost:3000"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_origin_regex="https://.*\\.vercel\\.app", # Dynamically allow all Vercel deployment subdomains and preview URLs
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Include API Routers with prefix
api_prefix = settings.API_V1_STR # "/api"
app.include_router(auth_router, prefix=api_prefix)
app.include_router(bikes_router, prefix=api_prefix)
app.include_router(bookings_router, prefix=api_prefix)
app.include_router(documents_router, prefix=api_prefix)
app.include_router(payments_router, prefix=api_prefix)
app.include_router(admin_router, prefix=api_prefix)
app.include_router(reviews_router, prefix=api_prefix)
app.include_router(contact_router, prefix=api_prefix)

# Mount uploads directory for static files access safely
try:
    uploads_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
    os.makedirs(uploads_dir, exist_ok=True)
    app.mount("/uploads", StaticFiles(directory=uploads_dir), name="uploads")
except Exception as e:
    print(f"Skipping uploads directory creation/mounting: {str(e)}")


@app.get("/api/db-test")
async def db_test():
    import sys
    try:
        from sqlalchemy import text
        from app.database.engine import async_session_factory
        
        async with async_session_factory() as session:
            result = await session.execute(text("SELECT 1"))
            val = result.scalar()
            
        return {
            "status": "connected",
            "val": val,
            "database_url": settings.DATABASE_URL,
            "sys_path": sys.path,
            "cwd": os.getcwd()
        }
    except Exception as e:
        import traceback
        return {
            "status": "error",
            "error": str(e),
            "traceback": traceback.format_exc(),
            "database_url": settings.DATABASE_URL,
            "cwd": os.getcwd()
        }

@app.get("/")
def read_root():
    return {"message": "Welcome to San & Sand Goa Bike Rentals API"}

