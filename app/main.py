from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings

from app.api import (
    auth,
    cases,
    upload,
    graph,
    analytics,
    entities,
    records,
    dashboard,
    risk,
    alerts,
    network,
    search,
    evidence,
    matches,
    admin,
    access,
    processing_jobs,
)

from app.db.models import Base
from app.db.neo4j import neo4j_client
from app.db.postgres import SessionLocal, engine, ensure_user_profile_columns


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create any missing PostgreSQL tables.
    Base.metadata.create_all(bind=engine)

    # Add new user profile columns to databases created before signup existed.
    ensure_user_profile_columns(engine)

    # Create the default admin account if it does not exist.
    db = SessionLocal()

    try:
        auth.seed_admin(db)
    finally:
        db.close()

    yield

    # Close Neo4j connection on shutdown.
    neo4j_client.close()


app = FastAPI(
    title="Niriksh API",
    version="0.1.0",
    lifespan=lifespan,
)


# ---------------------------------------------------------
# CORS
# ---------------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=[
        "GET",
        "POST",
        "PATCH",
        "PUT",
        "DELETE",
        "OPTIONS",
    ],
    allow_headers=[
        "Authorization",
        "Content-Type",
    ],
)


# ---------------------------------------------------------
# API Routers
# ---------------------------------------------------------

app.include_router(
    auth.router,
    prefix="/api",
)

app.include_router(
    cases.router,
    prefix="/api",
)

app.include_router(
    upload.router,
    prefix="/api",
)

app.include_router(
    graph.router,
    prefix="/api",
)

app.include_router(
    analytics.router,
    prefix="/api",
)

app.include_router(
    entities.router,
    prefix="/api",
)

app.include_router(
    records.router,
    prefix="/api",
)

app.include_router(
    dashboard.router,
    prefix="/api",
)

app.include_router(
    risk.router,
    prefix="/api",
)

app.include_router(
    alerts.router,
    prefix="/api",
)

app.include_router(
    network.router,
    prefix="/api",
)

app.include_router(
    search.router,
    prefix="/api",
)

app.include_router(
    evidence.router,
    prefix="/api",
)

app.include_router(
    matches.router,
    prefix="/api",
)

app.include_router(
    admin.router,
    prefix="/api",
)

app.include_router(
    access.router,
    prefix="/api",
)

app.include_router(
    processing_jobs.router,
    prefix="/api",
)


# ---------------------------------------------------------
# Health Check
# ---------------------------------------------------------

@app.get(
    "/health",
    tags=["System"],
)
@app.get(
    "/api/health",
    tags=["System"],
    include_in_schema=False,
)
def health():
    return {
        "status": "ok",
        "service": "niriksh-backend",
    }