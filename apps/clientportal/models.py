from django.db import models
from django.conf import settings
from apps.core.models import BaseModel
import secrets


class ClientPortal(BaseModel):
    client = models.OneToOneField(
        'tenants.Client',
        on_delete=models.CASCADE,
        related_name='portal'
    )
    is_enabled = models.BooleanField(default=True)
    custom_domain = models.CharField(max_length=255, blank=True)
    logo = models.ImageField(upload_to='client_portal/logos/', null=True, blank=True)
    primary_color = models.CharField(max_length=7, default='#667eea')
    welcome_message = models.TextField(blank=True)
    footer_text = models.TextField(blank=True)
    custom_css = models.TextField(blank=True)
    settings = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"Portal for {self.client.name}"


class ClientUser(BaseModel):
    ROLE_CHOICES = [
        ('ADMIN', 'Admin'),
        ('MANAGER', 'Manager'),
        ('MEMBER', 'Member'),
        ('VIEWER', 'Viewer'),
    ]
    
    client = models.ForeignKey(
        'tenants.Client',
        on_delete=models.CASCADE,
        related_name='client_users'
    )
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='client_profile'
    )
    company_name = models.CharField(max_length=200, blank=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='MEMBER')
    avatar = models.ImageField(upload_to='client_portal/avatars/', null=True, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    department = models.CharField(max_length=100, blank=True)
    is_active = models.BooleanField(default=True)
    last_login = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} ({self.client.name})"


class ClientProject(BaseModel):
    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('ON_HOLD', 'On Hold'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
    ]
    
    client = models.ForeignKey(
        ClientUser,
        on_delete=models.CASCADE,
        related_name='client_projects'
    )
    project = models.ForeignKey(
        'projects.Project',
        on_delete=models.CASCADE,
        related_name='client_access'
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ACTIVE')
    visibility = models.CharField(max_length=20, choices=[
        ('FULL', 'Full Access'),
        ('LIMITED', 'Limited Access'),
        ('VIEW_ONLY', 'View Only'),
    ], default='VIEW_ONLY')
    access_permissions = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ['client', 'project']
    
    def __str__(self):
        return f"{self.client} - {self.project}"


class ClientInvoice(BaseModel):
    client = models.ForeignKey(
        ClientUser,
        on_delete=models.CASCADE,
        related_name='client_invoices'
    )
    invoice = models.ForeignKey(
        'billing.Invoice',
        on_delete=models.CASCADE,
        related_name='client_access'
    )
    is_visible = models.BooleanField(default=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['client', 'invoice']
    
    def __str__(self):
        return f"{self.client} - {self.invoice}"


class ClientMessage(BaseModel):
    PRIORITY_CHOICES = [
        ('LOW', 'Low'),
        ('MEDIUM', 'Medium'),
        ('HIGH', 'High'),
        ('URGENT', 'Urgent'),
    ]
    
    client = models.ForeignKey(
        ClientUser,
        on_delete=models.CASCADE,
        related_name='client_messages'
    )
    subject = models.CharField(max_length=200)
    message = models.TextField()
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='MEDIUM')
    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)
    reply_to = models.ForeignKey(
        'self',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='replies'
    )
    attachments = models.JSONField(default=list, blank=True)
    status = models.CharField(max_length=20, default='OPEN')
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='assigned_client_messages'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.client} - {self.subject}"


class ClientActivity(BaseModel):
    ACTION_CHOICES = [
        ('LOGIN', 'Login'),
        ('VIEW_PROJECT', 'View Project'),
        ('VIEW_INVOICE', 'View Invoice'),
        ('DOWNLOAD_FILE', 'Download File'),
        ('SUBMIT_FORM', 'Submit Form'),
        ('SEND_MESSAGE', 'Send Message'),
        ('UPDATE_PROFILE', 'Update Profile'),
    ]
    
    client = models.ForeignKey(
        ClientUser,
        on_delete=models.CASCADE,
        related_name='activities'
    )
    action = models.CharField(max_length=20, choices=ACTION_CHOICES)
    description = models.TextField(blank=True)
    resource_type = models.CharField(max_length=50, blank=True)
    resource_id = models.IntegerField(null=True, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'Client Activities'
    
    def __str__(self):
        return f"{self.client} - {self.action}"


class ClientInvitation(BaseModel):
    client = models.ForeignKey(
        'tenants.Client',
        on_delete=models.CASCADE,
        related_name='client_invitations'
    )
    email = models.EmailField()
    token = models.CharField(max_length=64, unique=True)
    invited_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='sent_client_invitations'
    )
    role = models.CharField(max_length=20, choices=ClientUser.ROLE_CHOICES, default='MEMBER')
    is_accepted = models.BooleanField(default=False)
    accepted_at = models.DateTimeField(null=True, blank=True)
    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Invitation to {self.email}"
    
    def save(self, *args, **kwargs):
        if not self.token:
            self.token = secrets.token_urlsafe(32)
        super().save(*args, **kwargs)
