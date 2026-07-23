from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.db import connection
from .models import BaseModel


class BaseTenantView(generics.GenericAPIView):
    def get_queryset(self):
        return self.model.objects.all()
    
    def perform_create(self, serializer):
        serializer.save()


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def health_check(request):
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        db_status = "connected"
    except Exception as e:
        db_status = f"error: {str(e)}"
    
    return Response({
        'status': 'healthy',
        'database': db_status,
    })
