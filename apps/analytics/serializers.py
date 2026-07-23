from rest_framework import serializers
from .models import Report, ReportExecution, Dashboard, Widget, Metric


class ReportSerializer(serializers.ModelSerializer):
    created_by = serializers.StringRelatedField()
    executions_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Report
        fields = [
            'id', 'name', 'report_type', 'description', 'created_by',
            'parameters', 'schedule_cron', 'is_scheduled',
            'last_generated', 'executions_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at', 'last_generated']
    
    def get_executions_count(self, obj):
        return obj.executions.count()


class ReportExecutionSerializer(serializers.ModelSerializer):
    report_name = serializers.CharField(source='report.name', read_only=True)
    
    class Meta:
        model = ReportExecution
        fields = [
            'id', 'report', 'report_name', 'status', 'format',
            'file_path', 'file_size', 'error_message',
            'started_at', 'completed_at'
        ]
        read_only_fields = ['started_at', 'completed_at']


class WidgetSerializer(serializers.ModelSerializer):
    class Meta:
        model = Widget
        fields = [
            'id', 'dashboard', 'widget_type', 'title', 'config',
            'data_source', 'position_x', 'position_y', 'width',
            'height', 'refresh_interval', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']


class DashboardSerializer(serializers.ModelSerializer):
    owner = serializers.StringRelatedField()
    widgets = WidgetSerializer(many=True, read_only=True)
    widgets_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Dashboard
        fields = [
            'id', 'name', 'owner', 'is_default', 'layout', 'filters',
            'widgets', 'widgets_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']
    
    def get_widgets_count(self, obj):
        return obj.widgets.count()


class DashboardListSerializer(serializers.ModelSerializer):
    owner = serializers.StringRelatedField()
    widgets_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Dashboard
        fields = [
            'id', 'name', 'owner', 'is_default', 'widgets_count',
            'created_at', 'updated_at'
        ]
    
    def get_widgets_count(self, obj):
        return obj.widgets.count()


class MetricSerializer(serializers.ModelSerializer):
    class Meta:
        model = Metric
        fields = ['id', 'name', 'metric_type', 'value', 'unit', 'labels', 'recorded_at']
        read_only_fields = ['recorded_at']


class MetricSummarySerializer(serializers.Serializer):
    name = serializers.CharField()
    latest_value = serializers.FloatField()
    average_value = serializers.FloatField()
    min_value = serializers.FloatField()
    max_value = serializers.FloatField()
    data_points = serializers.IntegerField()


class AnalyticsOverviewSerializer(serializers.Serializer):
    total_projects = serializers.IntegerField()
    active_projects = serializers.IntegerField()
    total_tasks = serializers.IntegerField()
    completed_tasks = serializers.IntegerField()
    total_users = serializers.IntegerField()
    active_users = serializers.IntegerField()
    revenue_this_month = serializers.DecimalField(max_digits=10, decimal_places=2)
    revenue_last_month = serializers.DecimalField(max_digits=10, decimal_places=2)
