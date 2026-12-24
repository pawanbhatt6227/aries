from pydantic import (
    BaseModel,
    Field,
    EmailStr,
    field_validator,
    model_validator,
    ConfigDict
)
from datetime import datetime
import re  #Python's Regular Expression module.


class UserCreate(BaseModel):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid"
    )

    full_name: str = Field(
        ...,
        min_length=3,
        max_length=100
    )
    email: EmailStr = Field(
        ...,
        max_length=254
    )

    password: str = Field(
        ...,
        min_length=8,
        max_length=128
    )

    password_recheck: str = Field(
        ...,
        min_length=8,
        max_length=128,
        exclude=True
    )

    @field_validator("full_name")
    @classmethod
    def validate_username(cls, value: str) -> str:
        if value.isdigit():
            raise ValueError("Username cannot contain only numbers")
        return value

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:

        if not re.search(r"[A-Z]", value):
            raise ValueError("Password must contain an uppercase letter")

        if not re.search(r"[a-z]", value):
            raise ValueError("Password must contain a lowercase letter")

        if not re.search(r"\d", value):
            raise ValueError("Password must contain a number")

        return value

    @model_validator(mode="after")
    def check_password_match(self):
        if self.password != self.password_recheck:
            raise ValueError("Passwords do not match")

        return self
    

class UserResponse(BaseModel):

    model_config = ConfigDict(
        from_attributes=True
    )

    id: int
    full_name: str
    email: EmailStr
    role: str
    created_at: datetime


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)  # don't enforce signup regex on login
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")


class TokenResponse(BaseModel):
    message: str
    access_token: str
    token_type: str = "bearer"
    user: UserResponse





