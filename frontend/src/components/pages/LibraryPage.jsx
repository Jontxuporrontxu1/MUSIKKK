import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Play, Heart, Plus, Music, List, Grid3X3, Upload } from 'lucide-react';
import { useToast } from '../../hooks/use-toast';
import SongUploadModal from '../upload/SongUploadModal';

const LibraryPage = ({ 
  songs, 
  playlists, 
  likedSongs, 
  onPlaySong, 
  onToggleLike, 
  onCreatePlaylist,
  onSongUploaded 
}) => {
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [isCreatePlaylistOpen, setIsCreatePlaylistOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [playlistName, setPlaylistName] = useState('');
  const [playlistDescription, setPlaylistDescription] = useState('');
  const { toast } = useToast();

  const handlePlaySong = (song) => {
    onPlaySong(song, songs, songs.findIndex(s => s.id === song.id));
  };

  const handlePlayPlaylist = (playlist) => {
    let playlistSongs;
    if (playlist.isLikedSongs) {
      playlistSongs = likedSongs;
    } else {
      playlistSongs = playlist.songs
        .map(songId => songs.find(song => song.id === songId))
        .filter(Boolean);
    }
    
    if (playlistSongs.length > 0) {
      onPlaySong(playlistSongs[0], playlistSongs, 0);
    }
  };

  const handleCreatePlaylist = () => {
    if (!playlistName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a playlist name.",
        variant: "destructive",
      });
      return;
    }

    onCreatePlaylist(playlistName, playlistDescription);
    toast({
      title: "Playlist created!",
      description: `"${playlistName}" has been added to your library.`,
    });

    setPlaylistName('');
    setPlaylistDescription('');
    setIsCreatePlaylistOpen(false);
  };

  const PlaylistCard = ({ playlist }) => (
    <Card 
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
          ) : playlist.isLikedSongs ? (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-600 to-blue-600">
              <Heart className="h-12 w-12 text-white fill-current" />
            </div>
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-600 to-gray-800">
              <span className="text-gray-300 text-2xl font-bold">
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
          {playlist.isLikedSongs ? likedSongs.length : playlist.songs.length} songs
        </p>
      </div>
    </Card>
  );

  const SongCard = ({ song }) => (
    <Card 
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
              <Music className="h-8 w-8 text-gray-400" />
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
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Your Library</h1>
        <div className="flex items-center space-x-2">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('grid')}
            className="p-2"
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('list')}
            className="p-2"
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Tabs defaultValue="playlists" className="w-full">
        <TabsList className="bg-gray-800 border-gray-700">
          <TabsTrigger value="playlists" className="data-[state=active]:bg-gray-700 data-[state=active]:text-white">
            Playlists
          </TabsTrigger>
          <TabsTrigger value="songs" className="data-[state=active]:bg-gray-700 data-[state=active]:text-white">
            Songs
          </TabsTrigger>
        </TabsList>

        <TabsContent value="playlists" className="space-y-6">
          {/* Create Playlist Button */}
          <Dialog open={isCreatePlaylistOpen} onOpenChange={setIsCreatePlaylistOpen}>
            <DialogTrigger asChild>
              <Button className="bg-green-500 hover:bg-green-600 text-black">
                <Plus className="mr-2 h-4 w-4" />
                Create Playlist
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-900 border-gray-700">
              <DialogHeader>
                <DialogTitle className="text-white">Create New Playlist</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="playlist-name" className="text-white">Name</Label>
                  <Input
                    id="playlist-name"
                    placeholder="My Playlist #1"
                    value={playlistName}
                    onChange={(e) => setPlaylistName(e.target.value)}
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="playlist-description" className="text-white">Description (optional)</Label>
                  <Textarea
                    id="playlist-description"
                    placeholder="Add a description..."
                    value={playlistDescription}
                    onChange={(e) => setPlaylistDescription(e.target.value)}
                    className="bg-gray-800 border-gray-700 text-white resize-none"
                    rows={3}
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsCreatePlaylistOpen(false)}
                    className="border-gray-700 text-white hover:bg-gray-800"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreatePlaylist}
                    className="bg-green-500 hover:bg-green-600 text-black"
                  >
                    Create
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          {/* Playlists Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {playlists.map((playlist) => (
              <PlaylistCard key={playlist.id} playlist={playlist} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="songs" className="space-y-6">
          {/* Upload Song Button */}
          <Button 
            onClick={() => setIsUploadModalOpen(true)}
            className="bg-green-500 hover:bg-green-600 text-black"
          >
            <Upload className="mr-2 h-4 w-4" />
            Upload Song
          </Button>

          {/* Songs Grid */}
          <div>
            <p className="text-gray-400 mb-4">{songs.length} songs in your library</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {songs.map((song) => (
                <SongCard key={song.id} song={song} />
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Upload Modal */}
      <SongUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onSongUploaded={onSongUploaded}
      />
    </div>
  );
};

export default LibraryPage;