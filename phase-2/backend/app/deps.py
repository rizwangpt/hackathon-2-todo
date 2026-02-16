"""FastAPI dependencies for authentication and database sessions."""

import jwt
from fastapi import Depends, Header, HTTPException
from sqlmodel import Session

from app.auth import decode_token
from app.database import get_session
from app.models import User


def get_current_user(
    authorization: str = Header(...),
    session: Session = Depends(get_session),
) -> User:
    """Extract and validate the current user from the Authorization header."""
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")

    token = authorization.removeprefix("Bearer ")

    try:
        payload = decode_token(token)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

    user_id = payload.get("user_id")
    user = session.get(User, user_id)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")

    return user
