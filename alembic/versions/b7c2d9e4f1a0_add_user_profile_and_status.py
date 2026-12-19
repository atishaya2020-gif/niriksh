"""add_user_profile_and_status

Adds the profile fields captured at signup and an explicit account status.
The app also adds these columns on startup (see ensure_user_profile_columns),
so running this migration is optional for local development.

Revision ID: b7c2d9e4f1a0
Revises: aeb31af366bc
Create Date: 2026-12-19 12:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'b7c2d9e4f1a0'
down_revision: Union[str, Sequence[str], None] = 'aeb31af366bc'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS full_name VARCHAR(150)")
    op.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS department VARCHAR(255)")
    op.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS state VARCHAR(100)")
    op.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE'")
    op.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP WITH TIME ZONE")
    op.execute("UPDATE users SET status = 'SUSPENDED' WHERE is_active = false AND status = 'ACTIVE'")


def downgrade() -> None:
    op.drop_column('users', 'last_login_at')
    op.drop_column('users', 'status')
    op.drop_column('users', 'state')
    op.drop_column('users', 'department')
    op.drop_column('users', 'full_name')
