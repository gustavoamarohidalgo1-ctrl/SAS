from prometheus_client import Counter, Histogram, Gauge, generate_latest
from django.http import HttpResponse
from django.conf import settings
import time


# Metrics
REQUEST_COUNT = Counter(
    'django_http_requests_total',
    'Total HTTP requests',
    ['method', 'endpoint', 'status_code']
)

REQUEST_LATENCY = Histogram(
    'django_http_request_duration_seconds',
    'HTTP request latency',
    ['method', 'endpoint'],
    buckets=[0.1, 0.5, 1.0, 2.0, 5.0, 10.0]
)

ACTIVE_USERS = Gauge(
    'django_active_users',
    'Number of active users'
)

ACTIVE_TENANTS = Gauge(
    'django_active_tenants',
    'Number of active tenants'
)

TASKS_CREATED = Counter(
    'django_tasks_created_total',
    'Total tasks created',
    ['project_id']
)

TASKS_COMPLETED = Counter(
    'django_tasks_completed_total',
    'Total tasks completed',
    ['project_id']
)


def metrics_view(request):
    """Prometheus metrics endpoint"""
    return HttpResponse(
        generate_latest(),
        content_type='text/plain'
    )


class MetricsMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        start_time = time.time()
        
        response = self.get_response(request)
        
        duration = time.time() - start_time
        
        REQUEST_COUNT.labels(
            method=request.method,
            endpoint=request.path,
            status_code=response.status_code
        ).inc()
        
        REQUEST_LATENCY.labels(
            method=request.method,
            endpoint=request.path
        ).observe(duration)
        
        return response
