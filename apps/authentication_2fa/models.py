from django.db import models
from django.conf import settings
from apps.core.models import BaseModel
import pyotp
import qrcode
import io
import base64


class TwoFactorAuth(BaseModel):
    METHOD_CHOICES = [
        ('TOTP', 'Time-based One-Time Password'),
        ('SMS', 'SMS Code'),
        ('EMAIL', 'Email Code'),
        ('BACKUP_CODES', 'Backup Codes'),
    ]
    
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='two_factor_auth'
    )
    is_enabled = models.BooleanField(default=False)
    method = models.CharField(max_length=20, choices=METHOD_CHOICES, default='TOTP')
    secret_key = models.CharField(max_length=32, blank=True)
    backup_codes = models.JSONField(default=list, blank=True)
    phone_number = models.CharField(max_length=20, blank=True)
    last_verified = models.DateTimeField(null=True, blank=True)
    failed_attempts = models.IntegerField(default=0)
    locked_until = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Two Factor Authentication'
        verbose_name_plural = 'Two Factor Authentications'
    
    def __str__(self):
        return f"2FA for {self.user.username}"
    
    def generate_secret(self):
        self.secret_key = pyotp.random_base32()
        self.save(update_fields=['secret_key'])
        return self.secret_key
    
    def get_totp_uri(self):
        if not self.secret_key:
            self.generate_secret()
        
        totp = pyotp.TOTP(self.secret_key)
        return totp.provisioning_uri(
            name=self.user.email,
            issuer_name='SaaS Platform'
        )
    
    def get_qr_code(self):
        uri = self.get_totp_uri()
        qr = qrcode.QRCode(version=1, box_size=10, border=5)
        qr.add_data(uri)
        qr.make(fit=True)
        
        img = qr.make_image(fill_color="black", back_color="white")
        buffer = io.BytesIO()
        img.save(buffer, format='PNG')
        
        return base64.b64encode(buffer.getvalue()).decode()
    
    def verify_totp(self, code):
        if not self.secret_key:
            return False
        
        totp = pyotp.TOTP(self.secret_key)
        return totp.verify(code, valid_window=1)
    
    def generate_backup_codes(self, count=10):
        import secrets
        codes = [secrets.token_hex(4).upper() for _ in range(count)]
        self.backup_codes = codes
        self.save(update_fields=['backup_codes'])
        return codes
    
    def verify_backup_code(self, code):
        code = code.upper()
        if code in self.backup_codes:
            self.backup_codes.remove(code)
            self.save(update_fields=['backup_codes'])
            return True
        return False
    
    def enable(self):
        self.is_enabled = True
        self.generate_backup_codes()
        self.save(update_fields=['is_enabled', 'backup_codes'])
    
    def disable(self):
        self.is_enabled = False
        self.save(update_fields=['is_enabled'])
    
    def increment_failed_attempts(self):
        self.failed_attempts += 1
        if self.failed_attempts >= 5:
            from django.utils import timezone
            from datetime import timedelta
            self.locked_until = timezone.now() + timedelta(minutes=15)
        self.save(update_fields=['failed_attempts', 'locked_until'])
    
    def reset_failed_attempts(self):
        self.failed_attempts = 0
        self.locked_until = None
        self.save(update_fields=['failed_attempts', 'locked_until'])
    
    def is_locked(self):
        from django.utils import timezone
        if self.locked_until and self.locked_until > timezone.now():
            return True
        return False


class TwoFactorCode(BaseModel):
    PURPOSE_CHOICES = [
        ('LOGIN', 'Login'),
        ('VERIFY', 'Verification'),
        ('RESET', 'Password Reset'),
        ('DISABLE_2FA', 'Disable 2FA'),
    ]
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='two_factor_codes'
    )
    code = models.CharField(max_length=6)
    purpose = models.CharField(max_length=20, choices=PURPOSE_CHOICES)
    is_used = models.BooleanField(default=False)
    expires_at = models.DateTimeField()
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"2FA Code for {self.user.username} ({self.purpose})"
    
    @classmethod
    def generate_code(cls, user, purpose, ip_address=None, user_agent=''):
        import random
        from django.utils import timezone
        from datetime import timedelta
        
        code = ''.join([str(random.randint(0, 9)) for _ in range(6)])
        
        expiry_minutes = 10
        if purpose == 'LOGIN':
            expiry_minutes = 5
        
        return cls.objects.create(
            user=user,
            code=code,
            purpose=purpose,
            expires_at=timezone.now() + timedelta(minutes=expiry_minutes),
            ip_address=ip_address,
            user_agent=user_agent
        )
    
    def verify(self, code):
        from django.utils import timezone
        
        if self.is_used:
            return False, 'Code already used'
        
        if self.expires_at < timezone.now():
            return False, 'Code expired'
        
        if self.code != code:
            return False, 'Invalid code'
        
        self.is_used = True
        self.save(update_fields=['is_used'])
        
        return True, 'Code verified'


class LoginActivity(BaseModel):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='login_activities'
    )
    ip_address = models.GenericIPAddressField()
    user_agent = models.TextField()
    device_info = models.JSONField(default=dict, blank=True)
    location = models.JSONField(default=dict, blank=True)
    is_suspicious = models.BooleanField(default=False)
    requires_2fa = models.BooleanField(default=False)
    login_successful = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'Login Activities'
    
    def __str__(self):
        return f"{self.user.username} - {self.ip_address} - {self.created_at}"
