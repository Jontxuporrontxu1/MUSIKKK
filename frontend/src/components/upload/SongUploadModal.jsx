import React, { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Progress } from '../ui/progress';
import { Upload, Music, X, Image } from 'lucide-react';
import { useToast } from '../../hooks/use-toast';

const SongUploadModal = ({ isOpen, onClose, onSongUploaded }) => {
  const [uploadStep, setUploadStep] = useState('select'); // 'select', 'metadata', 'uploading', 'complete'
  const [selectedFile, setSelectedFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [songMetadata, setSongMetadata] = useState({
    title: '',
    artist: '',
    album: '',
    cover: null
  });
  
  const fileInputRef = useRef(null);
  const coverInputRef = useRef(null);
  const { toast } = useToast();

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = ['audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/m4a'];
      if (!validTypes.includes(file.type)) {
        toast({
          title: "Invalid file type",
          description: "Please select an MP3, WAV, or M4A file.",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (max 50MB)
      const maxSize = 50 * 1024 * 1024;
      if (file.size > maxSize) {
        toast({
          title: "File too large",
          description: "Please select a file smaller than 50MB.",
          variant: "destructive",
        });
        return;
      }

      setSelectedFile(file);
      
      // Try to extract metadata from filename
      const filename = file.name.replace(/\.[^/.]+$/, ""); // Remove extension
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
  };

  const handleCoverSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate image file
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid file type",
          description: "Please select an image file.",
          variant: "destructive",
        });
        return;
      }

      setCoverFile(file);
      
      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        setSongMetadata({
          ...songMetadata,
          cover: e.target.result
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const simulateUpload = () => {
    setUploadStep('uploading');
    setUploadProgress(0);

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        const newProgress = prev + Math.random() * 15;
        if (newProgress >= 100) {
          clearInterval(interval);
          handleUploadComplete();
          return 100;
        }
        return newProgress;
      });
    }, 200);
  };

  const handleUploadComplete = () => {
    // Create audio URL for playback (mock)
    const audioUrl = URL.createObjectURL(selectedFile);
    
    // Create the new song object
    const newSong = {
      id: `song-${Date.now()}`,
      title: songMetadata.title || selectedFile.name,
      artist: songMetadata.artist || 'Unknown Artist',
      album: songMetadata.album || 'Unknown Album',
      duration: '3:45', // Would be extracted from actual audio file
      durationSeconds: 225,
      cover: songMetadata.cover || null,
      audioUrl: audioUrl,
      liked: false,
      uploadedAt: new Date().toISOString()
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
  };

  const resetForm = () => {
    setUploadStep('select');
    setSelectedFile(null);
    setCoverFile(null);
    setUploadProgress(0);
    setSongMetadata({
      title: '',
      artist: '',
      album: '',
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
                onClick={() => fileInputRef.current?.click()}
              >
                <Music className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-300 mb-2">Select your audio file</p>
                <p className="text-gray-500 text-sm mb-4">
                  Supports MP3, WAV, M4A (max 50MB)
                </p>
                <Button variant="outline" className="border-gray-600 text-white hover:bg-gray-800">
                  Choose File
                </Button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          )}

          {/* Step 2: Metadata Entry */}
          {uploadStep === 'metadata' && (
            <div className="space-y-4">
              <div className="flex items-center space-x-3 p-3 bg-gray-800 rounded-lg">
                <Music className="h-8 w-8 text-green-500" />
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium truncate">{selectedFile?.name}</p>
                  <p className="text-gray-400 text-sm">
                    {(selectedFile?.size / (1024 * 1024)).toFixed(1)} MB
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
                      onClick={() => coverInputRef.current?.click()}
                      className="border-gray-600 text-white hover:bg-gray-800"
                    >
                      {songMetadata.cover ? 'Change Cover' : 'Add Cover'}
                    </Button>
                  </div>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleCoverSelect}
                    className="hidden"
                  />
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
                  onClick={simulateUpload}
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