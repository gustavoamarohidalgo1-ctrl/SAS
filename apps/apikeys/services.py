from django.utils import timezone
from django.conf import settings
from apps.apikeys.models import APIKey, APIKeyPermission, APIKeyUsageLog, APIKeyRateLimit
import logging

logger = logging.getLogger(__name__)


class APIKeyService:
    _instance = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialized = False
        return cls._instance
    
    def __init__(self):
        if self._initialized:
            return
        self._initialized = True
    
    def create_api_key(self, user, name, key_type='FULL_ACCESS', permissions=None,
                       rate_limit=1000, expires_at=None, allowed_ips=None):
        try:
            api_key = APIKey(
                name=name,
                user=user,
                key_type=key_type,
                rate_limit=rate_limit,
                expires_at=expires_at,
                allowed_ips=allowed_ips or []
            )
            api_key.save()
            
            if permissions:
                for perm in permissions:
                    APIKeyPermission.objects.create(
                        api_key=api_key,
                        permission=perm.get('permission'),
                        resource_id=perm.get('resource_id', ''),
                        conditions=perm.get('conditions', {})
                    )
            
            rate_limit_obj = APIKeyRateLimit(
                api_key=api_key,
                requests_per_minute=60,
                requests_per_hour=rate_limit,
                requests_per_day=rate_limit * 24
            )
            rate_limit_obj.save()
            
            logger.info(f"API key created: {name} for user {user.username}")
            return api_key
        except Exception as e:
            logger.error(f"Error creating API key: {e}")
            raise
    
    def verify_api_key(self, key):
        try:
            import hashlib
            key_hash = hashlib.sha256(key.encode()).hexdigest()
            
            api_key = APIKey.objects.select_related('user').get(
                key_hash=key_hash,
                is_active=True
            )
            
            if api_key.expires_at and api_key.expires_at < timezone.now():
                return None, 'API key has expired'
            
            if api_key.allowed_ips:
                pass
            
            api_key.increment_usage()
            
            return api_key, None
        except APIKey.DoesNotExist:
            return None, 'Invalid API key'
        except Exception as e:
            logger.error(f"Error verifying API key: {e}")
            return None, str(e)
    
    def check_rate_limit(self, api_key):
        try:
            rate_limit = APIKeyRateLimit.objects.get(api_key=api_key)
            is_allowed, error_message = rate_limit.check_rate_limit()
            
            if is_allowed:
                rate_limit.increment()
            
            return is_allowed, error_message
        except APIKeyRateLimit.DoesNotExist:
            return True, None
    
    def check_permission(self, api_key, permission, resource_id=None):
        if api_key.key_type == 'FULL_ACCESS':
            return True
        
        if api_key.key_type == 'READ_ONLY' and '.read' in permission:
            return True
        
        if api_key.key_type == 'WRITE_ONLY' and '.write' in permission:
            return True
        
        permissions = APIKeyPermission.objects.filter(api_key=api_key)
        
        for perm in permissions:
            if perm.permission == permission:
                if not perm.resource_id or perm.resource_id == resource_id:
                    return True
        
        return False
    
    def revoke_api_key(self, api_key, user=None):
        try:
            api_key.is_active = False
            api_key.save(update_fields=['is_active'])
            
            logger.info(f"API key revoked: {api_key.name}")
            return True
        except Exception as e:
            logger.error(f"Error revoking API key: {e}")
            return False
    
    def delete_api_key(self, api_key):
        try:
            api_key.delete()
            logger.info(f"API key deleted: {api_key.name}")
            return True
        except Exception as e:
            logger.error(f"Error deleting API key: {e}")
            return False
    
    def log_usage(self, api_key, endpoint, method, status_code, response_time_ms,
                  ip_address=None, user_agent='', request_size=0, response_size=0,
                  error_message=''):
        try:
            usage_log = APIKeyUsageLog(
                api_key=api_key,
                endpoint=endpoint,
                method=method,
                status_code=status_code,
                response_time_ms=response_time_ms,
                ip_address=ip_address,
                user_agent=user_agent,
                request_size=request_size,
                response_size=response_size,
                error_message=error_message
            )
            usage_log.save()
            return usage_log
        except Exception as e:
            logger.error(f"Error logging API key usage: {e}")
            return None
    
    def get_usage_stats(self, api_key, start_date=None, end_date=None):
        from django.db.models import Count, Avg, Sum
        
        queryset = APIKeyUsageLog.objects.filter(api_key=api_key)
        
        if start_date:
            queryset = queryset.filter(timestamp__gte=start_date)
        if end_date:
            queryset = queryset.filter(timestamp__lte=end_date)
        
        stats = queryset.aggregate(
            total_requests=Count('id'),
            avg_response_time=Avg('response_time_ms'),
            total_request_size=Sum('request_size'),
            total_response_size=Sum('response_size')
        )
        
        return stats
    
    def get_user_api_keys(self, user, active_only=True):
        queryset = APIKey.objects.filter(user=user)
        
        if active_only:
            queryset = queryset.filter(is_active=True)
        
        return queryset
    
    def rotate_api_key(self, old_api_key):
        try:
            new_api_key = APIKey.objects.create(
                name=f"{old_api_key.name} (rotated)",
                user=old_api_key.user,
                key_type=old_api_key.key_type,
                rate_limit=old_api_key.rate_limit,
                expires_at=old_api_key.expires_at,
                allowed_ips=old_api_key.allowed_ips
            )
            
            permissions = APIKeyPermission.objects.filter(api_key=old_api_key)
            for perm in permissions:
                APIKeyPermission.objects.create(
                    api_key=new_api_key,
                    permission=perm.permission,
                    resource_id=perm.resource_id,
                    conditions=perm.conditions
                )
            
            self.revoke_api_key(old_api_key)
            
            logger.info(f"API key rotated: {old_api_key.name}")
            return new_api_key
        except Exception as e:
            logger.error(f"Error rotating API key: {e}")
            raise


api_key_service = APIKeyService()
