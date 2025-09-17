import React from 'react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Play, Heart, MoreHorizontal } from 'lucide-react';
import { mockRecentlyPlayed } from '../../mockData';

const HomePage = ({ songs, playlists, onPlaySong, onToggleLike }) => {
  const recentlyPlayed = mockRecentlyPlayed;
  const topSongs = songs.slice(0, 4);
  const topPlaylists = playlists.slice(0, 4);

  const handlePlaySong = (song) => {
    onPlaySong(song, songs, songs.findIndex(s => s.id === song.id));
  };

  const handlePlayPlaylist = (playlist) => {
    const playlistSongs = playlist.songs
      .map(songId => songs.find(song => song.id === songId))
      .filter(Boolean);
    
    if (playlistSongs.length > 0) {
      onPlaySong(playlistSongs[0], playlistSongs, 0);
    }
  };

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Good evening</h1>
          <p className="text-gray-400">Welcome back to your music</p>
        </div>
      </div>

      {/* Recently Played */}
      <section>
        <h2 className="text-2xl font-bold text-white mb-4">Recently played</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentlyPlayed.map((item) => (
            <Card 
              key={item.id} 
              className="bg-gray-800/50 border-gray-700 hover:bg-gray-700/50 transition-colors cursor-pointer group"
              onClick={() => {
                if (item.type === 'song') {
                  handlePlaySong(item.song);
                } else if (item.type === 'playlist') {
                  handlePlayPlaylist(item.playlist);
                }
              }}
            >
              <CardContent className="p-4 flex items-center space-x-4">
                <div className="w-16 h-16 bg-gray-700 rounded-md overflow-hidden flex-shrink-0">
                  {item.type === 'song' && item.song.cover ? (
                    <img 
                      src={item.song.cover} 
                      alt={item.song.title}
                      className="w-full h-full object-cover"
                    />
                  ) : item.type === 'playlist' && item.playlist.cover ? (
                    <img 
                      src={item.playlist.cover} 
                      alt={item.playlist.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-gray-400 text-xs">No Cover</span>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-medium truncate">
                    {item.type === 'song' ? item.song.title : item.playlist.name}
                  </h3>
                  <p className="text-gray-400 text-sm truncate">
                    {item.type === 'song' ? item.song.artist : `${item.playlist.songs.length} songs`}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-2 text-green-500 hover:text-green-400"
                >
                  <Play className="h-5 w-5 fill-current" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Top Songs */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">Popular songs</h2>
          <Button variant="ghost" className="text-gray-400 hover:text-white">
            Show all
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {topSongs.map((song, index) => (
            <Card 
              key={song.id} 
              className="bg-gray-800/30 border-gray-700 hover:bg-gray-700/50 transition-all duration-300 cursor-pointer group p-4"
              onClick={() => handlePlaySong(song)}
            >
              <div className="relative">
                <div className="w-full aspect-square bg-gray-700 rounded-md overflow-hidden mb-4">
                  {song.cover ? (
                    <img 
                      src={song.cover} 
                      alt={song.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-gray-400 text-sm">No Cover</span>
                    </div>
                  )}
                </div>
                <Button
                  variant="default"
                  size="sm"
                  className="absolute bottom-20 right-2 bg-green-500 hover:bg-green-600 text-black rounded-full p-3 w-12 h-12 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 shadow-lg"
                >
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                </Button>
              </div>
              <div>
                <h3 className="text-white font-medium truncate mb-1">{song.title}</h3>
                <p className="text-gray-400 text-sm truncate">{song.artist}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Top Playlists */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">Your playlists</h2>
          <Button variant="ghost" className="text-gray-400 hover:text-white">
            Show all
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {topPlaylists.map((playlist) => (
            <Card 
              key={playlist.id} 
              className="bg-gray-800/30 border-gray-700 hover:bg-gray-700/50 transition-all duration-300 cursor-pointer group p-4"
              onClick={() => handlePlayPlaylist(playlist)}
            >
              <div className="relative">
                <div className="w-full aspect-square bg-gray-700 rounded-md overflow-hidden mb-4">
                  {playlist.cover ? (
                    <img 
                      src={playlist.cover} 
                      alt={playlist.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-600 to-gray-800">
                      <span className="text-gray-300 text-lg font-bold">
                        {playlist.name.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>
                <Button
                  variant="default"
                  size="sm"
                  className="absolute bottom-20 right-2 bg-green-500 hover:bg-green-600 text-black rounded-full p-3 w-12 h-12 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 shadow-lg"
                >
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                </Button>
              </div>
              <div>
                <h3 className="text-white font-medium truncate mb-1">{playlist.name}</h3>
                <p className="text-gray-400 text-sm truncate">
                  {playlist.songs.length} songs
                </p>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;