from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .models import Client, Domain
from .serializers import ClientSerializer, ClientCreateSerializer


class TenantListCreateView(generics.ListCreateAPIView):
    queryset = Client.objects.all()
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return ClientCreateSerializer
        return ClientSerializer
    
    def perform_create(self, serializer):
        tenant = serializer.save()
        schema_name = tenant.schema_name
        Domain.objects.create(
            domain=f'{schema_name}.example.com',
            tenant=tenant,
            is_primary=True
        )


class TenantDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Client.objects.all()
    serializer_class = ClientSerializer


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def tenant_stats_view(request):
    from apps.users.models import User
    total_users = User.objects.count()
    active_users = User.objects.filter(is_active=True).count()
    
    stats = {
        'total_users': total_users,
        'active_users': active_users,
    }
    
    return Response(stats)


@api_view(['POST'])
@permission_classes([permissions.IsAdminUser])
def switch_tenant_view(request):
    tenant_id = request.data.get('tenant_id')
    
    try:
        tenant = Client.objects.get(id=tenant_id)
        domain = Domain.objects.get(tenant=tenant, is_primary=True)
        
        return Response({
            'tenant': ClientSerializer(tenant).data,
            'domain': domain.domain
        })
    except Client.DoesNotExist:
        return Response(
            {'error': 'Tenant not found'},
            status=status.HTTP_404_NOT_FOUND
        )
