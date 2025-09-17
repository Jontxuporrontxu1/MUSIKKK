// Mock data for MUSIK app development

export const mockSongs = [
  {
    id: '1',
    title: 'Bohemian Rhapsody',
    artist: 'Queen',
    album: 'A Night at the Opera',
    duration: '5:55',
    durationSeconds: 355,
    cover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    liked: true,
    uploadedAt: '2024-01-15',
  },
  {
    id: '2',
    title: 'Imagine',
    artist: 'John Lennon',
    album: 'Imagine',
    duration: '3:07',
    durationSeconds: 187,
    cover: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=300&h=300&fit=crop',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    liked: false,
    uploadedAt: '2024-01-14',
  },
  {
    id: '3',
    title: 'Hotel California',
    artist: 'Eagles',
    album: 'Hotel California',
    duration: '6:30',
    durationSeconds: 390,
    cover: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=300&fit=crop',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    liked: true,
    uploadedAt: '2024-01-13',
  },
  {
    id: '4',
    title: 'Stairway to Heaven',
    artist: 'Led Zeppelin',
    album: 'Led Zeppelin IV',
    duration: '8:02',
    durationSeconds: 482,
    cover: 'https://images.unsplash.com/photo-1496293455970-f8581aae0e3b?w=300&h=300&fit=crop',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    liked: false,
    uploadedAt: '2024-01-12',
  },
  {
    id: '5',
    title: 'Sweet Child O Mine',
    artist: 'Guns N Roses',
    album: 'Appetite for Destruction',
    duration: '5:03',
    durationSeconds: 303,
    cover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    liked: true,
    uploadedAt: '2024-01-11',
  },
  {
    id: '6',
    title: 'Purple Rain',
    artist: 'Prince',
    album: 'Purple Rain',
    duration: '8:41',
    durationSeconds: 521,
    cover: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=300&h=300&fit=crop',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    liked: false,
    uploadedAt: '2024-01-10',
  }
];

export const mockPlaylists = [
  {
    id: 'playlist-1',
    name: 'Rock Classics',
    description: 'The greatest rock songs of all time',
    cover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop',
    songs: ['1', '3', '4', '5'],
    createdAt: '2024-01-01',
    isPublic: true,
  },
  {
    id: 'playlist-2',
    name: 'Chill Vibes',
    description: 'Perfect for relaxing',
    cover: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=300&h=300&fit=crop',
    songs: ['2', '6'],
    createdAt: '2024-01-05',
    isPublic: false,
  },
  {
    id: 'liked-songs',
    name: 'Liked Songs',
    description: 'Your favorite tracks',
    cover: null,
    songs: ['1', '3', '5'],
    createdAt: '2024-01-01',
    isPublic: false,
    isLikedSongs: true,
  }
];

export const mockUser = {
  id: 'user-1',
  name: 'Music Lover',
  email: 'user@example.com',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
  premium: false,
  createdAt: '2024-01-01',
};

export const mockRecentlyPlayed = [
  {
    id: 'recent-1',
    type: 'song',
    song: mockSongs[0],
    playedAt: '2024-01-15T10:30:00Z'
  },
  {
    id: 'recent-2', 
    type: 'playlist',
    playlist: mockPlaylists[0],
    playedAt: '2024-01-15T09:15:00Z'
  },
  {
    id: 'recent-3',
    type: 'song', 
    song: mockSongs[2],
    playedAt: '2024-01-14T20:45:00Z'
  }
];

// Helper functions
export const getSongById = (id) => mockSongs.find(song => song.id === id);
export const getPlaylistById = (id) => mockPlaylists.find(playlist => playlist.id === id);
export const getLikedSongs = () => mockSongs.filter(song => song.liked);
export const searchSongs = (query) => {
  const lowerQuery = query.toLowerCase();
  return mockSongs.filter(song => 
    song.title.toLowerCase().includes(lowerQuery) ||
    song.artist.toLowerCase().includes(lowerQuery) ||
    song.album.toLowerCase().includes(lowerQuery)
  );
};