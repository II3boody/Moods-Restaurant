import hashlib
import hmac
import secrets
from datetime import timedelta
from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select

from app.core.config import settings
from app.core.deps import DB, CurrentUser
from app.core.security import (create_access_token, create_refresh_token, decode_token,
                               generate_reset_token, hash_password, hash_reset_token,
                               verify_password)
from app.models import PasswordResetToken, Role, User, utcnow
from app.schemas import (ChangePasswordIn, ForgotPasswordIn, Message, OtpSentOut, RefreshIn,
                         RegisterIn, ResetPasswordIn, Token, UserOut, UserUpdate)
from app.services.email import send_email

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/register", response_model=UserOut, status_code=201, summary="Create a customer account")
def register(data: RegisterIn, db: DB):
    email = data.email.lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status.HTTP_409_CONFLICT, "Email already registered")
    user = User(full_name=data.full_name, email=email, phone=data.phone,
                password_hash=hash_password(data.password), role=Role.customer)
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post("/login", response_model=Token, summary="Login (username = email)")
def login(form: Annotated[OAuth2PasswordRequestForm, Depends()], db: DB):
    user = db.scalar(select(User).where(User.email == form.username.lower()))
    if not user or not verify_password(form.password, user.password_hash):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect email or password")
    if not user.is_active:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Account is disabled")
    return Token(access_token=create_access_token(user.id), refresh_token=create_refresh_token(user.id))


@router.post("/refresh", response_model=Token, summary="Get a new access token using a refresh token")
def refresh(data: RefreshIn, db: DB):
    user_id = decode_token(data.refresh_token, "refresh")
    user = db.get(User, user_id) if user_id else None
    if not user or not user.is_active:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid refresh token")
    return Token(access_token=create_access_token(user.id), refresh_token=create_refresh_token(user.id))


@router.post("/forgot-password", response_model=Message, summary="Send a password reset link")
def forgot_password(data: ForgotPasswordIn, db: DB, bg: BackgroundTasks):
    generic = Message(message="If this email exists, a reset link has been sent")
    user = db.scalar(select(User).where(User.email == data.email.lower()))
    if not user or not user.is_active:
        return generic  # منكشفش إذا كان الإيميل موجود ولا لأ
    raw, hashed = generate_reset_token()
    db.add(PasswordResetToken(
        user_id=user.id, token_hash=hashed,
        expires_at=utcnow() + timedelta(minutes=settings.RESET_TOKEN_EXPIRE_MINUTES)))
    db.commit()
    link = f"{settings.FRONTEND_URL}/reset-password?token={raw}"
    bg.add_task(send_email, user.email, "MOODS - Reset your password",
                f"Hi {user.full_name},\n\nReset your password using this link "
                f"(valid for {settings.RESET_TOKEN_EXPIRE_MINUTES} minutes):\n{link}\n")
    return generic


@router.post("/reset-password", response_model=Message, summary="Set a new password using the emailed token")
def reset_password(data: ResetPasswordIn, db: DB):
    rec = db.scalar(select(PasswordResetToken).where(
        PasswordResetToken.token_hash == hash_reset_token(data.token)))
    if not rec or rec.used or rec.expires_at < utcnow():
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Invalid or expired reset token")
    user = db.get(User, rec.user_id)
    user.password_hash = hash_password(data.new_password)
    rec.used = True
    db.commit()
    return Message(message="Password has been reset successfully")


OTP_TTL_MINUTES = 10
OTP_RESEND_SECONDS = 60
OTP_MAX_ATTEMPTS = 5


def _otp_hash(user_id: int, code: str) -> str:
    return hashlib.sha256(
        f"{user_id}:{code}:{settings.SECRET_KEY}".encode()
    ).hexdigest()


def _mask_email(email: str) -> str:
    name, _, domain = email.partition("@")
    shown = name[:2] if len(name) > 2 else name[:1]
    return f"{shown}***@{domain}"


@router.post("/change-password/request-otp", response_model=OtpSentOut,
             summary="Email a 6-digit code to change my password")
def request_password_otp(user: CurrentUser, db: DB, bg: BackgroundTasks):
    now = utcnow()
    if user.password_otp_sent_at:
        waited = (now - user.password_otp_sent_at).total_seconds()
        if waited < OTP_RESEND_SECONDS:
            raise HTTPException(
                status.HTTP_429_TOO_MANY_REQUESTS,
                f"Wait {int(OTP_RESEND_SECONDS - waited)} seconds before asking for a new code",
            )
    code = f"{secrets.randbelow(1_000_000):06d}"
    user.password_otp_hash = _otp_hash(user.id, code)
    user.password_otp_expires_at = now + timedelta(minutes=OTP_TTL_MINUTES)
    user.password_otp_sent_at = now
    user.password_otp_attempts = 0
    db.commit()
    bg.add_task(
        send_email,
        user.email,
        "MOODS - Your password change code",
        f"Hi {user.full_name},\n\n"
        f"Your MOODS password change code is: {code}\n"
        f"It is valid for {OTP_TTL_MINUTES} minutes.\n\n"
        "If you did not ask to change your password, ignore this email "
        "and your password stays as it is.\n",
    )
    return OtpSentOut(
        message="A 6-digit code was sent to your account email",
        email_hint=_mask_email(user.email),
        expires_in_seconds=OTP_TTL_MINUTES * 60,
    )


@router.post("/change-password", response_model=Message,
             summary="Change my password using the emailed OTP code")
def change_password(data: ChangePasswordIn, user: CurrentUser, db: DB):
    if (
        not user.password_otp_hash
        or not user.password_otp_expires_at
        or user.password_otp_expires_at < utcnow()
    ):
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            "The code has expired. Ask for a new one.",
        )
    if user.password_otp_attempts >= OTP_MAX_ATTEMPTS:
        raise HTTPException(
            status.HTTP_429_TOO_MANY_REQUESTS,
            "Too many wrong attempts. Ask for a new code.",
        )
    if not hmac.compare_digest(
        user.password_otp_hash, _otp_hash(user.id, data.otp)
    ):
        user.password_otp_attempts += 1
        db.commit()
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Incorrect code")
    user.password_hash = hash_password(data.new_password)
    user.password_otp_hash = None
    user.password_otp_expires_at = None
    user.password_otp_attempts = 0
    db.commit()
    return Message(message="Password changed successfully")


@router.get("/me", response_model=UserOut, summary="Current user profile")
def me(user: CurrentUser):
    return user


@router.patch("/me", response_model=UserOut, summary="Update my profile")
def update_me(data: UserUpdate, user: CurrentUser, db: DB):
    values = data.model_dump(exclude_unset=True)
    if values.get("email"):
        email = values["email"].lower()
        taken = db.scalar(select(User).where(User.email == email, User.id != user.id))
        if taken:
            raise HTTPException(status.HTTP_409_CONFLICT, "Email already registered")
        values["email"] = email
    for k, v in values.items():
        setattr(user, k, v)
    db.commit()
    db.refresh(user)
    return user
