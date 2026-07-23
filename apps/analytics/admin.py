from django.contrib import admin
from .models import Report, ReportExecution, Dashboard, Widget, Metric


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ['name', 'report_type', 'created_by', 'is_scheduled', 'last_generated']
    list_filter = ['report_type', 'is_scheduled']
    search_fields = ['name', 'description']
    raw_id_fields = ['created_by']


@admin.register(ReportExecution)
class ReportExecutionAdmin(admin.ModelAdmin):
    list_display = ['report', 'status', 'format', 'file_size', 'started_at', 'completed_at']
    list_filter = ['status', 'format']
    raw_id_fields = ['report']


@admin.register(Dashboard)
class DashboardAdmin(admin.ModelAdmin):
    list_display = ['name', 'owner', 'is_default', 'created_at']
    list_filter = ['is_default']
    search_fields = ['name']
    raw_id_fields = ['owner']


@admin.register(Widget)
class WidgetAdmin(admin.ModelAdmin):
    list_display = ['title', 'dashboard', 'widget_type', 'position_x', 'position_y']
    list_filter = ['widget_type']
    raw_id_fields = ['dashboard']


@admin.register(Metric)
class MetricAdmin(admin.ModelAdmin):
    list_display = ['name', 'metric_type', 'value', 'unit', 'recorded_at']
    list_filter = ['metric_type']
    search_fields = ['name']
