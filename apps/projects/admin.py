from django.contrib import admin
from .models import Project, Task, Comment, Attachment


class TaskInline(admin.TabularInline):
    model = Task
    extra = 0
    fields = ['title', 'status', 'priority', 'assigned_to', 'due_date']


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ['name', 'status', 'priority', 'owner', 'start_date', 'end_date', 'progress']
    list_filter = ['status', 'priority']
    search_fields = ['name', 'description']
    prepopulated_fields = {'slug': ('name',)}
    raw_id_fields = ['owner']
    filter_horizontal = ['members']
    inlines = [TaskInline]


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ['title', 'project', 'status', 'priority', 'assigned_to', 'due_date']
    list_filter = ['status', 'priority']
    search_fields = ['title', 'description']
    raw_id_fields = ['project', 'assigned_to', 'parent_task']


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ['task', 'author', 'content', 'created_at']
    list_filter = ['created_at']
    raw_id_fields = ['task', 'author']


@admin.register(Attachment)
class AttachmentAdmin(admin.ModelAdmin):
    list_display = ['filename', 'task', 'file_size', 'uploaded_by', 'created_at']
    raw_id_fields = ['task', 'uploaded_by']
