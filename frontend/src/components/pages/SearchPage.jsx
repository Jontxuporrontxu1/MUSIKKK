import React, { useState, useEffect } from 'react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Search, Play, Heart, MoreHorizontal } from 'lucide-react';
import { searchSongs } from '../../mockData';

const SearchPage = ({ songs, playlists, onPlaySong, onToggleLike }) => {
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (query.trim()) {
      setIsSearching(true);
      // Simulate search delay
      const timer = setTimeout(() => {
        const results = searchSongs(query);
        setSearchResults(results);
        setIsSearching(false);
      }, 300);

      return () => clearTimeout(timer);
    } else {
      setSearchResults([]);
      setIsSearching(false);
    }
  }, [query]);

  const handlePlaySong = (song) => {
    const allSongs = searchResults.length > 0 ? searchResults : songs;
    onPlaySong(song, allSongs, allSongs.findIndex(s => s.id === song.id));
  };

  const genres = [
    { name: 'Rock', color: 'bg-red-500', songs: songs.filter(s => s.artist.includes('Queen') || s.artist.includes('Led Zeppelin')) },
    { name: 'Pop', color: 'bg-blue-500', songs: songs.filter(s => s.artist.includes('Prince')) },
    { name: 'Classic', color: 'bg-green-500', songs: songs.filter(s => s.artist.includes('John Lennon')) },
    { name: 'Alternative', color: 'bg-purple-500', songs: songs.filter(s => s.artist.includes('Eagles')) },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Search Header */}
      <div className="max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <Input
            type="text"
            placeholder="What do you want to listen to?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-12 bg-gray-800 border-gray-700 text-white placeholder-gray-400 text-lg h-12"
          />
        </div>
      </div>

      {query.trim() ? (
        <div className="space-y-6">
          {/* Search Results */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-4">
              {isSearching ? 'Searching...' : `Results for "${query}"`}
            </h2>
            
            {isSearching ? (
              <div className="space-y-2">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-center space-x-4 p-2 animate-pulse">
                    <div className="w-16 h-16 bg-gray-700 rounded"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-700 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : searchResults.length > 0 ? (
              <div className="space-y-2">
                {searchResults.map((song, index) => (
                  <Card 
                    key={song.id} 
                    className="bg-transparent border-none hover:bg-gray-800/50 transition-colors cursor-pointer group"
                    onClick={() => handlePlaySong(song)}
                  >
                    <CardContent className="p-3 flex items-center space-x-4">
                      <div className="w-16 h-16 bg-gray-700 rounded overflow-hidden flex-shrink-0">
                        {song.cover ? (
                          <img 
                            src={song.cover} 
                            alt={song.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="text-gray-400 text-xs">No Cover</span>
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-white font-medium truncate">{song.title}</h3>
                        <p className="text-gray-400 text-sm truncate">{song.artist} • {song.album}</p>
                      </div>
                      <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleLike(song.id);
                          }}
                          className={`p-2 ${song.liked ? 'text-green-500' : 'text-gray-400 hover:text-white'}`}
                        >
                          <Heart className={`h-4 w-4 ${song.liked ? 'fill-current' : ''}`} />
                        </Button>
                        <span className="text-gray-400 text-sm">{song.duration}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="p-2 text-gray-400 hover:text-white"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-400 text-lg">No results found for "{query}"</p>
                <p className="text-gray-500 text-sm mt-2">Try different keywords or browse by category</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Browse Categories */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-4">Browse all</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {genres.map((genre) => (
                <Card 
                  key={genre.name} 
                  className={`${genre.color} border-none cursor-pointer hover:scale-105 transition-transform duration-200 overflow-hidden h-32`}
                >
                  <CardContent className="p-4 h-full flex flex-col justify-between">
                    <h3 className="text-white text-xl font-bold">{genre.name}</h3>
                    <div className="text-white/80 text-sm">
                      {genre.songs.length} songs
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Recent Searches */}
          <div>
            <h2 className="text-xl font-bold text-white mb-4">Recent searches</h2>
            <div className="space-y-2">
              {['Bohemian Rhapsody', 'John Lennon', 'Rock music'].map((term, index) => (
                <Button
                  key={index}
                  variant="ghost"
                  onClick={() => setQuery(term)}
                  className="justify-start text-gray-300 hover:text-white hover:bg-gray-800 w-full"
                >
                  <Search className="mr-3 h-4 w-4" />
                  {term}
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchPage;