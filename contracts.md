# MUSIK App - Frontend & Backend Integration Contracts

## Current Implementation Status

### ✅ Completed Frontend Features
- **Authentication UI**: Login/Signup pages with Google OAuth buttons
- **Main Layout**: Spotify-inspired sidebar + main content + bottom player
- **Music Player**: Full featured player with play/pause, next/prev, shuffle, repeat, volume
- **Home Page**: Recently played, popular songs, playlists with hover effects
- **Search Page**: Real-time search with results display and genre browsing
- **Library Page**: Playlists and songs management with create functionality
- **Song Upload**: Complete multi-step upload modal with file validation, metadata entry, cover art support, and progress tracking
- **Playlist Page**: Detailed playlist view with song list and controls
- **Responsive Design**: Dark theme with Spotify-like aesthetics

### 🎵 Mock Data Currently Used (in mockData.js)
- **Songs**: 6 sample songs with cover art, artist, album, duration
- **Playlists**: 3 playlists including "Liked Songs"
- **User**: Basic user profile information
- **Recently Played**: Sample listening history

## API Contracts Needed

### 1. Authentication Endpoints
```
POST /api/auth/register
Body: { name, email, password }
Response: { user, token }

POST /api/auth/login
Body: { email, password }
Response: { user, token }

POST /api/auth/google
Body: { googleToken }
Response: { user, token }

GET /api/auth/me
Headers: { Authorization: Bearer <token> }
Response: { user }
```

### 2. Songs Management
```
GET /api/songs
Headers: { Authorization: Bearer <token> }
Response: { songs: [] }

POST /api/songs/upload
Headers: { Authorization: Bearer <token> }
Body: FormData with audio file + metadata
Response: { song }

GET /api/songs/stream/:id
Headers: { Authorization: Bearer <token> }
Response: Audio stream

POST /api/songs/:id/like
PUT /api/songs/:id/unlike
Headers: { Authorization: Bearer <token> }
Response: { success }

GET /api/songs/search?q=query
Headers: { Authorization: Bearer <token> }
Response: { songs: [] }
```

### 3. Playlists Management
```
GET /api/playlists
Headers: { Authorization: Bearer <token> }
Response: { playlists: [] }

POST /api/playlists
Headers: { Authorization: Bearer <token> }
Body: { name, description, isPublic }
Response: { playlist }

GET /api/playlists/:id
Headers: { Authorization: Bearer <token> }
Response: { playlist, songs: [] }

POST /api/playlists/:id/songs
Headers: { Authorization: Bearer <token> }
Body: { songId }
Response: { success }

DELETE /api/playlists/:id/songs/:songId
Headers: { Authorization: Bearer <token> }
Response: { success }
```

### 4. User Library
```
GET /api/library/liked-songs
Headers: { Authorization: Bearer <token> }
Response: { songs: [] }

GET /api/library/recent
Headers: { Authorization: Bearer <token> }
Response: { recentlyPlayed: [] }
```

## Frontend Integration Plan

### 1. Replace Mock Data
- Remove mockData.js imports from components
- Create API service layer (src/services/api.js)
- Implement proper error handling and loading states
- Add authentication context for JWT token management

### 2. Key Components to Update
- **MainLayout.jsx**: Replace mock songs/playlists with API calls
- **AuthLayout.jsx**: Connect to real authentication endpoints
- **SearchPage.jsx**: Connect to search API
- **HomePage.jsx**: Fetch real recently played and popular songs
- **LibraryPage.jsx**: Connect playlist creation to backend
- **PlayerBar.jsx**: Handle real audio streaming

### 3. State Management Updates
- Replace local state with server state
- Implement optimistic updates for likes/playlist changes
- Add proper loading and error states
- Cache frequently accessed data

## Backend Implementation Requirements

### 1. Database Schema (MongoDB)
```javascript
// Users Collection
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  avatar: String,
  googleId: String (optional),
  createdAt: Date,
  updatedAt: Date
}

// Songs Collection
{
  _id: ObjectId,
  title: String,
  artist: String,
  album: String,
  duration: Number, // seconds
  cover: String, // URL or file path
  audioUrl: String, // file path or URL
  uploadedBy: ObjectId (ref: Users),
  likedBy: [ObjectId], // array of user IDs
  createdAt: Date,
  updatedAt: Date
}

// Playlists Collection
{
  _id: ObjectId,
  name: String,
  description: String,
  cover: String,
  owner: ObjectId (ref: Users),
  songs: [ObjectId], // refs to Songs
  isPublic: Boolean,
  createdAt: Date,
  updatedAt: Date
}

// RecentlyPlayed Collection
{
  _id: ObjectId,
  user: ObjectId (ref: Users),
  song: ObjectId (ref: Songs),
  playedAt: Date
}
```

### 2. File Storage
- Use local file system or cloud storage for audio files and covers
- Implement proper MIME type validation
- Support chunked uploads for large audio files
- Generate audio metadata (duration, bitrate) on upload

### 3. Authentication
- JWT token-based authentication
- Google OAuth integration
- Password hashing with bcrypt
- Token refresh mechanism

### 4. Audio Streaming
- Implement range request support for audio streaming
- Add proper audio MIME type headers
- Consider audio transcoding for different quality levels

## Testing Requirements

### Backend Testing
- Authentication flow (register, login, Google OAuth)
- File upload and streaming
- CRUD operations for songs and playlists
- Search functionality
- Error handling and validation

### Frontend Integration Testing
- Authentication state management
- Real-time search
- Audio playback with actual files
- Playlist management
- Error boundary testing

## Security Considerations
- File upload validation and size limits
- Audio file type restrictions
- Rate limiting on API endpoints
- Secure file serving with proper headers
- User authorization for playlist access

## Performance Optimizations
- Audio file streaming with range requests
- Image optimization for covers
- API response caching
- Lazy loading for large playlists
- Search debouncing and caching

---

**Next Steps:**
1. Implement backend API endpoints
2. Replace frontend mock data with API integration
3. Test audio upload and streaming functionality
4. Implement Google OAuth backend integration
5. Add proper error handling and loading states