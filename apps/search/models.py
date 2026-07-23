from django.db import models
from django.conf import settings
from apps.core.models import BaseModel


class SearchIndex(BaseModel):
    INDEX_TYPES = [
        ('PROJECT', 'Project'),
        ('TASK', 'Task'),
        ('USER', 'User'),
        ('DOCUMENT', 'Document'),
        ('COMMENT', 'Comment'),
    ]
    
    index_name = models.CharField(max_length=100, unique=True)
    index_type = models.CharField(max_length=20, choices=INDEX_TYPES)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    last_synced = models.DateTimeField(null=True, blank=True)
    document_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['index_name']
    
    def __str__(self):
        return f"{self.index_name} ({self.index_type})"


class SearchQuery(BaseModel):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='search_queries'
    )
    query = models.CharField(max_length=500)
    index_name = models.CharField(max_length=100)
    results_count = models.IntegerField(default=0)
    execution_time_ms = models.IntegerField(default=0)
    filters = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'Search Queries'
    
    def __str__(self):
        return f"{self.user.username}: {self.query}"


class SearchSuggestion(BaseModel):
    query = models.CharField(max_length=200)
    suggestion = models.CharField(max_length=200)
    score = models.FloatField(default=0)
    click_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-score', '-click_count']
    
    def __str__(self):
        return f"{self.query} -> {self.suggestion}"
