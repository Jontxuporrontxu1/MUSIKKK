import React from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Play, Pause, Heart, MoreHorizontal, Clock, Shuffle } from 'lucide-react';
import { getPlaylistById, getSongById, getLikedSongs } from '../../mockData';

const PlaylistPage = ({ 
  songs, 
  playlists, 
  onPlaySong, 
  onToggleLike, 
  onRemoveFromPlaylist 
}) => {
  const { id } = useParams();
  
  let playlist;
  let playlistSongs;

  if (id === 'liked-songs') {
    playlist = {
      id: 'liked-songs',
      name: 'Liked Songs',
      description: 'Your favorite tracks',
      cover: null,
      isLikedSongs: true,
      songs: getLikedSongs().map(song => song.id)
    };
    playlistSongs = getLikedSongs();
  } else {
    playlist = playlists.find(p => p.id === id);
    playlistSongs = playlist ? playlist.songs
      .map(songId => songs.find(song => song.id === songId))
      .filter(Boolean) : [];
  }

  if (!playlist) {
    return (
      <div className="p-6 flex items-center justify-center h-full">
        <p className="text-gray-400 text-lg">Playlist not found</p>
      </div>
    );
  }

  const handlePlaySong = (song, index) => {
    onPlaySong(song, playlistSongs, index);
  };

  const handlePlayAll = () => {
    if (playlistSongs.length > 0) {
      onPlaySong(playlistSongs[0], playlistSongs, 0);
    }
  };

  const handleShufflePlay = () => {
    if (playlistSongs.length > 0) {
      const shuffled = [...playlistSongs];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      onPlaySong(shuffled[0], shuffled, 0);
    }
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const totalDuration = playlistSongs.reduce((total, song) => total + (song.durationSeconds || 0), 0);
  const totalDurationFormatted = formatTime(totalDuration);

  return (
    <div className="min-h-full">
      {/* Playlist Header */}
      <div className="bg-gradient-to-b from-gray-800 to-gray-900 p-6">
        <div className="flex items-end space-x-6">
          <div className="w-48 h-48 bg-gray-700 rounded-lg shadow-2xl overflow-hidden flex-shrink-0">
            {playlist.cover ? (
              <img 
                src={playlist.cover} 
                alt={playlist.name}
                className="w-full h-full object-cover"
              />
            ) : playlist.isLikedSongs ? (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-600 to-blue-600">
                <Heart className="h-20 w-20 text-white fill-current" />
              </div>
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-600 to-gray-800">
                <span className="text-gray-300 text-6xl font-bold">
                  {playlist.name.charAt(0)}
                </span>
              </div>
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white/70 mb-2">
              {playlist.isPublic ? 'Public Playlist' : 'Playlist'}
            </p>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 truncate">
              {playlist.name}
            </h1>
            {playlist.description && (
              <p className="text-gray-300 text-lg mb-4">{playlist.description}</p>
            )}
            <div className="flex items-center text-sm text-gray-300">
              <span className="font-semibold">MUSIK</span>
              <span className="mx-1">•</span>
              <span>{playlistSongs.length} songs</span>
              <span className="mx-1">•</span>
              <span>{totalDurationFormatted}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Playlist Controls */}
      <div className="bg-gradient-to-b from-gray-900 to-black p-6">
        <div className="flex items-center space-x-4">
          <Button
            onClick={handlePlayAll}
            className="bg-green-500 hover:bg-green-600 text-black rounded-full w-14 h-14 p-0 shadow-lg"
            disabled={playlistSongs.length === 0}
          >
            <Play className="h-6 w-6 fill-current ml-1" />
          </Button>
          
          <Button
            onClick={handleShufflePlay}
            variant="ghost"
            size="sm"
            className="text-gray-300 hover:text-white"
            disabled={playlistSongs.length === 0}
          >
            <Shuffle className="h-6 w-6" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="text-gray-300 hover:text-white"
          >
            <MoreHorizontal className="h-6 w-6" />
          </Button>
        </div>
      </div>

      {/* Songs List */}
      <div className="p-6">
        {playlistSongs.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg mb-2">This playlist is empty</p>
            <p className="text-gray-500 text-sm">Add some songs to get started</p>
          </div>
        ) : (
          <div className="space-y-1">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 px-4 py-2 text-sm text-gray-400 border-b border-gray-800 mb-2">
              <div className="col-span-1 text-center">#</div>
              <div className="col-span-6">Title</div>
              <div className="col-span-3">Album</div>
              <div className="col-span-1 text-center">
                <Clock className="h-4 w-4 mx-auto" />
              </div>
              <div className="col-span-1"></div>
            </div>

            {/* Songs */}
            {playlistSongs.map((song, index) => (
              <Card
                key={`${song.id}-${index}`}
                className="bg-transparent border-none hover:bg-gray-800/50 transition-colors cursor-pointer group"
                onClick={() => handlePlaySong(song, index)}
              >
                <CardContent className="p-4">
                  <div className="grid grid-cols-12 gap-4 items-center">
                    <div className="col-span-1 text-center">
                      <span className="text-gray-400 group-hover:hidden">
                        {index + 1}
                      </span>
                      <Play className="h-4 w-4 text-white hidden group-hover:block mx-auto" />
                    </div>
                    
                    <div className="col-span-6 flex items-center space-x-3 min-w-0">
                      <div className="w-10 h-10 bg-gray-700 rounded overflow-hidden flex-shrink-0">
                        {song.cover ? (
                          <img 
                            src={song.cover} 
                            alt={song.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="text-gray-400 text-xs">♪</span>
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-white font-medium truncate">{song.title}</h3>
                        <p className="text-gray-400 text-sm truncate">{song.artist}</p>
                      </div>
                    </div>
                    
                    <div className="col-span-3 min-w-0">
                      <p className="text-gray-400 text-sm truncate">{song.album}</p>
                    </div>
                    
                    <div className="col-span-1 text-center">
                      <span className="text-gray-400 text-sm">{song.duration}</span>
                    </div>
                    
                    <div className="col-span-1 flex justify-center">
                      <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleLike(song.id);
                          }}
                          className={`p-1 ${song.liked ? 'text-green-500' : 'text-gray-400 hover:text-white'}`}
                        >
                          <Heart className={`h-4 w-4 ${song.liked ? 'fill-current' : ''}`} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-1 text-gray-400 hover:text-white"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PlaylistPage;