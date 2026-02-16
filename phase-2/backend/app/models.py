"""SQLModel table definitions for User and Task."""

from datetime import date, datetime
from enum import Enum

from sqlmodel import Field, SQLModel


class Priority(str, Enum):
    high = "high"
    medium = "medium"
    low = "low"


class User(SQLModel, table=True):
    __tablename__ = "users"

    id: int | None = Field(default=None, primary_key=True)
    name: str
    email: str = Field(unique=True, index=True)
    hashed_password: str
    created_at: datetime = Field(default_factory=datetime.utcnow)


class Task(SQLModel, table=True):
    __tablename__ = "tasks"

    id: int | None = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="users.id")
    title: str
    is_completed: bool = Field(default=False)
    priority: str = Field(default="medium")
    due_date: date | None = Field(default=None)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
