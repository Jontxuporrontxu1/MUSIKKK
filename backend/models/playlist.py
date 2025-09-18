from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
import uuid

class PlaylistCreate(BaseModel):
    name: str
    description: Optional[str] = None
    is_public: bool = False

class PlaylistUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    is_public: Optional[bool] = None
    cover_file_handle: Optional[str] = None  # Filestack handle for cover art

class Playlist(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: Optional[str] = None
    cover_url: Optional[str] = None  # Filestack URL for cover art
    cover_file_handle: Optional[str] = None  # Filestack handle for deletion
    owner: str  # User ID
    songs: List[str] = Field(default_factory=list)  # List of song IDs
    is_public: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class PlaylistResponse(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    cover_url: Optional[str] = None
    owner: str
    songs_count: int
    is_public: bool
    created_at: datetime

class PlaylistWithSongs(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    cover_url: Optional[str] = None
    owner: str
    songs: List[dict]  # Will contain song objects
    is_public: bool
    created_at: datetime