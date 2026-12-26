import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.core.config import settings
from app.db.base import Base
from app.db.session import engine
from app.models import models
from app.services.validation_service import ValidationService

# Routers
from app.api.v1.auth import router as auth_router
from app.api.v1.startups import router as startups_router
from app.api.v1.validations import router as validations_router
from app.api.v1.reports import router as reports_router
from app.api.v1.financial import router as financial_router
from app.api.v1.simulations import router as simulations_router
from app.api.v1.debates import router as debates_router
from app.api.v1.decks import router as decks_router
from app.api.v1.dashboard import router as dashboard_router
from app.api.v1.health import router as health_router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("ventrix_ai")
@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield

# Ensure storage directories on module load
settings.DATA_DIR.mkdir(parents=True, exist_ok=True)
settings.EXPORTS_DIR.mkdir(parents=True, exist_ok=True)


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Ventrix AI — Autonomous AI Startup Validation Platform API",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global error handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled server error on {request.method} {request.url.path}: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred. Please consult the mission logs."},
    )

# Include API v1 routers
app.include_router(health_router, prefix=settings.API_V1_STR)
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(dashboard_router, prefix=settings.API_V1_STR)
app.include_router(startups_router, prefix=settings.API_V1_STR)
app.include_router(validations_router, prefix=settings.API_V1_STR)
app.include_router(reports_router, prefix=settings.API_V1_STR)
app.include_router(financial_router, prefix=settings.API_V1_STR)
app.include_router(simulations_router, prefix=settings.API_V1_STR)
app.include_router(debates_router, prefix=settings.API_V1_STR)
app.include_router(decks_router, prefix=settings.API_V1_STR)


# Warn loudly if production starts with placeholder secret key
if not settings.is_dev_environment and settings.SECRET_KEY == "dev-local-only-set-SECRET_KEY-in-env":
    logger.critical("SECURITY WARNING: SECRET_KEY is not set in production! Configure a strong SECRET_KEY in your host environment.")


@app.get("/")
def root():
    return {
        "service": settings.PROJECT_NAME,
        "tagline": settings.TAGLINE,
        "version": settings.VERSION,
        "database": engine.dialect.name,
        "docs": "/docs",
    }
