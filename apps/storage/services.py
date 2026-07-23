import boto3
from botocore.exceptions import ClientError
from django.conf import settings
import os
import uuid
from datetime import datetime
import logging

logger = logging.getLogger(__name__)


class StorageService:
    _instance = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialized = False
        return cls._instance
    
    def __init__(self):
        if self._initialized:
            return
        
        self.client = boto3.client(
            's3',
            endpoint_url=settings.AWS_S3_ENDPOINT_URL,
            aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
            region_name=settings.AWS_S3_REGION_NAME,
        )
        
        self.bucket_name = settings.AWS_STORAGE_BUCKET_NAME
        self._initialized = True
    
    def upload_file(self, file_obj, folder='uploads', filename=None):
        try:
            if filename is None:
                ext = os.path.splitext(file_obj.name)[1] if hasattr(file_obj, 'name') else ''
                filename = f"{uuid.uuid4().hex}{ext}"
            
            key = f"{folder}/{datetime.now().strftime('%Y/%m/%d')}/{filename}"
            
            self.client.upload_fileobj(
                file_obj,
                self.bucket_name,
                key,
                ExtraArgs={
                    'ContentType': file_obj.content_type if hasattr(file_obj, 'content_type') else 'application/octet-stream'
                }
            )
            
            url = f"{settings.AWS_S3_ENDPOINT_URL}/{self.bucket_name}/{key}"
            
            return {
                'key': key,
                'url': url,
                'filename': filename,
                'size': file_obj.size if hasattr(file_obj, 'size') else 0
            }
        except ClientError as e:
            logger.error(f"Error uploading file: {e}")
            raise
    
    def delete_file(self, key):
        try:
            self.client.delete_object(
                Bucket=self.bucket_name,
                Key=key
            )
            return True
        except ClientError as e:
            logger.error(f"Error deleting file: {e}")
            return False
    
    def get_file_url(self, key, expiration=3600):
        try:
            url = self.client.generate_presigned_url(
                'get_object',
                Params={
                    'Bucket': self.bucket_name,
                    'Key': key
                },
                ExpiresIn=expiration
            )
            return url
        except ClientError as e:
            logger.error(f"Error generating URL: {e}")
            return None
    
    def list_files(self, folder='', max_keys=1000):
        try:
            response = self.client.list_objects_v2(
                Bucket=self.bucket_name,
                Prefix=folder,
                MaxKeys=max_keys
            )
            
            files = []
            for obj in response.get('Contents', []):
                files.append({
                    'key': obj['Key'],
                    'size': obj['Size'],
                    'last_modified': obj['LastModified'].isoformat()
                })
            
            return files
        except ClientError as e:
            logger.error(f"Error listing files: {e}")
            return []
    
    def get_file_info(self, key):
        try:
            response = self.client.head_object(
                Bucket=self.bucket_name,
                Key=key
            )
            
            return {
                'key': key,
                'size': response['ContentLength'],
                'content_type': response['ContentType'],
                'last_modified': response['LastModified'].isoformat(),
                'metadata': response.get('Metadata', {})
            }
        except ClientError as e:
            logger.error(f"Error getting file info: {e}")
            return None
    
    def copy_file(self, source_key, destination_key):
        try:
            self.client.copy_object(
                Bucket=self.bucket_name,
                CopySource={'Bucket': self.bucket_name, 'Key': source_key},
                Key=destination_key
            )
            return True
        except ClientError as e:
            logger.error(f"Error copying file: {e}")
            return False
    
    def create_folder(self, folder_name):
        try:
            self.client.put_object(
                Bucket=self.bucket_name,
                Key=f"{folder_name}/",
                Body=b''
            )
            return True
        except ClientError as e:
            logger.error(f"Error creating folder: {e}")
            return False


storage_service = StorageService()
