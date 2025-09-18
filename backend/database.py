from motor.motor_asyncio import AsyncIOMotorClient
import os

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'musik_app')]

async def get_database():
    return db

# Create indexes for better performance
async def create_indexes():
    """Create database indexes for better query performance"""
    
    # Songs collection indexes
    await db.songs.create_index("id", unique=True)
    await db.songs.create_index("uploaded_by")
    await db.songs.create_index("liked_by")
    await db.songs.create_index([("title", "text"), ("artist", "text"), ("album", "text")])
    
    # Playlists collection indexes
    await db.playlists.create_index("id", unique=True)
    await db.playlists.create_index("owner")
    await db.playlists.create_index("is_public")
    
    # Users collection indexes (for future use)
    await db.users.create_index("id", unique=True)
    await db.users.create_index("email", unique=True)
    
    print("Database indexes created successfully")