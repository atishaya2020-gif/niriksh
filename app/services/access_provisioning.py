"""Give officers access that follows from facts already in the system.

Two rules:
1. An officer belongs to the jurisdiction (state) they chose at signup.
2. The officer who creates a case gets that case's capabilities allowed by
   their role, and the case belongs to the creator's jurisdictions, so other
   officers of the same state get read-only (baseline) access to it.

Without these rules a newly created case is visible to nobody except a
SUPER_ADMIN, which breaks the normal create-case -> upload -> analyse flow.
"""

import re

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.roles import ROLE_CAPABILITY_CEILINGS, normalize_role
from app.db.models import (
    CAPABILITIES,
    Case,
    CaseGrant,
    CaseJurisdiction,
    Jurisdiction,
    User,
    UserJurisdiction,
)


def _jurisdiction_code(name: str) -> str:
    return re.sub(r"[^A-Z0-9]+", "_", name.strip().upper()).strip("_")[:50] or "UNKNOWN"


def get_or_create_jurisdiction(db: Session, name: str) -> Jurisdiction:
    clean = name.strip()
    jurisdiction = db.scalar(select(Jurisdiction).where(Jurisdiction.name == clean))
    if jurisdiction is None:
        jurisdiction = Jurisdiction(name=clean, code=_jurisdiction_code(clean))
        db.add(jurisdiction)
        db.flush()
    return jurisdiction


def ensure_user_jurisdiction(db: Session, user: User) -> None:
    """Link the user to the jurisdiction named by their state, if any."""
    if not user.state or not user.state.strip():
        return
    jurisdiction = get_or_create_jurisdiction(db, user.state)
    linked = db.scalar(
        select(UserJurisdiction).where(
            UserJurisdiction.user_id == user.id,
            UserJurisdiction.jurisdiction_id == jurisdiction.id,
        )
    )
    if linked is None:
        db.add(UserJurisdiction(user_id=user.id, jurisdiction_id=jurisdiction.id))
        db.flush()


def grant_creator_access(db: Session, case: Case, user: User) -> None:
    """Give the case creator their role's capabilities on the new case and
    attach the case to the creator's jurisdictions."""
    role = normalize_role(user.role)
    ceiling = set(CAPABILITIES) if role == "SUPER_ADMIN" else ROLE_CAPABILITY_CEILINGS.get(role, set())

    existing = set(
        db.scalars(
            select(CaseGrant.capability).where(
                CaseGrant.user_id == user.id,
                CaseGrant.case_id == case.id,
                CaseGrant.revoked_at.is_(None),
            )
        ).all()
    )
    for capability in sorted(ceiling - existing):
        db.add(
            CaseGrant(
                user_id=user.id,
                case_id=case.id,
                capability=capability,
                granted_by=user.id,
            )
        )

    ensure_user_jurisdiction(db, user)
    user_jurisdictions = db.scalars(
        select(UserJurisdiction.jurisdiction_id).where(UserJurisdiction.user_id == user.id)
    ).all()
    case_jurisdictions = set(
        db.scalars(select(CaseJurisdiction.jurisdiction_id).where(CaseJurisdiction.case_id == case.id)).all()
    )
    for jurisdiction_id in user_jurisdictions:
        if jurisdiction_id not in case_jurisdictions:
            db.add(CaseJurisdiction(case_id=case.id, jurisdiction_id=jurisdiction_id))

    db.flush()
