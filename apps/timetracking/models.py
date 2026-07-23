from django.db import models
from django.conf import settings
from django.utils import timezone
from apps.core.models import BaseModel
from datetime import timedelta


class TimeEntry(BaseModel):
    BILLING_TYPES = [
        ('BILLABLE', 'Billable'),
        ('NON_BILLABLE', 'Non-billable'),
        ('FIXED', 'Fixed Price'),
    ]
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='time_entries'
    )
    project = models.ForeignKey(
        'projects.Project',
        on_delete=models.CASCADE,
        related_name='time_entries'
    )
    task = models.ForeignKey(
        'projects.Task',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='time_entries'
    )
    description = models.TextField(blank=True)
    start_time = models.DateTimeField()
    end_time = models.DateTimeField(null=True, blank=True)
    duration = models.DurationField(default=timedelta)
    is_running = models.BooleanField(default=False)
    billing_type = models.CharField(max_length=20, choices=BILLING_TYPES, default='BILLABLE')
    hourly_rate = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    tags = models.JSONField(default=list, blank=True)
    is_approved = models.BooleanField(default=False)
    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='approved_time_entries'
    )
    approved_at = models.DateTimeField(null=True, blank=True)
    invoice = models.ForeignKey(
        'billing.Invoice',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='time_entries'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-start_time']
    
    def __str__(self):
        return f"{self.user.username} - {self.project.name} - {self.duration}"
    
    def save(self, *args, **kwargs):
        if self.end_time and self.start_time:
            self.duration = self.end_time - self.start_time
        
        if self.hourly_rate and self.duration:
            hours = self.duration.total_seconds() / 3600
            self.total_amount = self.hourly_rate * hours
        
        super().save(*args, **kwargs)
    
    def start(self):
        self.start_time = timezone.now()
        self.is_running = True
        self.save(update_fields=['start_time', 'is_running'])
    
    def stop(self):
        self.end_time = timezone.now()
        self.is_running = False
        self.duration = self.end_time - self.start_time
        self.save(update_fields=['end_time', 'is_running', 'duration'])
    
    @property
    def formatted_duration(self):
        total_seconds = int(self.duration.total_seconds())
        hours = total_seconds // 3600
        minutes = (total_seconds % 3600) // 60
        seconds = total_seconds % 60
        return f"{hours:02d}:{minutes:02d}:{seconds:02d}"


class TimeEntryManual(BaseModel):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='manual_time_entries'
    )
    project = models.ForeignKey(
        'projects.Project',
        on_delete=models.CASCADE,
        related_name='manual_time_entries'
    )
    task = models.ForeignKey(
        'projects.Task',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='manual_time_entries'
    )
    date = models.DateField()
    hours = models.DecimalField(max_digits=5, decimal_places=2)
    description = models.TextField(blank=True)
    billing_type = models.CharField(max_length=20, choices=TimeEntry.BILLING_TYPES, default='BILLABLE')
    is_approved = models.BooleanField(default=False)
    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='approved_manual_time_entries'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-date']
    
    def __str__(self):
        return f"{self.user.username} - {self.date} - {self.hours}h"


class TimeReport(BaseModel):
    REPORT_TYPES = [
        ('USER', 'User Report'),
        ('PROJECT', 'Project Report'),
        ('TEAM', 'Team Report'),
        ('CLIENT', 'Client Report'),
        ('BILLING', 'Billing Report'),
    ]
    
    name = models.CharField(max_length=200)
    report_type = models.CharField(max_length=20, choices=REPORT_TYPES)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='time_reports'
    )
    date_from = models.DateField()
    date_to = models.DateField()
    filters = models.JSONField(default=dict, blank=True)
    results = models.JSONField(default=dict, blank=True)
    is_scheduled = models.BooleanField(default=False)
    schedule_frequency = models.CharField(max_length=20, blank=True)
    last_generated = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return self.name


class TimerPreset(BaseModel):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='timer_presets'
    )
    name = models.CharField(max_length=100)
    project = models.ForeignKey(
        'projects.Project',
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )
    task = models.ForeignKey(
        'projects.Task',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    description = models.TextField(blank=True)
    tags = models.JSONField(default=list, blank=True)
    billing_type = models.CharField(max_length=20, choices=TimeEntry.BILLING_TYPES, default='BILLABLE')
    usage_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-usage_count', 'name']
    
    def __str__(self):
        return self.name
