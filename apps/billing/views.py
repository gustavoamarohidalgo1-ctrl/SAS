from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import Plan, Subscription, Invoice, PaymentMethod
from .serializers import (
    PlanSerializer, SubscriptionSerializer, InvoiceSerializer,
    PaymentMethodSerializer, SubscriptionCreateSerializer
)


class PlanViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Plan.objects.filter(is_active=True)
    serializer_class = PlanSerializer
    permission_classes = [permissions.AllowAny]


class SubscriptionViewSet(viewsets.ModelViewSet):
    serializer_class = SubscriptionSerializer
    
    def get_queryset(self):
        return Subscription.objects.all()
    
    @action(detail=False, methods=['post'])
    def create_subscription(self, request):
        serializer = SubscriptionCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        plan = Plan.objects.get(id=serializer.validated_data['plan_id'])
        
        subscription = Subscription.objects.create(
            plan=plan,
            status='ACTIVE',
            billing_interval=serializer.validated_data['billing_interval'],
            current_period_start=timezone.now(),
            current_period_end=timezone.now() + timezone.timedelta(days=30),
        )
        
        return Response(
            SubscriptionSerializer(subscription).data,
            status=status.HTTP_201_CREATED
        )
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        subscription = self.get_object()
        subscription.status = 'CANCELED'
        subscription.canceled_at = timezone.now()
        subscription.cancel_at = timezone.now()
        subscription.save()
        
        return Response(SubscriptionSerializer(subscription).data)
    
    @action(detail=False, methods=['get'])
    def current(self, request):
        subscription = Subscription.objects.filter(
            status__in=['ACTIVE', 'TRIALING']
        ).first()
        
        if subscription:
            return Response(SubscriptionSerializer(subscription).data)
        return Response({'error': 'No active subscription'}, status=404)


class InvoiceViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = InvoiceSerializer
    
    def get_queryset(self):
        return Invoice.objects.all()


class PaymentMethodViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentMethodSerializer
    
    def get_queryset(self):
        return PaymentMethod.objects.all()
    
    @action(detail=True, methods=['post'])
    def set_default(self, request, pk=None):
        payment_method = self.get_object()
        PaymentMethod.objects.filter(
            is_default=True
        ).update(is_default=False)
        
        payment_method.is_default = True
        payment_method.save()
        
        return Response(PaymentMethodSerializer(payment_method).data)
