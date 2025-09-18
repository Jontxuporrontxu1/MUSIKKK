#!/usr/bin/env python3
"""
Backend Test Suite for MUSIK App - Filestack Integration Testing
Tests the Filestack API key connection and file upload functionality
"""

import os
import sys
import requests
import json
import logging
from pathlib import Path
import tempfile
from typing import Dict, Any

# Add backend to path
sys.path.append('/app/backend')

# Set up logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class FilestackIntegrationTest:
    def __init__(self):
        self.backend_url = os.environ.get('REACT_APP_BACKEND_URL', 'https://app-e1112-3fb18ba0.emergenthq.ai')
        self.api_base = f"{self.backend_url}/api"
        self.test_results = []
        
    def log_test_result(self, test_name: str, success: bool, message: str, details: str = ""):
        """Log test results for reporting"""
        result = {
            'test': test_name,
            'success': success,
            'message': message,
            'details': details
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        logger.info(f"{status}: {test_name} - {message}")
        if details:
            logger.info(f"Details: {details}")
    
    def test_environment_variables(self):
        """Test 1: Check if backend environment variables are properly loaded"""
        logger.info("=== Testing Environment Variables ===")
        
        try:
            # Load environment from backend/.env
            from dotenv import load_dotenv
            backend_env_path = Path('/app/backend/.env')
            load_dotenv(backend_env_path)
            
            # Check FILESTACK_API_KEY
            api_key = os.environ.get('FILESTACK_API_KEY')
            expected_key = 'A16gE7ySTz6Kts1mstrxgz'
            
            if api_key == expected_key:
                self.log_test_result(
                    "Environment Variable Loading",
                    True,
                    f"FILESTACK_API_KEY correctly loaded: {api_key}"
                )
            else:
                self.log_test_result(
                    "Environment Variable Loading", 
                    False,
                    f"FILESTACK_API_KEY mismatch. Expected: {expected_key}, Got: {api_key}"
                )
                
        except Exception as e:
            self.log_test_result(
                "Environment Variable Loading",
                False,
                f"Error loading environment variables: {str(e)}"
            )
    
    def test_filestack_service_initialization(self):
        """Test 2: Test filestack service initialization and configuration"""
        logger.info("=== Testing Filestack Service Initialization ===")
        
        try:
            from services.filestack_service import FilestackService, filestack_service
            
            # Test service initialization
            service = FilestackService()
            
            if service.api_key:
                self.log_test_result(
                    "Filestack Service Initialization",
                    True,
                    f"Service initialized successfully with API key: {service.api_key[:10]}..."
                )
            else:
                self.log_test_result(
                    "Filestack Service Initialization",
                    False,
                    "Service initialized but API key is None"
                )
            
            # Test global instance
            if filestack_service.api_key:
                self.log_test_result(
                    "Global Filestack Service Instance",
                    True,
                    "Global service instance has API key configured"
                )
            else:
                self.log_test_result(
                    "Global Filestack Service Instance",
                    False,
                    "Global service instance missing API key"
                )
                
        except Exception as e:
            self.log_test_result(
                "Filestack Service Initialization",
                False,
                f"Error initializing Filestack service: {str(e)}"
            )
    
    def test_filestack_api_key_validation(self):
        """Test 3: Verify API key is valid by making a request to Filestack API"""
        logger.info("=== Testing Filestack API Key Validation ===")
        
        try:
            from dotenv import load_dotenv
            backend_env_path = Path('/app/backend/.env')
            load_dotenv(backend_env_path)
            
            api_key = os.environ.get('FILESTACK_API_KEY')
            
            if not api_key:
                self.log_test_result(
                    "API Key Validation",
                    False,
                    "No API key found in environment"
                )
                return
            
            # Test API key by making a simple request to Filestack
            # We'll try to get account information or make a simple API call
            test_url = f"https://www.filestackapi.com/api/store/S3?key={api_key}"
            
            # Create a small test file
            test_content = b"Test file for Filestack API validation"
            
            files = {
                'fileUpload': ('test.txt', test_content, 'text/plain')
            }
            
            response = requests.post(test_url, files=files, timeout=30)
            
            if response.status_code == 200:
                result = response.json()
                # Filestack API returns URL instead of handle in some cases
                handle = result.get('handle')
                url = result.get('url')
                
                if handle or url:
                    # Extract handle from URL if not directly provided
                    if not handle and url:
                        # URL format: https://cdn.filestackcontent.com/HANDLE
                        handle = url.split('/')[-1] if url else None
                    
                    self.log_test_result(
                        "API Key Validation",
                        True,
                        f"API key is valid. File uploaded successfully. Handle: {handle}",
                        f"Response: {json.dumps(result, indent=2)}"
                    )
                    
                    # Clean up test file if we have a handle
                    if handle:
                        try:
                            delete_url = f"https://www.filestackapi.com/api/file/{handle}?key={api_key}"
                            delete_response = requests.delete(delete_url, timeout=10)
                            if delete_response.status_code == 200:
                                logger.info("Test file cleaned up successfully")
                        except Exception as cleanup_error:
                            logger.warning(f"Could not clean up test file: {cleanup_error}")
                else:
                    self.log_test_result(
                        "API Key Validation",
                        False,
                        "API responded but no handle or URL returned",
                        f"Response: {response.text}"
                    )
            else:
                self.log_test_result(
                    "API Key Validation",
                    False,
                    f"API key validation failed. Status: {response.status_code}",
                    f"Response: {response.text}"
                )
                
        except requests.exceptions.Timeout:
            self.log_test_result(
                "API Key Validation",
                False,
                "Request to Filestack API timed out"
            )
        except requests.exceptions.RequestException as e:
            self.log_test_result(
                "API Key Validation",
                False,
                f"Network error during API key validation: {str(e)}"
            )
        except Exception as e:
            self.log_test_result(
                "API Key Validation",
                False,
                f"Unexpected error during API key validation: {str(e)}"
            )
    
    def test_filestack_service_upload(self):
        """Test 4: Test basic file upload functionality using the service"""
        logger.info("=== Testing Filestack Service Upload ===")
        
        try:
            from services.filestack_service import filestack_service
            
            # Create test file content
            test_content = b"This is a test file for MUSIK app Filestack integration testing."
            filename = "musik_test_upload.txt"
            content_type = "text/plain"
            
            # Test upload
            result = filestack_service.upload_file(test_content, filename, content_type)
            
            if result and (result.get('handle') or result.get('url')):
                handle = result.get('handle')
                url = result.get('url')
                
                # Extract handle from URL if not directly provided
                if not handle and url:
                    handle = url.split('/')[-1] if url else None
                
                self.log_test_result(
                    "Filestack Service Upload",
                    True,
                    f"File uploaded successfully. Handle: {handle}",
                    f"Upload result: {json.dumps(result, indent=2)}"
                )
                
                # Test file info retrieval if we have a handle
                if handle:
                    file_info = filestack_service.get_file_info(handle)
                    
                    if file_info:
                        self.log_test_result(
                            "File Info Retrieval",
                            True,
                            f"File info retrieved successfully for handle: {handle}",
                            f"File info: {json.dumps(file_info, indent=2)}"
                        )
                    else:
                        self.log_test_result(
                            "File Info Retrieval",
                            False,
                            f"Could not retrieve file info for handle: {handle}"
                        )
                    
                    # Test file deletion
                    delete_success = filestack_service.delete_file(handle)
                    if delete_success:
                        self.log_test_result(
                            "File Deletion",
                            True,
                            f"Test file deleted successfully: {handle}"
                        )
                    else:
                        self.log_test_result(
                            "File Deletion",
                            False,
                            f"Could not delete test file: {handle}"
                        )
                else:
                    self.log_test_result(
                        "File Info Retrieval",
                        False,
                        "Cannot test file info - no handle available"
                    )
                    
            else:
                self.log_test_result(
                    "Filestack Service Upload",
                    False,
                    "File upload failed - no handle or URL returned",
                    f"Upload result: {result}"
                )
                
        except Exception as e:
            self.log_test_result(
                "Filestack Service Upload",
                False,
                f"Error during file upload test: {str(e)}"
            )
    
    def test_backend_api_health(self):
        """Test 5: Check if backend API is running and accessible"""
        logger.info("=== Testing Backend API Health ===")
        
        try:
            response = requests.get(f"{self.api_base}/", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                self.log_test_result(
                    "Backend API Health",
                    True,
                    f"Backend API is accessible at {self.api_base}",
                    f"Response: {json.dumps(data, indent=2)}"
                )
            else:
                self.log_test_result(
                    "Backend API Health",
                    False,
                    f"Backend API returned status {response.status_code}",
                    f"Response: {response.text}"
                )
                
        except requests.exceptions.RequestException as e:
            self.log_test_result(
                "Backend API Health",
                False,
                f"Could not connect to backend API: {str(e)}"
            )
    
    def run_all_tests(self):
        """Run all Filestack integration tests"""
        logger.info("🚀 Starting Filestack Integration Tests for MUSIK App")
        logger.info("=" * 60)
        
        # Run all tests
        self.test_backend_api_health()
        self.test_environment_variables()
        self.test_filestack_service_initialization()
        self.test_filestack_api_key_validation()
        self.test_filestack_service_upload()
        
        # Generate summary
        self.generate_summary()
    
    def generate_summary(self):
        """Generate test summary"""
        logger.info("=" * 60)
        logger.info("📊 TEST SUMMARY")
        logger.info("=" * 60)
        
        total_tests = len(self.test_results)
        passed_tests = sum(1 for result in self.test_results if result['success'])
        failed_tests = total_tests - passed_tests
        
        logger.info(f"Total Tests: {total_tests}")
        logger.info(f"Passed: {passed_tests}")
        logger.info(f"Failed: {failed_tests}")
        logger.info(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        
        if failed_tests > 0:
            logger.info("\n❌ FAILED TESTS:")
            for result in self.test_results:
                if not result['success']:
                    logger.info(f"  - {result['test']}: {result['message']}")
        
        logger.info("\n✅ PASSED TESTS:")
        for result in self.test_results:
            if result['success']:
                logger.info(f"  - {result['test']}: {result['message']}")
        
        return {
            'total': total_tests,
            'passed': passed_tests,
            'failed': failed_tests,
            'success_rate': (passed_tests/total_tests)*100,
            'results': self.test_results
        }

def main():
    """Main test execution"""
    tester = FilestackIntegrationTest()
    summary = tester.run_all_tests()
    
    # Return exit code based on test results
    if summary and summary['failed'] > 0:
        logger.error("Some tests failed!")
        return 1
    else:
        logger.info("All tests passed! 🎉")
        return 0

if __name__ == "__main__":
    exit(main())