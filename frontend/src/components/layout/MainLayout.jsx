import React, { useState, useRef, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './Sidebar';
import PlayerBar from '../player/PlayerBar';
import HomePage from '../pages/HomePage';
import SearchPage from '../pages/SearchPage';
import LibraryPage from '../pages/LibraryPage';
import PlaylistPage from '../pages/PlaylistPage';
import FilestackTestPage from '../pages/FilestackTestPage';
import { mockSongs, mockPlaylists } from '../../mockData';

const MainLayout = ({ user, onLogout }) => {
  // Player state
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [repeatMode, setRepeatMode] = useState('off'); // 'off', 'one', 'all'
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [originalQueue, setOriginalQueue] = useState([]);

  // Audio ref
  const audioRef = useRef(null);

  // Music library state
  const [songs, setSongs] = useState(mockSongs);
  const [playlists, setPlaylists] = useState(mockPlaylists);
  const [likedSongs, setLikedSongs] = useState(mockSongs.filter(song => song.liked));

  const addNewSong = (newSong) => {
    setSongs(prevSongs => [...prevSongs, newSong]);
  };

  // Initialize audio element
  useEffect(() => {
    const audio = new Audio();
    audioRef.current = audio;

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleEnded = () => {
      handleNext();
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.pause();
    };
  }, []);

  // Update audio volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const playSong = (song, newQueue = null, index = 0) => {
    if (newQueue) {
      setQueue(newQueue);
      setOriginalQueue(newQueue);
      setCurrentIndex(index);
    }
    
    setCurrentSong(song);
    if (audioRef.current) {
      audioRef.current.src = song.audioUrl;
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const togglePlayPause = () => {
    if (!audioRef.current || !currentSong) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    if (queue.length === 0) return;

    let nextIndex;
    if (repeatMode === 'one') {
      // Replay current song
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
      return;
    } else if (repeatMode === 'all') {
      nextIndex = (currentIndex + 1) % queue.length;
    } else {
      nextIndex = currentIndex + 1;
      if (nextIndex >= queue.length) {
        setIsPlaying(false);
        return;
      }
    }

    setCurrentIndex(nextIndex);
    const nextSong = queue[nextIndex];
    setCurrentSong(nextSong);
    
    if (audioRef.current) {
      audioRef.current.src = nextSong.audioUrl;
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handlePrevious = () => {
    if (queue.length === 0) return;

    let prevIndex;
    if (currentTime > 3 || currentIndex === 0) {
      // Restart current song if more than 3 seconds played or at first song
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
      }
      return;
    }

    prevIndex = currentIndex - 1;
    if (prevIndex < 0) {
      if (repeatMode === 'all') {
        prevIndex = queue.length - 1;
      } else {
        return;
      }
    }

    setCurrentIndex(prevIndex);
    const prevSong = queue[prevIndex];
    setCurrentSong(prevSong);
    
    if (audioRef.current) {
      audioRef.current.src = prevSong.audioUrl;
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleSeek = (time) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleVolumeChange = (newVolume) => {
    setVolume(newVolume);
    setIsMuted(false);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const toggleShuffle = () => {
    const newShuffled = !isShuffled;
    setIsShuffled(newShuffled);

    if (newShuffled) {
      // Shuffle the queue
      const shuffledQueue = [...queue];
      const currentSongFromQueue = shuffledQueue[currentIndex];
      
      // Remove current song from array
      shuffledQueue.splice(currentIndex, 1);
      
      // Shuffle remaining songs
      for (let i = shuffledQueue.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledQueue[i], shuffledQueue[j]] = [shuffledQueue[j], shuffledQueue[i]];
      }
      
      // Put current song at the beginning
      shuffledQueue.unshift(currentSongFromQueue);
      
      setQueue(shuffledQueue);
      setCurrentIndex(0);
    } else {
      // Restore original order
      setQueue(originalQueue);
      const currentSongId = currentSong?.id;
      const originalIndex = originalQueue.findIndex(song => song.id === currentSongId);
      setCurrentIndex(originalIndex >= 0 ? originalIndex : 0);
    }
  };

  const cycleRepeatMode = () => {
    const modes = ['off', 'all', 'one'];
    const currentModeIndex = modes.indexOf(repeatMode);
    const nextMode = modes[(currentModeIndex + 1) % modes.length];
    setRepeatMode(nextMode);
  };

  const toggleLikeSong = (songId) => {
    setSongs(prevSongs => 
      prevSongs.map(song => 
        song.id === songId ? { ...song, liked: !song.liked } : song
      )
    );
    
    const song = songs.find(s => s.id === songId);
    if (song) {
      if (song.liked) {
        setLikedSongs(prev => prev.filter(s => s.id !== songId));
      } else {
        setLikedSongs(prev => [...prev, { ...song, liked: true }]);
      }
    }
  };

  const addToPlaylist = (playlistId, songId) => {
    setPlaylists(prevPlaylists =>
      prevPlaylists.map(playlist =>
        playlist.id === playlistId
          ? { ...playlist, songs: [...playlist.songs, songId] }
          : playlist
      )
    );
  };

  const removeFromPlaylist = (playlistId, songId) => {
    setPlaylists(prevPlaylists =>
      prevPlaylists.map(playlist =>
        playlist.id === playlistId
          ? { ...playlist, songs: playlist.songs.filter(id => id !== songId) }
          : playlist
      )
    );
  };

  const createPlaylist = (name, description = '') => {
    const newPlaylist = {
      id: `playlist-${Date.now()}`,
      name,
      description,
      cover: null,
      songs: [],
      createdAt: new Date().toISOString(),
      isPublic: false,
    };
    setPlaylists(prev => [...prev, newPlaylist]);
    return newPlaylist;
  };

  return (
    <div className="h-screen flex flex-col bg-black text-white">
      <div className="flex flex-1 overflow-hidden">
        <Sidebar user={user} onLogout={onLogout} />
        
        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-auto bg-gradient-to-b from-gray-900 to-black">
            <Routes>
              <Route 
                path="/" 
                element={
                  <HomePage 
                    songs={songs}
                    playlists={playlists}
                    onPlaySong={playSong}
                    onToggleLike={toggleLikeSong}
                  />
                } 
              />
              <Route 
                path="/search" 
                element={
                  <SearchPage 
                    songs={songs}
                    playlists={playlists}
                    onPlaySong={playSong}
                    onToggleLike={toggleLikeSong}
                  />
                } 
              />
              <Route 
                path="/library" 
                element={
                  <LibraryPage 
                    songs={songs}
                    playlists={playlists}
                    likedSongs={likedSongs}
                    onPlaySong={playSong}
                    onToggleLike={toggleLikeSong}
                    onCreatePlaylist={createPlaylist}
                    onSongUploaded={addNewSong}
                  />
                } 
              />
              <Route 
                path="/playlist/:id" 
                element={
                  <PlaylistPage 
                    songs={songs}
                    playlists={playlists}
                    onPlaySong={playSong}
                    onToggleLike={toggleLikeSong}
                    onRemoveFromPlaylist={removeFromPlaylist}
                  />
                } 
              />
              <Route 
                path="/filestack-test" 
                element={<FilestackTestPage />} 
              />
            </Routes>
          </div>
        </main>
      </div>

      <PlayerBar
        currentSong={currentSong}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        isMuted={isMuted}
        isShuffled={isShuffled}
        repeatMode={repeatMode}
        onPlayPause={togglePlayPause}
        onNext={handleNext}
        onPrevious={handlePrevious}
        onSeek={handleSeek}
        onVolumeChange={handleVolumeChange}
        onToggleMute={toggleMute}
        onToggleShuffle={toggleShuffle}
        onCycleRepeat={cycleRepeatMode}
        onToggleLike={() => currentSong && toggleLikeSong(currentSong.id)}
        isLiked={currentSong && songs.find(s => s.id === currentSong.id)?.liked}
      />

      <footer className="bg-black border-t border-gray-800 py-2">
        <p className="text-center text-gray-500 text-xs">by jontxuporrontxu</p>
      </footer>
    </div>
  );
};

export default MainLayout;