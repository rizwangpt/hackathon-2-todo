"""FastAPI application entry point."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import SQLModel, text

from app.database import engine
from app.models import Task, User  # noqa: F401 — ensure tables are registered
from app.routes.auth_routes import router as auth_router
from app.routes.task_routes import router as task_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables first (if they don't exist)
    SQLModel.metadata.create_all(engine)

    # Run idempotent migrations for existing tables
    try:
        with engine.connect() as conn:
            conn.execute(
                text(
                    "ALTER TABLE tasks ADD COLUMN IF NOT EXISTS priority VARCHAR DEFAULT 'medium'"
                )
            )
            conn.execute(
                text("ALTER TABLE tasks ADD COLUMN IF NOT EXISTS due_date DATE")
            )
            conn.commit()
    except Exception:
        pass  # Columns already exist or table was just created with them
    yield


app = FastAPI(title="Todo Backend", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth_router, prefix="/api/v1")
app.include_router(task_router, prefix="/api/v1")


@app.get("/")
def health_check():
    return {"status": "ok"}
