from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Count, Avg, Sum, F, Min, Max
from django.utils import timezone
from datetime import timedelta
from .models import Report, ReportExecution, Dashboard, Widget, Metric
from .serializers import (
    ReportSerializer, ReportExecutionSerializer,
    DashboardSerializer, DashboardListSerializer,
    WidgetSerializer, MetricSerializer,
    MetricSummarySerializer, AnalyticsOverviewSerializer
)


class ReportViewSet(viewsets.ModelViewSet):
    serializer_class = ReportSerializer
    
    def get_queryset(self):
        return Report.objects.all()
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
    
    @action(detail=True, methods=['post'])
    def execute(self, request, pk=None):
        report = self.get_object()
        
        execution = ReportExecution.objects.create(
            report=report,
            status='PENDING',
            format=request.data.get('format', 'PDF')
        )
        
        report.last_generated = timezone.now()
        report.save()
        
        return Response(
            ReportExecutionSerializer(execution).data,
            status=status.HTTP_201_CREATED
        )
    
    @action(detail=False, methods=['get'])
    def by_type(self, request):
        report_type = request.query_params.get('type')
        reports = self.get_queryset()
        
        if report_type:
            reports = reports.filter(report_type=report_type)
        
        serializer = self.get_serializer(reports, many=True)
        return Response(serializer.data)


class ReportExecutionViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ReportExecutionSerializer
    
    def get_queryset(self):
        return ReportExecution.objects.all()


class DashboardViewSet(viewsets.ModelViewSet):
    def get_queryset(self):
        return Dashboard.objects.all()
    
    def get_serializer_class(self):
        if self.action == 'list':
            return DashboardListSerializer
        return DashboardSerializer
    
    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)
    
    @action(detail=True, methods=['get'])
    def widgets(self, request, pk=None):
        dashboard = self.get_object()
        widgets = dashboard.widgets.all()
        serializer = WidgetSerializer(widgets, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def add_widget(self, request, pk=None):
        dashboard = self.get_object()
        serializer = WidgetSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(dashboard=dashboard)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class WidgetViewSet(viewsets.ModelViewSet):
    serializer_class = WidgetSerializer
    
    def get_queryset(self):
        return Widget.objects.all()


class MetricViewSet(viewsets.ModelViewSet):
    serializer_class = MetricSerializer
    
    def get_queryset(self):
        return Metric.objects.all()
    
    @action(detail=False, methods=['get'])
    def summary(self, request):
        name = request.query_params.get('name')
        hours = int(request.query_params.get('hours', 24))
        
        since = timezone.now() - timedelta(hours=hours)
        metrics = Metric.objects.filter(
            recorded_at__gte=since
        )
        
        if name:
            metrics = metrics.filter(name=name)
        
        summary = metrics.values('name').annotate(
            latest_value=Avg('value'),
            average_value=Avg('value'),
            min_value=Min('value'),
            max_value=Max('value'),
            data_points=Count('id')
        )
        
        return Response(summary)
    
    @action(detail=False, methods=['get'])
    def overview(self, request):
        from apps.projects.models import Project, Task
        from apps.users.models import User
        from apps.billing.models import Invoice
        
        now = timezone.now()
        month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        last_month_start = (month_start - timedelta(days=1)).replace(day=1)
        
        overview = {
            'total_projects': Project.objects.count(),
            'active_projects': Project.objects.filter(
                status='IN_PROGRESS'
            ).count(),
            'total_tasks': Task.objects.count(),
            'completed_tasks': Task.objects.filter(
                status='DONE'
            ).count(),
            'total_users': User.objects.filter(is_active=True).count(),
            'active_users': User.objects.filter(
                is_active=True,
                last_login__gte=now - timedelta(days=30)
            ).count(),
            'revenue_this_month': Invoice.objects.filter(
                status='PAID',
                paid_at__gte=month_start
            ).aggregate(total=Sum('amount'))['total'] or 0,
            'revenue_last_month': Invoice.objects.filter(
                status='PAID',
                paid_at__gte=last_month_start,
                paid_at__lt=month_start
            ).aggregate(total=Sum('amount'))['total'] or 0,
        }
        
        return Response(overview)
