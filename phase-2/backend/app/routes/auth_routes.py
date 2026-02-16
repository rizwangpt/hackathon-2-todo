"""Authentication routes: signup, signin, signout, forgot/reset password."""

import jwt
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlmodel import Session, select

from app.auth import (
    create_reset_token,
    create_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.database import get_session
from app.deps import get_current_user
from app.models import User


router = APIRouter(prefix="/auth", tags=["auth"])


class SignupRequest(BaseModel):
    name: str
    email: str
    password: str


class SigninRequest(BaseModel):
    email: str
    password: str


class AuthResponse(BaseModel):
    id: int
    name: str
    email: str
    token: str


class ForgotPasswordRequest(BaseModel):
    email: str


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str


@router.post("/signup", response_model=AuthResponse, status_code=201)
def signup(body: SignupRequest, session: Session = Depends(get_session)):
    if not body.email.strip():
        raise HTTPException(status_code=400, detail="Email is required")
    if len(body.password) < 8:
        raise HTTPException(
            status_code=400, detail="Password must be at least 8 characters"
        )

    existing = session.exec(
        select(User).where(User.email == body.email)
    ).first()
    if existing:
        raise HTTPException(
            status_code=409, detail="An account with this email already exists"
        )

    user = User(
        name=body.name,
        email=body.email,
        hashed_password=hash_password(body.password),
    )
    session.add(user)
    session.commit()
    session.refresh(user)

    token = create_token(user.id, user.email)
    return AuthResponse(id=user.id, name=user.name, email=user.email, token=token)


@router.post("/signin", response_model=AuthResponse)
def signin(body: SigninRequest, session: Session = Depends(get_session)):
    user = session.exec(
        select(User).where(User.email == body.email)
    ).first()
    if not user or not verify_password(body.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_token(user.id, user.email)
    return AuthResponse(id=user.id, name=user.name, email=user.email, token=token)


@router.post("/signout")
def signout(current_user: User = Depends(get_current_user)):
    return {"message": "Signed out successfully"}


@router.post("/forgot-password")
def forgot_password(body: ForgotPasswordRequest, session: Session = Depends(get_session)):
    """Mock forgot password — logs reset link to server console."""
    user = session.exec(
        select(User).where(User.email == body.email)
    ).first()

    if user:
        reset_token = create_reset_token(user.id)
        reset_link = f"http://localhost:3000/reset-password?token={reset_token}"
        print("\n" + "=" * 60)
        print("PASSWORD RESET LINK (mock email)")
        print(f"To: {user.email}")
        print(f"Link: {reset_link}")
        print("=" * 60 + "\n")

    # Always return same message to prevent email enumeration
    return {
        "message": "If an account with that email exists, a password reset link has been sent."
    }


@router.post("/reset-password")
def reset_password(body: ResetPasswordRequest, session: Session = Depends(get_session)):
    """Reset password using a valid reset token."""
    if len(body.new_password) < 8:
        raise HTTPException(
            status_code=400, detail="Password must be at least 8 characters"
        )

    try:
        payload = decode_token(body.token)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=400, detail="Reset token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=400, detail="Invalid reset token")

    if payload.get("purpose") != "password_reset":
        raise HTTPException(status_code=400, detail="Invalid reset token")

    user = session.get(User, payload["user_id"])
    if not user:
        raise HTTPException(status_code=400, detail="Invalid reset token")

    user.hashed_password = hash_password(body.new_password)
    session.add(user)
    session.commit()

    return {"message": "Password reset successfully."}
