from django.urls import path
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from .health import health_check, readiness_check, liveness_check
from config.metrics import metrics_view


@api_view(['GET'])
@permission_classes([AllowAny])
def api_info(request):
    return Response({
        'name': 'SaaS Platform API',
        'version': '1.0.0',
        'endpoints': {
            'docs': '/api/docs/',
            'schema': '/api/schema/',
            'tenants': '/api/tenants/',
            'users': '/api/users/',
            'billing': '/api/billing/',
            'projects': '/api/projects/',
            'notifications': '/api/notifications/',
            'analytics': '/api/analytics/',
        }
    })


urlpatterns = [
    path('health/', health_check, name='health-check'),
    path('health/ready/', readiness_check, name='readiness-check'),
    path('health/live/', liveness_check, name='liveness-check'),
    path('metrics/', metrics_view, name='metrics'),
    path('info/', api_info, name='api-info'),
]
