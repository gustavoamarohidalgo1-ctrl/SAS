from django.db import models
from django.conf import settings
from apps.core.models import BaseModel
import json


class FormTemplate(BaseModel):
    CATEGORY_CHOICES = [
        ('SURVEY', 'Survey'),
        ('FEEDBACK', 'Feedback'),
        ('APPLICATION', 'Application'),
        ('REGISTRATION', 'Registration'),
        ('ORDER', 'Order'),
        ('CONTACT', 'Contact'),
        ('CUSTOM', 'Custom'),
    ]
    
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='CUSTOM')
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='form_templates'
    )
    schema = models.JSONField(default=dict)
    styling = models.JSONField(default=dict, blank=True)
    settings = models.JSONField(default=dict, blank=True)
    is_public = models.BooleanField(default=False)
    submission_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-updated_at']
    
    def __str__(self):
        return self.name
    
    @property
    def field_count(self):
        return len(self.schema.get('fields', []))


class FormField(BaseModel):
    FIELD_TYPES = [
        ('TEXT', 'Text Input'),
        ('TEXTAREA', 'Text Area'),
        ('EMAIL', 'Email'),
        ('NUMBER', 'Number'),
        ('PHONE', 'Phone'),
        ('URL', 'URL'),
        ('DATE', 'Date'),
        ('TIME', 'Time'),
        ('DATETIME', 'DateTime'),
        ('SELECT', 'Select'),
        ('MULTI_SELECT', 'Multi Select'),
        ('RADIO', 'Radio'),
        ('CHECKBOX', 'Checkbox'),
        ('FILE', 'File Upload'),
        ('IMAGE', 'Image Upload'),
        ('RATING', 'Rating'),
        ('SLIDER', 'Slider'),
        ('SIGNATURE', 'Signature'),
        ('LOCATION', 'Location'),
        ('HIDDEN', 'Hidden'),
        ('HEADING', 'Heading'),
        ('PARAGRAPH', 'Paragraph'),
        ('DIVIDER', 'Divider'),
        ('CAPTCHA', 'Captcha'),
    ]
    
    template = models.ForeignKey(
        FormTemplate,
        on_delete=models.CASCADE,
        related_name='fields'
    )
    field_type = models.CharField(max_length=20, choices=FIELD_TYPES)
    name = models.CharField(max_length=100)
    label = models.CharField(max_length=200)
    placeholder = models.CharField(max_length=200, blank=True)
    help_text = models.CharField(max_length=500, blank=True)
    is_required = models.BooleanField(default=False)
    is_readonly = models.BooleanField(default=False)
    is_hidden = models.BooleanField(default=False)
    default_value = models.JSONField(null=True, blank=True)
    options = models.JSONField(default=list, blank=True)
    validation = models.JSONField(default=dict, blank=True)
    styling = models.JSONField(default=dict, blank=True)
    order = models.IntegerField(default=0)
    group = models.CharField(max_length=100, blank=True)
    conditional_logic = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['order', 'created_at']
    
    def __str__(self):
        return f"{self.template.name} - {self.label}"


class Form(BaseModel):
    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
        ('PUBLISHED', 'Published'),
        ('CLOSED', 'Closed'),
        ('ARCHIVED', 'Archived'),
    ]
    
    template = models.ForeignKey(
        FormTemplate,
        on_delete=models.CASCADE,
        related_name='forms'
    )
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='DRAFT')
    slug = models.SlugField(unique=True)
    custom_css = models.TextField(blank=True)
    custom_js = models.TextField(blank=True)
    redirect_url = models.URLField(blank=True)
    confirmation_message = models.TextField(blank=True)
    email_notifications = models.JSONField(default=list, blank=True)
    submit_button_text = models.CharField(max_length=50, default='Submit')
    is_multistep = models.BooleanField(default=False)
    steps_config = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-updated_at']
    
    def __str__(self):
        return self.title


class FormSubmission(BaseModel):
    form = models.ForeignKey(
        Form,
        on_delete=models.CASCADE,
        related_name='submissions'
    )
    data = models.JSONField(default=dict)
    files = models.JSONField(default=list, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)
    read_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='read_form_submissions'
    )
    notes = models.TextField(blank=True)
    status = models.CharField(max_length=20, default='NEW')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Submission {self.id} - {self.form.title}"


class FormAnalytics(BaseModel):
    form = models.OneToOneField(
        Form,
        on_delete=models.CASCADE,
        related_name='analytics'
    )
    total_views = models.IntegerField(default=0)
    total_submissions = models.IntegerField(default=0)
    conversion_rate = models.FloatField(default=0)
    average_completion_time = models.IntegerField(default=0)
    bounce_rate = models.FloatField(default=0)
    field_completion_rates = models.JSONField(default=dict, blank=True)
    device_breakdown = models.JSONField(default=dict, blank=True)
    source_breakdown = models.JSONField(default=dict, blank=True)
    last_updated = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"Analytics for {self.form.title}"
    
    def update_analytics(self):
        submissions = self.form.submissions.count()
        views = self.total_views
        
        if views > 0:
            self.conversion_rate = (submissions / views) * 100
        
        self.save(update_fields=['total_submissions', 'conversion_rate'])
