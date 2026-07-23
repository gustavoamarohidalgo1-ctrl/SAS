from django.db import models
from django.conf import settings
from apps.core.models import BaseModel


class Report(BaseModel):
    REPORT_TYPES = [
        ('PROJECT_SUMMARY', 'Project Summary'),
        ('TASK_ANALYTICS', 'Task Analytics'),
        ('USER_ACTIVITY', 'User Activity'),
        ('BILLING_SUMMARY', 'Billing Summary'),
        ('TIME_TRACKING', 'Time Tracking'),
        ('CUSTOM', 'Custom Report'),
    ]
    
    EXPORT_FORMATS = [
        ('PDF', 'PDF'),
        ('CSV', 'CSV'),
        ('EXCEL', 'Excel'),
        ('JSON', 'JSON'),
    ]
    
    name = models.CharField(max_length=200)
    report_type = models.CharField(max_length=20, choices=REPORT_TYPES)
    description = models.TextField(blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='created_reports'
    )
    parameters = models.JSONField(default=dict)
    schedule_cron = models.CharField(max_length=100, blank=True)
    is_scheduled = models.BooleanField(default=False)
    last_generated = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.name} ({self.report_type})"


class ReportExecution(BaseModel):
    report = models.ForeignKey(
        Report,
        on_delete=models.CASCADE,
        related_name='executions'
    )
    status = models.CharField(max_length=20, choices=[
        ('PENDING', 'Pending'),
        ('RUNNING', 'Running'),
        ('COMPLETED', 'Completed'),
        ('FAILED', 'Failed'),
    ])
    format = models.CharField(max_length=10, choices=Report.EXPORT_FORMATS)
    file_path = models.CharField(max_length=500, blank=True)
    file_size = models.IntegerField(null=True, blank=True)
    error_message = models.TextField(blank=True)
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        ordering = ['-started_at']
    
    def __str__(self):
        return f"Execution {self.id} - {self.status}"


class Dashboard(BaseModel):
    name = models.CharField(max_length=200)
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='dashboards'
    )
    is_default = models.BooleanField(default=False)
    layout = models.JSONField(default=list)
    filters = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-is_default', 'name']
    
    def __str__(self):
        return self.name


class Widget(BaseModel):
    WIDGET_TYPES = [
        ('CHART', 'Chart'),
        ('TABLE', 'Table'),
        ('METRIC', 'Metric'),
        ('LIST', 'List'),
        ('CALENDAR', 'Calendar'),
        ('GANTT', 'Gantt Chart'),
    ]
    
    dashboard = models.ForeignKey(
        Dashboard,
        on_delete=models.CASCADE,
        related_name='widgets'
    )
    widget_type = models.CharField(max_length=20, choices=WIDGET_TYPES)
    title = models.CharField(max_length=200)
    config = models.JSONField(default=dict)
    data_source = models.CharField(max_length=100)
    position_x = models.IntegerField(default=0)
    position_y = models.IntegerField(default=0)
    width = models.IntegerField(default=6)
    height = models.IntegerField(default=4)
    refresh_interval = models.IntegerField(default=300)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['position_y', 'position_x']
    
    def __str__(self):
        return f"{self.title} ({self.widget_type})"


class Metric(BaseModel):
    METRIC_TYPES = [
        ('COUNTER', 'Counter'),
        ('GAUGE', 'Gauge'),
        ('HISTOGRAM', 'Histogram'),
        ('SUMMARY', 'Summary'),
    ]
    
    name = models.CharField(max_length=100)
    metric_type = models.CharField(max_length=20, choices=METRIC_TYPES)
    value = models.FloatField()
    unit = models.CharField(max_length=50, blank=True)
    labels = models.JSONField(default=dict)
    recorded_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-recorded_at']
        indexes = [
            models.Index(fields=['name', 'recorded_at']),
        ]
    
    def __str__(self):
        return f"{self.name}: {self.value} {self.unit}"
