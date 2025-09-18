import * as filestack from 'filestack-js';

// Initialize Filestack client
const FILESTACK_API_KEY = process.env.REACT_APP_FILESTACK_API_KEY;

let client = null;

if (FILESTACK_API_KEY) {
  client = filestack.init(FILESTACK_API_KEY);
} else {
  console.warn('Filestack API key not found. File uploads will not work.');
}

// Filestack service for frontend file handling
export const filestackService = {
  // Check if Filestack is configured
  isConfigured: () => !!client,

  // Open file picker for audio files
  pickAudioFile: async (options = {}) => {
    if (!client) {
      throw new Error('Filestack not configured');
    }

    const defaultOptions = {
      accept: ['audio/*'],
      maxFiles: 1,
      maxSize: 50 * 1024 * 1024, // 50MB
      uploadInBackground: false,
      onUploadDone: (res) => {
        console.log('Audio upload completed:', res);
      },
    };

    const pickerOptions = { ...defaultOptions, ...options };
    
    try {
      const result = await client.picker(pickerOptions).open();
      return result.filesUploaded[0];
    } catch (error) {
      console.error('Error picking audio file:', error);
      throw error;
    }
  },

  // Open file picker for image files
  pickImageFile: async (options = {}) => {
    if (!client) {
      throw new Error('Filestack not configured');
    }

    const defaultOptions = {
      accept: ['image/*'],
      maxFiles: 1,
      maxSize: 10 * 1024 * 1024, // 10MB
      uploadInBackground: false,
      imageMax: [1200, 1200], // Resize large images
      onUploadDone: (res) => {
        console.log('Image upload completed:', res);
      },
    };

    const pickerOptions = { ...defaultOptions, ...options };
    
    try {
      const result = await client.picker(pickerOptions).open();
      return result.filesUploaded[0];
    } catch (error) {
      console.error('Error picking image file:', error);
      throw error;
    }
  },

  // Upload file directly (without picker)
  uploadFile: async (file, options = {}) => {
    if (!client) {
      throw new Error('Filestack not configured');
    }

    try {
      const result = await client.upload(file, options);
      return result;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  },

  // Transform image (resize, crop, etc.)
  transformImage: (handle, transformations) => {
    if (!client) {
      throw new Error('Filestack not configured');
    }

    return client.transform(handle, transformations);
  },

  // Get file URL from handle
  getFileUrl: (handle) => {
    return `https://cdn.filestackcontent.com/${handle}`;
  },

  // Delete file by handle (requires security)
  deleteFile: async (handle, security) => {
    if (!client) {
      throw new Error('Filestack not configured');
    }

    try {
      await client.remove(handle, security);
      return true;
    } catch (error) {
      console.error('Error deleting file:', error);
      return false;
    }
  },

  // Get file metadata
  getFileMetadata: async (handle) => {
    if (!client) {
      throw new Error('Filestack not configured');
    }

    try {
      const response = await fetch(`https://cdn.filestackcontent.com/${handle}/metadata`);
      return await response.json();
    } catch (error) {
      console.error('Error getting file metadata:', error);
      throw error;
    }
  },
};

export default filestackService;