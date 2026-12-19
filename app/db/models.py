from datetime import datetime
from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, UniqueConstraint, func, Index, text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.postgres import Base


CAPABILITIES = [
    "case:view",
    "case:create",
    "case:update",
    "case:ingest",
    "evidence:create",
    "evidence:verify",
    "alert:view",
    "alert:manage",
    "match:view",
    "match:review",
    "processing:start",
    "processing:retry",
    "network:view",
    "analytics:view",
    "search:view",
    "cross_case:correlate",
    "admin:manage_users",
    "admin:manage_roles",
    "admin:manage_grants",
    "admin:manage_cases",
]

SAFE_CROSS_STATE_CAPABILITIES = [
    "case:view",
    "network:view",
    "search:view",
]


class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    username: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(50), default="INVESTIGATOR")
    is_active: Mapped[bool] = mapped_column(default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    # Profile details captured at signup. The role is fixed at signup and can
    # only be changed later by an administrator, never by the user themselves.
    full_name: Mapped[str | None] = mapped_column(String(150), nullable=True)
    department: Mapped[str | None] = mapped_column(String(255), nullable=True)
    state: Mapped[str | None] = mapped_column(String(100), nullable=True)
    # ACTIVE | PENDING_VERIFICATION | SUSPENDED | BLOCKED
    status: Mapped[str] = mapped_column(String(30), default="ACTIVE", server_default="ACTIVE")
    last_login_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class Case(Base):
    __tablename__ = "cases"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    case_number: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str | None] = mapped_column(Text(), nullable=True)
    created_by: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    records: Mapped[list["RawRecord"]] = relationship(back_populates="case", cascade="all, delete-orphan")


PROCESSING_STATUSES = [
    "RECEIVED",
    "VALIDATING",
    "PERSISTING_RECORDS",
    "GRAPH_PENDING",
    "GRAPH_SYNCING",
    "MATCHING_PENDING",
    "MATCHING",
    "ALERTING_PENDING",
    "ALERTING",
    "COMPLETED",
    "COMPLETED_WITH_WARNINGS",
    "FAILED",
    "CANCELLED",
]


class ProcessingJob(Base):
    __tablename__ = "processing_jobs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    case_id: Mapped[int] = mapped_column(ForeignKey("cases.id"), index=True)
    uploader_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)
    status: Mapped[str] = mapped_column(String(40), default="RECEIVED", index=True)
    stage: Mapped[str] = mapped_column(String(40), default="RECEIVED", index=True)
    source_filename: Mapped[str | None] = mapped_column(String(255), nullable=True)
    source_sha256: Mapped[str | None] = mapped_column(String(64), nullable=True, index=True)
    source_size_bytes: Mapped[int | None] = mapped_column(Integer, nullable=True)
    record_ids: Mapped[list[str] | None] = mapped_column(JSONB, nullable=True)
    records_received: Mapped[int] = mapped_column(Integer, default=0)
    records_processed: Mapped[int] = mapped_column(Integer, default=0)
    entities_extracted: Mapped[int] = mapped_column(Integer, default=0)
    relationships_detected: Mapped[int] = mapped_column(Integer, default=0)
    matches_found: Mapped[int] = mapped_column(Integer, default=0)
    alerts_generated: Mapped[int] = mapped_column(Integer, default=0)
    attempt_count: Mapped[int] = mapped_column(Integer, default=0)
    error_message: Mapped[str | None] = mapped_column(Text(), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class RawRecord(Base):
    __tablename__ = "raw_records"
    __table_args__ = (UniqueConstraint("case_id", "record_id", name="uq_raw_records_case_id_record_id"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    record_id: Mapped[str] = mapped_column(String(100), index=True)
    case_id: Mapped[int] = mapped_column(ForeignKey("cases.id"), index=True)
    category: Mapped[str] = mapped_column(String(100), index=True)
    incident_datetime: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    payload: Mapped[dict] = mapped_column(JSONB)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    case: Mapped[Case] = relationship(back_populates="records")

class Alert(Base):
    __tablename__ = "alerts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)

    alert_type: Mapped[str] = mapped_column(String(100), index=True)
    entity_id: Mapped[str | None] = mapped_column(String(255), index=True, nullable=True)
    case_id: Mapped[int | None] = mapped_column(
        ForeignKey("cases.id"),
        index=True,
        nullable=True,
    )

    risk_level: Mapped[str] = mapped_column(String(20), default="MEDIUM")
    risk_score: Mapped[int] = mapped_column(Integer, default=0)

    reason: Mapped[str] = mapped_column(Text())
    confidence: Mapped[float] = mapped_column(default=0.0)

    status: Mapped[str] = mapped_column(
        String(30),
        default="NEW",
        index=True,
    )

    assigned_to: Mapped[int | None] = mapped_column(
        ForeignKey("users.id"),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
    )


EVIDENCE_TYPES = [
    "CALL_RECORD",
    "FINANCIAL_TRANSACTION",
    "FIR_DOCUMENT",
    "DIGITAL_FORENSIC",
    "SURVEILLANCE",
    "WITNESS_STATEMENT",
    "DOCUMENT",
    "OTHER",
]

VERIFICATION_STATUSES = [
    "PENDING",
    "VERIFIED",
    "REJECTED",
    "REQUIRES_REVIEW",
]


class Evidence(Base):
    __tablename__ = "evidence"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    case_id: Mapped[int] = mapped_column(ForeignKey("cases.id"), index=True)
    record_id: Mapped[str | None] = mapped_column(String(100), nullable=True, index=True)
    evidence_type: Mapped[str] = mapped_column(String(50))
    source: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text())
    collection_timestamp: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    verification_status: Mapped[str] = mapped_column(String(30), default="PENDING", index=True)
    confidence: Mapped[float] = mapped_column(default=0.0)
    evidence_metadata: Mapped[dict | None] = mapped_column("metadata", JSONB, nullable=True)
    verified_by: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


MATCH_STATUSES = [
    "PENDING_REVIEW",
    "CONFIRMED",
    "REJECTED",
]


class EntityMatch(Base):
    __tablename__ = "entity_matches"
    __table_args__ = (UniqueConstraint("case_id", "source_entity_id", "candidate_entity_id", name="uq_entity_matches_case_source_candidate"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    case_id: Mapped[int] = mapped_column(ForeignKey("cases.id"), index=True)
    source_entity_id: Mapped[str] = mapped_column(String(255), index=True)
    candidate_entity_id: Mapped[str] = mapped_column(String(255), index=True)
    source_entity_type: Mapped[str] = mapped_column(String(50))
    candidate_entity_type: Mapped[str] = mapped_column(String(50))
    match_score: Mapped[float] = mapped_column(default=0.0)
    confidence: Mapped[float] = mapped_column(default=0.0)
    matching_factors: Mapped[dict | None] = mapped_column("factors", JSONB, nullable=True)
    status: Mapped[str] = mapped_column(String(30), default="PENDING_REVIEW", index=True)
    reviewed_by: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class AccessRequest(Base):
    __tablename__ = "access_requests"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True
    )

    username: Mapped[str] = mapped_column(
        String(100),
        index=True
    )

    requested_role: Mapped[str] = mapped_column(
        String(50),
        default="INVESTIGATOR"
    )

    department: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True
    )

    reason: Mapped[str | None] = mapped_column(
        Text(),
        nullable=True
    )

    status: Mapped[str] = mapped_column(
        String(30),
        default="PENDING",
        index=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )


class Jurisdiction(Base):
    __tablename__ = "jurisdictions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    code: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class UserJurisdiction(Base):
    __tablename__ = "user_jurisdictions"
    __table_args__ = (UniqueConstraint("user_id", "jurisdiction_id", name="uq_user_jurisdictions_user_jurisdiction"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    jurisdiction_id: Mapped[int] = mapped_column(ForeignKey("jurisdictions.id", ondelete="CASCADE"), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class CaseJurisdiction(Base):
    __tablename__ = "case_jurisdictions"
    __table_args__ = (UniqueConstraint("case_id", "jurisdiction_id", name="uq_case_jurisdictions_case_jurisdiction"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    case_id: Mapped[int] = mapped_column(ForeignKey("cases.id", ondelete="CASCADE"), index=True)
    jurisdiction_id: Mapped[int] = mapped_column(ForeignKey("jurisdictions.id", ondelete="CASCADE"), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class CaseGrant(Base):
    __tablename__ = "case_grants"
    __table_args__ = (
        Index(
            "uq_active_user_case_capability",
            "user_id",
            "case_id",
            "capability",
            unique=True,
            postgresql_where=text("revoked_at IS NULL"),
            sqlite_where=text("revoked_at IS NULL"),
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    case_id: Mapped[int] = mapped_column(ForeignKey("cases.id", ondelete="CASCADE"), index=True)
    capability: Mapped[str] = mapped_column(String(100), index=True)
    granted_by: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    granted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class CrossStateGrant(Base):
    __tablename__ = "cross_state_grants"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    requesting_user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    target_jurisdiction_id: Mapped[int] = mapped_column(ForeignKey("jurisdictions.id", ondelete="CASCADE"), index=True)
    capability: Mapped[str] = mapped_column(String(100), index=True)
    justification: Mapped[str] = mapped_column(Text())
    status: Mapped[str] = mapped_column(String(50), default="PENDING", index=True)
    requested_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    approved_by_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)
    approved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class AuditEvent(Base):
    __tablename__ = "audit_events"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    actor_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)
    event_type: Mapped[str] = mapped_column(String(100), index=True)
    target_type: Mapped[str | None] = mapped_column(String(100), index=True, nullable=True)
    target_id: Mapped[str | None] = mapped_column(String(255), index=True, nullable=True)
    case_id: Mapped[int | None] = mapped_column(ForeignKey("cases.id"), nullable=True, index=True)
    outcome: Mapped[str] = mapped_column(String(50), index=True)
    metadata_json: Mapped[dict | None] = mapped_column("metadata", JSONB, nullable=True)
    ip_address: Mapped[str | None] = mapped_column(String(45), nullable=True)
    user_agent: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
