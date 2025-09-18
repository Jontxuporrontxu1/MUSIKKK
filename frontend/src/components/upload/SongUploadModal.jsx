import React, { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Progress } from '../ui/progress';
import { Upload, Music, X, Image } from 'lucide-react';
import { useToast } from '../../hooks/use-toast';
import { filestackService } from '../../services/filestack';
import { songsAPI } from '../../services/api';

const SongUploadModal = ({ isOpen, onClose, onSongUploaded }) => {
  const [uploadStep, setUploadStep] = useState('select'); // 'select', 'metadata', 'uploading', 'complete'  
  const [selectedAudioFile, setSelectedAudioFile] = useState(null);
  const [selectedCoverFile, setSelectedCoverFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [songMetadata, setSongMetadata] = useState({
    title: '',
    artist: '',
    album: '',
    genre: '',
    cover: null
  });
  
  const { toast } = useToast();

  const handleAudioFileSelect = async () => {
    if (!filestackService.isConfigured()) {
      toast({
        title: "Configuration Error",
        description: "Filestack is not configured. Please check your API key.",
        variant: "destructive",
      });
      return;
    }

    try {
      const result = await filestackService.pickAudioFile({
        onUploadProgress: (progress) => {
          console.log('Upload progress:', progress);
        }
      });

      if (result) {
        setSelectedAudioFile(result);
        
        // Try to extract metadata from filename
        const filename = result.filename.replace(/\.[^/.]+$/, ""); // Remove extension
        const parts = filename.split(' - ');
        if (parts.length >= 2) {
          setSongMetadata({
            ...songMetadata,
            artist: parts[0].trim(),
            title: parts[1].trim()
          });
        } else {
          setSongMetadata({
            ...songMetadata,
            title: filename
          });
        }
        
        setUploadStep('metadata');
      }
    } catch (error) {
      console.error('Error selecting audio file:', error);
      toast({
        title: "Error",
        description: "Failed to select audio file. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleCoverFileSelect = async () => {
    if (!filestackService.isConfigured()) {
      toast({
        title: "Configuration Error", 
        description: "Filestack is not configured. Please check your API key.",
        variant: "destructive",
      });
      return;
    }

    try {
      const result = await filestackService.pickImageFile({
        imageMax: [800, 800], // Resize to max 800x800
        onUploadProgress: (progress) => {
          console.log('Cover upload progress:', progress);
        }
      });

      if (result) {
        setSelectedCoverFile(result);
        setSongMetadata({
          ...songMetadata,
          cover: result.url
        });
      }
    } catch (error) {
      console.error('Error selecting cover file:', error);
      toast({
        title: "Error",
        description: "Failed to select cover image. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleUpload = async () => {
    setUploadStep('uploading');
    setUploadProgress(0);

    try {
      // Prepare form data for API
      const formData = new FormData();
      formData.append('title', songMetadata.title);
      formData.append('artist', songMetadata.artist);
      if (songMetadata.album) formData.append('album', songMetadata.album);
      if (songMetadata.genre) formData.append('genre', songMetadata.genre);
      
      // Add file handles from Filestack
      formData.append('audio_file_handle', selectedAudioFile.handle);
      if (selectedCoverFile) {
        formData.append('cover_file_handle', selectedCoverFile.handle);
      }

      // Simulate progress for user feedback
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          const newProgress = prev + Math.random() * 10;
          return newProgress >= 90 ? 90 : newProgress;
        });
      }, 200);

      // Upload song via API
      const result = await songsAPI.uploadSong(formData);
      
      clearInterval(progressInterval);
      setUploadProgress(100);
      
      // Create song object for local state
      const newSong = {
        id: result.id,
        title: result.title,
        artist: result.artist,
        album: result.album,
        genre: result.genre,
        duration: result.duration || '3:45', // Fallback duration
        durationSeconds: result.duration || 225,
        cover: result.cover_url,
        audioUrl: result.audio_url,
        liked: result.liked,
        uploadedAt: result.created_at
      };

      // Add to library
      onSongUploaded(newSong);
      
      setUploadStep('complete');
      
      toast({
        title: "Upload successful!",
        description: `"${newSong.title}" has been added to your library.`,
      });

      // Reset form after delay
      setTimeout(() => {
        resetForm();
        onClose();
      }, 2000);

    } catch (error) {
      console.error('Error uploading song:', error);
      setUploadStep('metadata');
      setUploadProgress(0);
      
      toast({
        title: "Upload failed",
        description: error.response?.data?.detail || "Failed to upload song. Please try again.",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setUploadStep('select');
    setSelectedAudioFile(null);
    setSelectedCoverFile(null);
    setUploadProgress(0);
    setSongMetadata({
      title: '',
      artist: '',
      album: '',
      genre: '',
      cover: null
    });
  };

  const handleClose = () => {
    if (uploadStep !== 'uploading') {
      resetForm();
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-gray-900 border-gray-700 max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center">
            <Upload className="mr-2 h-5 w-5" />
            Upload Song
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Step 1: File Selection */}
          {uploadStep === 'select' && (
            <div className="space-y-4">
              <div 
                className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center cursor-pointer hover:border-gray-500 transition-colors"
                onClick={handleAudioFileSelect}
              >
                <Music className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-300 mb-2">Select your audio file</p>
                <p className="text-gray-500 text-sm mb-4">
                  Supports MP3, WAV, M4A (max 50MB)<br/>
                  Files will be uploaded to Filestack
                </p>
                <Button variant="outline" className="border-gray-600 text-white hover:bg-gray-800">
                  Choose File
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Metadata Entry */}
          {uploadStep === 'metadata' && (
            <div className="space-y-4">
              <div className="flex items-center space-x-3 p-3 bg-gray-800 rounded-lg">
                <Music className="h-8 w-8 text-green-500" />
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium truncate">{selectedAudioFile?.filename}</p>
                  <p className="text-gray-400 text-sm">
                    {selectedAudioFile?.size ? (selectedAudioFile.size / (1024 * 1024)).toFixed(1) + ' MB' : 'Unknown size'}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setUploadStep('select')}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-white">Title *</Label>
                  <Input
                    value={songMetadata.title}
                    onChange={(e) => setSongMetadata({...songMetadata, title: e.target.value})}
                    placeholder="Enter song title"
                    className="bg-gray-800 border-gray-700 text-white"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-white">Artist *</Label>
                  <Input
                    value={songMetadata.artist}
                    onChange={(e) => setSongMetadata({...songMetadata, artist: e.target.value})}
                    placeholder="Enter artist name"
                    className="bg-gray-800 border-gray-700 text-white"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-white">Album</Label>
                  <Input
                    value={songMetadata.album}
                    onChange={(e) => setSongMetadata({...songMetadata, album: e.target.value})}
                    placeholder="Enter album name (optional)"
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-white">Genre</Label>
                  <Input
                    value={songMetadata.genre}
                    onChange={(e) => setSongMetadata({...songMetadata, genre: e.target.value})}
                    placeholder="Enter genre (optional)"
                    className="bg-gray-800 border-gray-700 text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-white">Cover Art</Label>
                  <div className="flex items-center space-x-4">
                    {songMetadata.cover ? (
                      <div className="w-16 h-16 bg-gray-700 rounded overflow-hidden">
                        <img 
                          src={songMetadata.cover} 
                          alt="Cover" 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-16 bg-gray-700 rounded flex items-center justify-center">
                        <Image className="h-6 w-6 text-gray-400" />
                      </div>
                    )}
                    <Button
                      variant="outline"
                      onClick={handleCoverFileSelect}
                      className="border-gray-600 text-white hover:bg-gray-800"
                    >
                      {songMetadata.cover ? 'Change Cover' : 'Add Cover'}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setUploadStep('select')}
                  className="border-gray-600 text-white hover:bg-gray-800"
                >
                  Back
                </Button>
                <Button
                  onClick={handleUpload}
                  disabled={!songMetadata.title || !songMetadata.artist}
                  className="bg-green-500 hover:bg-green-600 text-black"
                >
                  Upload Song
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Uploading */}
          {uploadStep === 'uploading' && (
            <div className="space-y-4 text-center">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto">
                <Upload className="h-8 w-8 text-black" />
              </div>
              <div>
                <h3 className="text-white text-lg font-medium mb-2">Uploading your song...</h3>
                <p className="text-gray-400 mb-4">"{songMetadata.title}" by {songMetadata.artist}</p>
                <div className="space-y-2">
                  <Progress value={uploadProgress} className="w-full" />
                  <p className="text-sm text-gray-400">{Math.round(uploadProgress)}% complete</p>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Complete */}
          {uploadStep === 'complete' && (
            <div className="space-y-4 text-center">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto">
                <Music className="h-8 w-8 text-black" />
              </div>
              <div>
                <h3 className="text-white text-lg font-medium mb-2">Upload complete!</h3>
                <p className="text-gray-400">
                  Your song has been added to your library and is ready to play.
                </p>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SongUploadModal;