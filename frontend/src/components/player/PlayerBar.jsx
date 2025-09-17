import React from 'react';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  VolumeX, 
  Shuffle, 
  Repeat, 
  Repeat1,
  Heart
} from 'lucide-react';
import { Button } from '../ui/button';
import { Slider } from '../ui/slider';

const PlayerBar = ({
  currentSong,
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  isShuffled,
  repeatMode,
  onPlayPause,
  onNext,
  onPrevious,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleShuffle,
  onCycleRepeat,
  onToggleLike,
  isLiked
}) => {
  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSeekChange = (value) => {
    onSeek(value[0]);
  };

  const handleVolumeChange = (value) => {
    onVolumeChange(value[0]);
  };

  if (!currentSong) {
    return (
      <div className="h-20 bg-gray-900 border-t border-gray-800 flex items-center justify-center">
        <p className="text-gray-400 text-sm">Select a song to start playing</p>
      </div>
    );
  }

  const RepeatIcon = repeatMode === 'one' ? Repeat1 : Repeat;

  return (
    <div className="h-20 bg-gray-900 border-t border-gray-800 px-4 flex items-center justify-between">
      {/* Currently Playing Song Info */}
      <div className="flex items-center space-x-4 w-1/4 min-w-0">
        <div className="w-14 h-14 bg-gray-700 rounded-md overflow-hidden flex-shrink-0">
          {currentSong.cover ? (
            <img 
              src={currentSong.cover} 
              alt={currentSong.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-gray-400 text-xs">No Cover</span>
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="text-white text-sm font-medium truncate">{currentSong.title}</h4>
          <p className="text-gray-400 text-xs truncate">{currentSong.artist}</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleLike}
          className={`p-2 ${isLiked ? 'text-green-500' : 'text-gray-400 hover:text-white'}`}
        >
          <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
        </Button>
      </div>

      {/* Player Controls */}
      <div className="flex flex-col items-center space-y-2 flex-1 max-w-md">
        {/* Control Buttons */}
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleShuffle}
            className={`p-2 ${isShuffled ? 'text-green-500' : 'text-gray-400 hover:text-white'}`}
          >
            <Shuffle className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={onPrevious}
            className="p-2 text-gray-400 hover:text-white"
          >
            <SkipBack className="h-5 w-5" />
          </Button>

          <Button
            onClick={onPlayPause}
            className="bg-white hover:bg-gray-200 text-black rounded-full p-2 w-10 h-10 flex items-center justify-center"
          >
            {isPlaying ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5 ml-0.5" />
            )}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={onNext}
            className="p-2 text-gray-400 hover:text-white"
          >
            <SkipForward className="h-5 w-5" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={onCycleRepeat}
            className={`p-2 ${
              repeatMode !== 'off' ? 'text-green-500' : 'text-gray-400 hover:text-white'
            }`}
          >
            <RepeatIcon className="h-4 w-4" />
          </Button>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center space-x-2 w-full">
          <span className="text-xs text-gray-400 w-10 text-right">
            {formatTime(currentTime)}
          </span>
          <Slider
            value={[currentTime]}
            max={duration || 0}
            step={1}
            onValueChange={handleSeekChange}
            className="flex-1"
          />
          <span className="text-xs text-gray-400 w-10">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Volume Control */}
      <div className="flex items-center space-x-2 w-1/4 justify-end">
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleMute}
          className="p-2 text-gray-400 hover:text-white"
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="h-4 w-4" />
          ) : (
            <Volume2 className="h-4 w-4" />
          )}
        </Button>
        <div className="w-24">
          <Slider
            value={[isMuted ? 0 : volume]}
            max={1}
            step={0.01}
            onValueChange={handleVolumeChange}
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
};

export default PlayerBar;