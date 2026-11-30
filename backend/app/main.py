from contextlib import asynccontextmanager
import os

from sqlalchemy import text

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routes import bills, complaints, reminders, voice


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    if engine.dialect.name == "sqlite":
        with engine.begin() as connection:
            columns = {
                row[1] for row in connection.execute(text("PRAGMA table_info(complaints)")).all()
            }
            if "status" not in columns:
                connection.execute(
                    text("ALTER TABLE complaints ADD COLUMN status VARCHAR(24) DEFAULT 'recorded'")
                )
    yield


app = FastAPI(
    title="NAMASTE API",
    description="Everyday civic services, reminders and clearly labelled demonstration data.",
    version="1.0.0",
    lifespan=lifespan,
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
)
default_origins = ["http://localhost:3000", "http://127.0.0.1:3000"]
allowed_origins = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "").split(",")
    if origin.strip()
]
allow_origins = list(dict.fromkeys([*default_origins, *allowed_origins]))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Content-Type"],
)

app.include_router(complaints.router)
app.include_router(reminders.router)
app.include_router(bills.router)
app.include_router(voice.router)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "NAMASTE API"}
