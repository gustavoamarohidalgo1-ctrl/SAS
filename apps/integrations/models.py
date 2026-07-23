from django.db import models
from django.conf import settings
from apps.core.models import BaseModel
import hashlib
import hmac
import json


class Webhook(BaseModel):
    EVENT_CHOICES = [
        ('PROJECT_CREATED', 'Project Created'),
        ('PROJECT_UPDATED', 'Project Updated'),
        ('PROJECT_DELETED', 'Project Deleted'),
        ('TASK_CREATED', 'Task Created'),
        ('TASK_UPDATED', 'Task Updated'),
        ('TASK_COMPLETED', 'Task Completed'),
        ('TASK_DELETED', 'Task Deleted'),
        ('USER_CREATED', 'User Created'),
        ('USER_UPDATED', 'User Updated'),
        ('USER_DELETED', 'User Deleted'),
        ('COMMENT_CREATED', 'Comment Created'),
        ('INVOICE_CREATED', 'Invoice Created'),
        ('INVOICE_PAID', 'Invoice Paid'),
        ('SUBSCRIPTION_UPDATED', 'Subscription Updated'),
        ('PAYMENT_RECEIVED', 'Payment Received'),
        ('WORKFLOW_COMPLETED', 'Workflow Completed'),
        ('WORKFLOW_FAILED', 'Workflow Failed'),
        ('CUSTOM', 'Custom Event'),
    ]
    
    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('INACTIVE', 'Inactive'),
        ('FAILED', 'Failed'),
    ]
    
    name = models.CharField(max_length=200)
    url = models.URLField()
    events = models.JSONField(default=list)
    secret = models.CharField(max_length=255, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ACTIVE')
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='created_webhooks'
    )
    headers = models.JSONField(default=dict, blank=True)
    retry_count = models.IntegerField(default=3)
    timeout_seconds = models.IntegerField(default=30)
    is_active = models.BooleanField(default=True)
    last_triggered = models.DateTimeField(null=True, blank=True)
    last_status_code = models.IntegerField(null=True, blank=True)
    last_response = models.TextField(blank=True)
    failure_count = models.IntegerField(default=0)
    success_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return self.name
    
    def save(self, *args, **kwargs):
        if not self.secret:
            import secrets
            self.secret = secrets.token_hex(32)
        super().save(*args, **kwargs)
    
    def generate_signature(self, payload):
        return hmac.new(
            self.secret.encode(),
            json.dumps(payload).encode(),
            hashlib.sha256
        ).hexdigest()
    
    def verify_signature(self, payload, signature):
        expected_signature = self.generate_signature(payload)
        return hmac.compare_digest(expected_signature, signature)
    
    def matches_event(self, event_type):
        return event_type in self.events or '*' in self.events


class WebhookDelivery(BaseModel):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('SUCCESS', 'Success'),
        ('FAILED', 'Failed'),
        ('RETRYING', 'Retrying'),
    ]
    
    webhook = models.ForeignKey(
        Webhook,
        on_delete=models.CASCADE,
        related_name='deliveries'
    )
    event_type = models.CharField(max_length=50)
    payload = models.JSONField(default=dict)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    status_code = models.IntegerField(null=True, blank=True)
    response_body = models.TextField(blank=True)
    error_message = models.TextField(blank=True)
    attempt_number = models.IntegerField(default=1)
    max_attempts = models.IntegerField(default=3)
    next_retry_at = models.DateTimeField(null=True, blank=True)
    duration_ms = models.IntegerField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.webhook.name} - {self.event_type} - {self.status}"


class WebhookLog(BaseModel):
    webhook = models.ForeignKey(
        Webhook,
        on_delete=models.CASCADE,
        related_name='logs'
    )
    delivery = models.ForeignKey(
        WebhookDelivery,
        on_delete=models.CASCADE,
        related_name='logs',
        null=True,
        blank=True
    )
    event_type = models.CharField(max_length=50)
    request_method = models.CharField(max_length=10)
    request_url = models.URLField()
    request_headers = models.JSONField(default=dict)
    request_body = models.JSONField(default=dict)
    response_status_code = models.IntegerField(null=True, blank=True)
    response_body = models.TextField(blank=True)
    response_headers = models.JSONField(default=dict, blank=True)
    duration_ms = models.IntegerField(null=True, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'Webhook Logs'
    
    def __str__(self):
        return f"{self.webhook.name} - {self.event_type}"


class WebhookSubscription(BaseModel):
    webhook = models.ForeignKey(
        Webhook,
        on_delete=models.CASCADE,
        related_name='subscriptions'
    )
    event_type = models.CharField(max_length=50)
    is_active = models.BooleanField(default=True)
    filters = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['webhook', 'event_type']
    
    def __str__(self):
        return f"{self.webhook.name} - {self.event_type}"
