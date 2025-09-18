from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime
import uuid

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    password_hash: str
    avatar_url: Optional[str] = None
    avatar_file_handle: Optional[str] = None  # Filestack handle
    google_id: Optional[str] = None
    is_premium: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class UserResponse(BaseModel):
    id: str
    name: str
    email: EmailStr
    avatar_url: Optional[str] = None
    is_premium: bool = False
    created_at: datetime

class UserUpdate(BaseModel):
    name: Optional[str] = None
    avatar_file_handle: Optional[str] = None  # Filestack handle for avatar