from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)

from sqlalchemy.orm import Session

from app.api.auth import account_status
from app.core.security import (
    get_current_user,
)

from app.core.roles import ADMIN_ROLES, VALID_ROLES, normalize_role

from app.db.models import User

from app.db.postgres import (
    get_db,
)


router = APIRouter(
    prefix="/admin",
    tags=["Administration"],
)


USER_STATUSES = {"ACTIVE", "PENDING_VERIFICATION", "SUSPENDED", "BLOCKED"}


def require_admin(user: User):
    if normalize_role(user.role) not in ADMIN_ROLES:
        raise HTTPException(
            status_code=403,
            detail="Administrator access required.",
        )


def serialize_user(item: User) -> dict:
    return {
        "id": item.id,
        "username": item.username,
        "full_name": item.full_name,
        "role": normalize_role(item.role),
        "department": item.department,
        "state": item.state,
        "status": account_status(item),
        "is_active": item.is_active,
        "created_at": item.created_at,
        "last_login_at": item.last_login_at,
    }


def get_target_user(db: Session, user_id: int) -> User:
    target = db.query(User).filter(User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="User not found.")
    return target


@router.get("/users")
def list_users(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_admin(user)

    users = db.query(User).order_by(User.id.asc()).all()

    return {
        "success": True,
        "data": {"users": [serialize_user(item) for item in users]},
        "message": "Users retrieved successfully.",
    }


@router.patch("/users/{user_id}/status")
def update_user_status(
    user_id: int,
    payload: dict,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    require_admin(user)
    target = get_target_user(db, user_id)

    if target.id == user.id:
        raise HTTPException(
            status_code=400,
            detail="You cannot change the status of your own account.",
        )

    new_status = str(payload.get("status", "")).upper()
    if new_status not in USER_STATUSES:
        raise HTTPException(status_code=400, detail="Invalid user status.")

    target.status = new_status
    target.is_active = new_status == "ACTIVE"

    db.commit()
    db.refresh(target)

    return {
        "success": True,
        "data": serialize_user(target),
        "message": "User status updated.",
    }


@router.patch("/users/{user_id}/role")
def update_user_role(
    user_id: int,
    payload: dict,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Administrators may correct another officer's role. Nobody can change
    their own role, so a signed-in user's role always stays what it was."""
    require_admin(user)
    target = get_target_user(db, user_id)

    if target.id == user.id:
        raise HTTPException(
            status_code=400,
            detail="You cannot change your own role.",
        )

    role = normalize_role(payload.get("role", ""))
    if role not in VALID_ROLES:
        raise HTTPException(status_code=400, detail="Invalid role.")

    if role == "SUPER_ADMIN" and normalize_role(user.role) != "SUPER_ADMIN":
        raise HTTPException(
            status_code=403,
            detail="Only a super administrator can grant this role.",
        )

    target.role = role

    db.commit()
    db.refresh(target)

    return {
        "success": True,
        "data": serialize_user(target),
        "message": "User role updated.",
    }
