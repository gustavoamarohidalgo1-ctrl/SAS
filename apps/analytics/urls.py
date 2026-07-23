from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'reports', views.ReportViewSet, basename='report')
router.register(r'executions', views.ReportExecutionViewSet, basename='report-execution')
router.register(r'dashboards', views.DashboardViewSet, basename='dashboard')
router.register(r'widgets', views.WidgetViewSet, basename='widget')
router.register(r'metrics', views.MetricViewSet, basename='metric')

urlpatterns = [
    path('', include(router.urls)),
]
