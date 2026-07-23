from django.db import models
from django.conf import settings
from apps.core.models import BaseModel
import json


class AuditLog(BaseModel):
    ACTION_CHOICES = [
        ('CREATE', 'Create'),
        ('READ', 'Read'),
        ('UPDATE', 'Update'),
        ('DELETE', 'Delete'),
        ('LOGIN', 'Login'),
        ('LOGOUT', 'Logout'),
        ('EXPORT', 'Export'),
        ('IMPORT', 'Import'),
        ('PERMISSION_CHANGE', 'Permission Change'),
        ('SETTINGS_CHANGE', 'Settings Change'),
    ]
    
    RESOURCE_TYPES = [
        ('USER', 'User'),
        ('PROJECT', 'Project'),
        ('TASK', 'Task'),
        ('TENANT', 'Tenant'),
        ('SUBSCRIPTION', 'Subscription'),
        ('INVOICE', 'Invoice'),
        ('SETTINGS', 'Settings'),
        ('API_KEY', 'API Key'),
        ('REPORT', 'Report'),
        ('FILE', 'File'),
    ]
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='audit_logs'
    )
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    resource_type = models.CharField(max_length=20, choices=RESOURCE_TYPES)
    resource_id = models.CharField(max_length=100, blank=True)
    resource_name = models.CharField(max_length=255, blank=True)
    description = models.TextField()
    old_value = models.JSONField(null=True, blank=True)
    new_value = models.JSONField(null=True, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['user', 'timestamp']),
            models.Index(fields=['resource_type', 'resource_id']),
            models.Index(fields=['action', 'timestamp']),
        ]
    
    def __str__(self):
        return f"{self.user} - {self.action} {self.resource_type} - {self.timestamp}"
    
    def get_changes_display(self):
        if self.old_value and self.new_value:
            changes = []
            for key in self.new_value:
                if key in self.old_value:
                    if self.old_value[key] != self.new_value[key]:
                        changes.append({
                            'field': key,
                            'old': self.old_value[key],
                            'new': self.new_value[key]
                        })
            return changes
        return []


class AuditLogExport(BaseModel):
    EXPORT_FORMATS = [
        ('CSV', 'CSV'),
        ('JSON', 'JSON'),
        ('PDF', 'PDF'),
    ]
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='audit_exports'
    )
    format = models.CharField(max_length=10, choices=EXPORT_FORMATS)
    start_date = models.DateTimeField()
    end_date = models.DateTimeField()
    filters = models.JSONField(default=dict, blank=True)
    file_path = models.CharField(max_length=500, blank=True)
    status = models.CharField(max_length=20, choices=[
        ('PENDING', 'Pending'),
        ('PROCESSING', 'Processing'),
        ('COMPLETED', 'Completed'),
        ('FAILED', 'Failed'),
    ], default='PENDING')
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Audit export by {self.user.username} - {self.status}"


class AuditLogRetention(BaseModel):
    resource_type = models.CharField(max_length=20, choices=AuditLog.RESOURCE_TYPES, unique=True)
    retention_days = models.IntegerField(default=365)
    auto_delete = models.BooleanField(default=False)
    last_cleanup = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name_plural = 'Audit Log Retentions'
    
    def __str__(self):
        return f"{self.resource_type} - {self.retention_days} days"
