from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.roles import SELF_SIGNUP_ROLES, normalize_role
from app.core.security import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from app.db.models import User
from app.db.postgres import get_db
from app.services.access_provisioning import ensure_user_jurisdiction
from app.schemas.auth import (
    LoginRequest,
    SignupRequest,
    SignupResponse,
    TokenResponse,
    UserResponse,
)


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)


ACCOUNT_STATUS_MESSAGES = {
    "PENDING_VERIFICATION": "Your account is waiting for administrator verification.",
    "SUSPENDED": "Your account has been suspended. Contact an administrator.",
    "BLOCKED": "Your account has been blocked. Contact an administrator.",
}


def account_status(user: User) -> str:
    """Return the effective account status, also for rows created before
    the status column existed (where only is_active was set)."""
    value = (user.status or "").upper()
    if value in ACCOUNT_STATUS_MESSAGES or value == "ACTIVE":
        if value == "ACTIVE" and not user.is_active:
            return "SUSPENDED"
        return value
    return "ACTIVE" if user.is_active else "SUSPENDED"


@router.post(
    "/login",
    response_model=TokenResponse,
)
def login(
    payload: LoginRequest,
    db: Session = Depends(get_db),
):
    user = (
        db.query(User)
        .filter(User.username == payload.username.strip())
        .first()
    )

    if not user or not verify_password(
        payload.password,
        user.password_hash,
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid username or password",
        )

    current_status = account_status(user)
    if current_status != "ACTIVE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=ACCOUNT_STATUS_MESSAGES[current_status],
        )

    user.last_login_at = datetime.now(timezone.utc)
    db.commit()

    return TokenResponse(
        access_token=create_access_token(user),
        user=UserResponse.model_validate(user),
    )


@router.post(
    "/signup",
    response_model=SignupResponse,
    status_code=status.HTTP_201_CREATED,
)
def signup(
    payload: SignupRequest,
    db: Session = Depends(get_db),
):
    """Register a new officer account.

    The role is chosen here, once. Administrator roles cannot be requested.
    The account stays inactive until an administrator approves it, so a
    person cannot give themselves access just by signing up.
    """
    role = normalize_role(payload.requested_role)
    if role not in SELF_SIGNUP_ROLES:
        raise HTTPException(
            status_code=400,
            detail="This role cannot be requested at signup.",
        )

    username = payload.username.strip()
    if db.query(User).filter(User.username == username).first():
        raise HTTPException(
            status_code=409,
            detail="This username is already registered.",
        )

    user = User(
        username=username,
        password_hash=hash_password(payload.password),
        role=role,
        full_name=payload.full_name.strip(),
        department=(payload.department or "").strip() or None,
        state=(payload.state or "").strip() or None,
        status="PENDING_VERIFICATION",
        is_active=False,
    )
    db.add(user)
    db.flush()
    # The state chosen at signup becomes the officer's jurisdiction.
    ensure_user_jurisdiction(db, user)
    db.commit()
    db.refresh(user)

    return SignupResponse(
        user=UserResponse.model_validate(user),
        message="Account created. An administrator must verify it before you can sign in.",
    )


@router.get(
    "/me",
    response_model=UserResponse,
)
def me(
    user: User = Depends(get_current_user),
):
    return user


def seed_admin(db: Session):
    """
    Create the configured admin account if it does not already exist.

    Local development defaults:
        username: admin
        password: admin123

    Production values should be supplied through:
        ADMIN_USERNAME
        ADMIN_PASSWORD
    """

    existing_admin = (
        db.query(User)
        .filter(User.username == settings.admin_username)
        .first()
    )

    if existing_admin:
        # Safely normalize existing seeded admin role to canonical uppercase form
        canonical_role = normalize_role(existing_admin.role)
        if canonical_role != existing_admin.role:
            existing_admin.role = canonical_role
            db.commit()
        return

    db.add(
        User(
            username=settings.admin_username,
            password_hash=hash_password(
                settings.admin_password
            ),
            role="ADMIN",
            full_name="System Administrator",
            department="Central System Administration",
            status="ACTIVE",
            is_active=True,
        )
    )

    db.commit()
