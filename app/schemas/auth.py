from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.core.roles import normalize_role


class LoginRequest(BaseModel):
    username: str
    password: str


class SignupRequest(BaseModel):
    username: str = Field(min_length=3, max_length=100, pattern=r"^[A-Za-z0-9._-]+$")
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=2, max_length=150)
    requested_role: str
    department: str | None = Field(default=None, max_length=255)
    state: str | None = Field(default=None, max_length=100)


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    username: str
    role: str
    full_name: str | None = None
    department: str | None = None
    state: str | None = None
    status: str | None = None
    last_login_at: datetime | None = None
    created_at: datetime | None = None

    @field_validator("role", mode="before")
    @classmethod
    def _normalize_role(cls, value):
        return normalize_role(value)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse | None = None


class SignupResponse(BaseModel):
    user: UserResponse
    message: str
