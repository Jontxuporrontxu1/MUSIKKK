from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
import uuid

class SongCreate(BaseModel):
    title: str
    artist: str
    album: Optional[str] = None
    genre: Optional[str] = None
    duration: Optional[int] = None  # in seconds
    
class SongUpload(BaseModel):
    title: str
    artist: str
    album: Optional[str] = None
    genre: Optional[str] = None
    audio_file_handle: str  # Filestack handle
    cover_file_handle: Optional[str] = None  # Filestack handle for cover art
    duration: Optional[int] = None

class Song(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    artist: str
    album: Optional[str] = None
    genre: Optional[str] = None
    duration: Optional[int] = None  # in seconds
    audio_url: str  # Filestack URL
    cover_url: Optional[str] = None  # Filestack URL for cover art
    audio_file_handle: str  # Filestack handle for deletion
    cover_file_handle: Optional[str] = None  # Filestack handle for deletion
    uploaded_by: str  # User ID
    liked_by: List[str] = Field(default_factory=list)  # List of user IDs
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class SongResponse(BaseModel):
    id: str
    title: str
    artist: str
    album: Optional[str] = None
    genre: Optional[str] = None
    duration: Optional[int] = None
    audio_url: str
    cover_url: Optional[str] = None
    liked: bool = False  # Will be set based on current user
    created_at: datetime