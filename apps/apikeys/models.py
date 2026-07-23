from django.db import models
from django.conf import settings
from apps.core.models import BaseModel
import secrets
import hashlib


class APIKey(BaseModel):
    KEY_TYPES = [
        ('FULL_ACCESS', 'Full Access'),
        ('READ_ONLY', 'Read Only'),
        ('WRITE_ONLY', 'Write Only'),
        ('CUSTOM', 'Custom'),
    ]
    
    name = models.CharField(max_length=100)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='api_keys'
    )
    key_type = models.CharField(max_length=20, choices=KEY_TYPES, default='FULL_ACCESS')
    key_hash = models.CharField(max_length=255, unique=True)
    key_prefix = models.CharField(max_length=10)
    is_active = models.BooleanField(default=True)
    permissions = models.JSONField(default=list, blank=True)
    rate_limit = models.IntegerField(default=1000)
    expires_at = models.DateTimeField(null=True, blank=True)
    last_used_at = models.DateTimeField(null=True, blank=True)
    usage_count = models.IntegerField(default=0)
    allowed_ips = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.name} ({self.key_prefix}...)"
    
    def save(self, *args, **kwargs):
        if not self.key_hash:
            key = secrets.token_urlsafe(32)
            self.key_hash = hashlib.sha256(key.encode()).hexdigest()
            self.key_prefix = key[:8]
        super().save(*args, **kwargs)
    
    def verify_key(self, key):
        key_hash = hashlib.sha256(key.encode()).hexdigest()
        return key_hash == self.key_hash
    
    def increment_usage(self):
        from django.utils import timezone
        self.usage_count += 1
        self.last_used_at = timezone.now()
        self.save(update_fields=['usage_count', 'last_used_at'])


class APIKeyPermission(BaseModel):
    PERMISSION_CHOICES = [
        ('projects.read', 'Read Projects'),
        ('projects.write', 'Write Projects'),
        ('tasks.read', 'Read Tasks'),
        ('tasks.write', 'Write Tasks'),
        ('users.read', 'Read Users'),
        ('users.write', 'Write Users'),
        ('billing.read', 'Read Billing'),
        ('analytics.read', 'Read Analytics'),
        ('settings.read', 'Read Settings'),
        ('settings.write', 'Write Settings'),
    ]
    
    api_key = models.ForeignKey(
        APIKey,
        on_delete=models.CASCADE,
        related_name='key_permissions'
    )
    permission = models.CharField(max_length=50, choices=PERMISSION_CHOICES)
    resource_id = models.CharField(max_length=100, blank=True)
    conditions = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['api_key', 'permission', 'resource_id']
        ordering = ['permission']
    
    def __str__(self):
        return f"{self.api_key.name} - {self.permission}"


class APIKeyUsageLog(BaseModel):
    api_key = models.ForeignKey(
        APIKey,
        on_delete=models.CASCADE,
        related_name='usage_logs'
    )
    endpoint = models.CharField(max_length=255)
    method = models.CharField(max_length=10)
    status_code = models.IntegerField()
    response_time_ms = models.IntegerField(default=0)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    request_size = models.IntegerField(default=0)
    response_size = models.IntegerField(default=0)
    error_message = models.TextField(blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['api_key', 'timestamp']),
            models.Index(fields=['endpoint', 'timestamp']),
        ]
    
    def __str__(self):
        return f"{self.api_key.name} - {self.method} {self.endpoint}"


class APIKeyRateLimit(BaseModel):
    api_key = models.OneToOneField(
        APIKey,
        on_delete=models.CASCADE,
        related_name='rate_limit_obj'
    )
    requests_per_minute = models.IntegerField(default=60)
    requests_per_hour = models.IntegerField(default=1000)
    requests_per_day = models.IntegerField(default=10000)
    current_minute_count = models.IntegerField(default=0)
    current_hour_count = models.IntegerField(default=0)
    current_day_count = models.IntegerField(default=0)
    last_reset_minute = models.DateTimeField(null=True, blank=True)
    last_reset_hour = models.DateTimeField(null=True, blank=True)
    last_reset_day = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name_plural = 'API Key Rate Limits'
    
    def __str__(self):
        return f"{self.api_key.name} - Rate Limit"
    
    def check_rate_limit(self):
        from django.utils import timezone
        now = timezone.now()
        
        if self.last_reset_minute and (now - self.last_reset_minute).seconds >= 60:
            self.current_minute_count = 0
            self.last_reset_minute = now
        
        if self.last_reset_hour and (now - self.last_reset_hour).seconds >= 3600:
            self.current_hour_count = 0
            self.last_reset_hour = now
        
        if self.last_reset_day and (now - self.last_reset_day).days >= 1:
            self.current_day_count = 0
            self.last_reset_day = now
        
        self.save()
        
        if self.current_minute_count >= self.requests_per_minute:
            return False, 'Minute rate limit exceeded'
        if self.current_hour_count >= self.requests_per_hour:
            return False, 'Hour rate limit exceeded'
        if self.current_day_count >= self.requests_per_day:
            return False, 'Day rate limit exceeded'
        
        return True, None
    
    def increment(self):
        from django.utils import timezone
        now = timezone.now()
        
        if not self.last_reset_minute:
            self.last_reset_minute = now
        if not self.last_reset_hour:
            self.last_reset_hour = now
        if not self.last_reset_day:
            self.last_reset_day = now
        
        self.current_minute_count += 1
        self.current_hour_count += 1
        self.current_day_count += 1
        
        self.save()
