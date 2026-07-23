from django.db import models
from django.conf import settings
from apps.core.models import BaseModel
import json


class Workflow(BaseModel):
    TRIGGER_TYPES = [
        ('MANUAL', 'Manual'),
        ('SCHEDULED', 'Scheduled'),
        ('EVENT', 'Event-based'),
        ('WEBHOOK', 'Webhook'),
    ]
    
    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
        ('ACTIVE', 'Active'),
        ('PAUSED', 'Paused'),
        ('ARCHIVED', 'Archived'),
    ]
    
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    trigger_type = models.CharField(max_length=20, choices=TRIGGER_TYPES, default='MANUAL')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='DRAFT')
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='created_workflows'
    )
    trigger_config = models.JSONField(default=dict, blank=True)
    variables = models.JSONField(default=dict, blank=True)
    tags = models.JSONField(default=list, blank=True)
    execution_count = models.IntegerField(default=0)
    last_executed = models.DateTimeField(null=True, blank=True)
    is_template = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-updated_at']
    
    def __str__(self):
        return self.name


class WorkflowNode(BaseModel):
    NODE_TYPES = [
        ('ACTION', 'Action'),
        ('CONDITION', 'Condition'),
        ('LOOP', 'Loop'),
        ('DELAY', 'Delay'),
        ('NOTIFICATION', 'Notification'),
        ('HTTP_REQUEST', 'HTTP Request'),
        ('DATA_TRANSFORM', 'Data Transform'),
        ('APPROVAL', 'Approval'),
        ('BRANCH', 'Branch'),
        ('MERGE', 'Merge'),
        ('START', 'Start'),
        ('END', 'End'),
    ]
    
    workflow = models.ForeignKey(
        Workflow,
        on_delete=models.CASCADE,
        related_name='nodes'
    )
    node_type = models.CharField(max_length=20, choices=NODE_TYPES)
    name = models.CharField(max_length=200)
    position_x = models.FloatField(default=0)
    position_y = models.FloatField(default=0)
    config = models.JSONField(default=dict, blank=True)
    description = models.TextField(blank=True)
    timeout_seconds = models.IntegerField(default=300)
    retry_count = models.IntegerField(default=3)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['position_y', 'position_x']
    
    def __str__(self):
        return f"{self.workflow.name} - {self.name}"


class WorkflowEdge(BaseModel):
    workflow = models.ForeignKey(
        Workflow,
        on_delete=models.CASCADE,
        related_name='edges'
    )
    source_node = models.ForeignKey(
        WorkflowNode,
        on_delete=models.CASCADE,
        related_name='outgoing_edges'
    )
    target_node = models.ForeignKey(
        WorkflowNode,
        on_delete=models.CASCADE,
        related_name='incoming_edges'
    )
    condition = models.JSONField(default=dict, blank=True)
    label = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['workflow', 'source_node', 'target_node']
    
    def __str__(self):
        return f"{self.source_node.name} -> {self.target_node.name}"


class WorkflowExecution(BaseModel):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('RUNNING', 'Running'),
        ('COMPLETED', 'Completed'),
        ('FAILED', 'Failed'),
        ('CANCELLED', 'Cancelled'),
        ('PAUSED', 'Paused'),
    ]
    
    workflow = models.ForeignKey(
        Workflow,
        on_delete=models.CASCADE,
        related_name='executions'
    )
    triggered_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='workflow_executions'
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    input_data = models.JSONField(default=dict, blank=True)
    output_data = models.JSONField(default=dict, blank=True)
    error_message = models.TextField(blank=True)
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    duration_ms = models.IntegerField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.workflow.name} - {self.status} ({self.id})"


class WorkflowNodeExecution(BaseModel):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('RUNNING', 'Running'),
        ('COMPLETED', 'Completed'),
        ('FAILED', 'Failed'),
        ('SKIPPED', 'Skipped'),
    ]
    
    execution = models.ForeignKey(
        WorkflowExecution,
        on_delete=models.CASCADE,
        related_name='node_executions'
    )
    node = models.ForeignKey(
        WorkflowNode,
        on_delete=models.CASCADE,
        related_name='executions'
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    input_data = models.JSONField(default=dict, blank=True)
    output_data = models.JSONField(default=dict, blank=True)
    error_message = models.TextField(blank=True)
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    duration_ms = models.IntegerField(null=True, blank=True)
    retry_attempt = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['created_at']
    
    def __str__(self):
        return f"{self.node.name} - {self.status}"


class WorkflowTemplate(BaseModel):
    CATEGORY_CHOICES = [
        ('ONBOARDING', 'Onboarding'),
        ('APPROVAL', 'Approval'),
        ('NOTIFICATION', 'Notification'),
        ('INTEGRATION', 'Integration'),
        ('AUTOMATION', 'Automation'),
        ('CUSTOM', 'Custom'),
    ]
    
    name = models.CharField(max_length=200)
    description = models.TextField()
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='CUSTOM')
    workflow_data = models.JSONField(default=dict)
    thumbnail = models.ImageField(upload_to='workflow_templates/', null=True, blank=True)
    usage_count = models.IntegerField(default=0)
    is_official = models.BooleanField(default=False)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='workflow_templates'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-usage_count', 'name']
    
    def __str__(self):
        return self.name


class WorkflowSchedule(BaseModel):
    FREQUENCY_CHOICES = [
        ('ONCE', 'Once'),
        ('HOURLY', 'Hourly'),
        ('DAILY', 'Daily'),
        ('WEEKLY', 'Weekly'),
        ('MONTHLY', 'Monthly'),
        ('CUSTOM', 'Custom'),
    ]
    
    workflow = models.OneToOneField(
        Workflow,
        on_delete=models.CASCADE,
        related_name='schedule'
    )
    frequency = models.CharField(max_length=20, choices=FREQUENCY_CHOICES, default='DAILY')
    cron_expression = models.CharField(max_length=100, blank=True)
    next_run = models.DateTimeField(null=True, blank=True)
    last_run = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    max_executions = models.IntegerField(null=True, blank=True)
    execution_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.workflow.name} - {self.frequency}"
