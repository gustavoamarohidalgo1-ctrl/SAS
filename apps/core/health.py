from django.http import JsonResponse
from django.db import connection
from django.core.cache import cache
from django.conf import settings
import redis
import psutil
import os


def health_check(request):
    """Comprehensive health check endpoint"""
    health_status = {
        'status': 'healthy',
        'timestamp': None,
        'checks': {}
    }
    
    # Database check
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        health_status['checks']['database'] = {
            'status': 'healthy',
            'message': 'Database connection successful'
        }
    except Exception as e:
        health_status['status'] = 'unhealthy'
        health_status['checks']['database'] = {
            'status': 'unhealthy',
            'message': str(e)
        }
    
    # Redis check
    try:
        cache.set('health_check', 'ok', 10)
        cache.get('health_check')
        health_status['checks']['redis'] = {
            'status': 'healthy',
            'message': 'Redis connection successful'
        }
    except Exception as e:
        health_status['status'] = 'unhealthy'
        health_status['checks']['redis'] = {
            'status': 'unhealthy',
            'message': str(e)
        }
    
    # System resources
    try:
        cpu_percent = psutil.cpu_percent(interval=1)
        memory = psutil.virtual_memory()
        disk = psutil.disk_usage('/')
        
        health_status['checks']['system'] = {
            'status': 'healthy',
            'cpu_percent': cpu_percent,
            'memory_percent': memory.percent,
            'disk_percent': disk.percent,
            'message': 'System resources OK'
        }
        
        if cpu_percent > 90 or memory.percent > 90 or disk.percent > 90:
            health_status['checks']['system']['status'] = 'warning'
            health_status['checks']['system']['message'] = 'High resource usage'
    except Exception as e:
        health_status['checks']['system'] = {
            'status': 'unknown',
            'message': str(e)
        }
    
    # Version info
    health_status['version'] = {
        'django': getattr(settings, 'VERSION', 'Unknown'),
        'python': f"{os.sys.version_info.major}.{os.sys.version_info.minor}.{os.sys.version_info.micro}"
    }
    
    return JsonResponse(
        health_status,
        status=200 if health_status['status'] == 'healthy' else 503
    )


def readiness_check(request):
    """Readiness probe for Kubernetes"""
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        return JsonResponse({'status': 'ready'})
    except Exception as e:
        return JsonResponse(
            {'status': 'not ready', 'error': str(e)},
            status=503
        )


def liveness_check(request):
    """Liveness probe for Kubernetes"""
    return JsonResponse({'status': 'alive'})
