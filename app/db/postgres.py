from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.core.config import settings


class Base(DeclarativeBase):
    pass


# Neon commonly provides:
#   postgresql://...
# or:
#   postgres://...
#
# This project uses psycopg 3, so normalize the URL to:
#   postgresql+psycopg://...
database_url = settings.database_url

if database_url.startswith("postgres://"):
    database_url = database_url.replace(
        "postgres://",
        "postgresql+psycopg://",
        1,
    )
elif database_url.startswith("postgresql://"):
    database_url = database_url.replace(
        "postgresql://",
        "postgresql+psycopg://",
        1,
    )

engine = create_engine(
    database_url,
    future=True,
    pool_pre_ping=True,
)

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
    expire_on_commit=False,
)


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()

# Columns added to "users" after the table was first created. create_all()
# never alters an existing table, so existing databases get them here.
USER_PROFILE_COLUMNS = {
    "full_name": "VARCHAR(150)",
    "department": "VARCHAR(255)",
    "state": "VARCHAR(100)",
    "status": "VARCHAR(30) NOT NULL DEFAULT 'ACTIVE'",
    "last_login_at": "TIMESTAMP WITH TIME ZONE",
}


def ensure_user_profile_columns(bind=None):
    """Add missing user profile columns on an existing PostgreSQL database.

    Safe to run on every startup: it only adds columns that do not exist yet.
    Accounts that were deactivated before this change are marked SUSPENDED.
    """
    from sqlalchemy import inspect, text

    bind = bind or engine
    if bind.dialect.name != "postgresql":
        return

    existing = {column["name"] for column in inspect(bind).get_columns("users")}
    missing = {name: ddl for name, ddl in USER_PROFILE_COLUMNS.items() if name not in existing}
    if not missing:
        return

    with bind.begin() as connection:
        for name, ddl in missing.items():
            connection.execute(text(f"ALTER TABLE users ADD COLUMN IF NOT EXISTS {name} {ddl}"))
        if "status" in missing:
            connection.execute(text("UPDATE users SET status = 'SUSPENDED' WHERE is_active = false"))
