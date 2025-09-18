import os
import requests
import json
from typing import Optional, Dict, Any
import logging

logger = logging.getLogger(__name__)

class FilestackService:
    def __init__(self):
        self.api_key = os.environ.get('FILESTACK_API_KEY')
        self.security_secret = os.environ.get('FILESTACK_SECURITY_SECRET')
        self.base_url = "https://www.filestackapi.com/api"
        
        if not self.api_key:
            logger.warning("FILESTACK_API_KEY not found in environment variables")
    
    def upload_file(self, file_data: bytes, filename: str, content_type: str) -> Optional[Dict[str, Any]]:
        """
        Upload a file to Filestack
        
        Args:
            file_data: The file content as bytes
            filename: Name of the file
            content_type: MIME type of the file
            
        Returns:
            Dict containing file information or None if upload fails
        """
        if not self.api_key:
            logger.error("Filestack API key not configured")
            return None
            
        try:
            upload_url = f"{self.base_url}/store/S3"
            
            params = {
                'key': self.api_key,
                'filename': filename
            }
            
            files = {
                'fileUpload': (filename, file_data, content_type)
            }
            
            response = requests.post(upload_url, params=params, files=files)
            response.raise_for_status()
            
            result = response.json()
            
            # Handle different response formats from Filestack API
            handle = result.get('handle')
            url = result.get('url')
            
            # If no handle but we have URL, extract handle from URL
            if not handle and url:
                # URL format: https://cdn.filestackcontent.com/HANDLE
                handle = url.split('/')[-1] if url else None
            
            logger.info(f"File uploaded successfully: {handle}")
            
            return {
                'handle': handle,
                'url': url,
                'filename': filename,
                'size': len(file_data),
                'mimetype': content_type
            }
            
        except requests.exceptions.RequestException as e:
            logger.error(f"Error uploading file to Filestack: {str(e)}")
            return None
        except Exception as e:
            logger.error(f"Unexpected error during file upload: {str(e)}")
            return None
    
    def delete_file(self, handle: str) -> bool:
        """
        Delete a file from Filestack
        
        Args:
            handle: The file handle to delete
            
        Returns:
            True if deletion was successful, False otherwise
        """
        if not self.api_key or not handle:
            return False
            
        try:
            delete_url = f"{self.base_url}/file/{handle}"
            
            params = {
                'key': self.api_key
            }
            
            response = requests.delete(delete_url, params=params)
            response.raise_for_status()
            
            logger.info(f"File deleted successfully: {handle}")
            return True
            
        except requests.exceptions.RequestException as e:
            logger.error(f"Error deleting file from Filestack: {str(e)}")
            return False
        except Exception as e:
            logger.error(f"Unexpected error during file deletion: {str(e)}")
            return False
    
    def get_file_info(self, handle: str) -> Optional[Dict[str, Any]]:
        """
        Get file information from Filestack
        
        Args:
            handle: The file handle
            
        Returns:
            Dict containing file information or None if not found
        """
        if not self.api_key or not handle:
            return None
            
        try:
            info_url = f"{self.base_url}/file/{handle}/metadata"
            
            params = {
                'key': self.api_key
            }
            
            response = requests.get(info_url, params=params)
            response.raise_for_status()
            
            return response.json()
            
        except requests.exceptions.RequestException as e:
            logger.error(f"Error getting file info from Filestack: {str(e)}")
            return None
        except Exception as e:
            logger.error(f"Unexpected error getting file info: {str(e)}")
            return None

# Global instance
filestack_service = FilestackService()