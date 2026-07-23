from rest_framework import serializers
from .models import Plan, Subscription, Invoice, PaymentMethod


class PlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = Plan
        fields = [
            'id', 'name', 'slug', 'plan_type', 'description',
            'price_monthly', 'price_yearly', 'max_users', 'max_projects',
            'max_storage_gb', 'features', 'is_active'
        ]


class SubscriptionSerializer(serializers.ModelSerializer):
    plan = PlanSerializer(read_only=True)
    plan_id = serializers.PrimaryKeyRelatedField(
        queryset=Plan.objects.all(),
        source='plan',
        write_only=True
    )
    tenant_name = serializers.CharField(source='tenant.name', read_only=True)
    days_until_renewal = serializers.IntegerField(read_only=True)
    
    class Meta:
        model = Subscription
        fields = [
            'id', 'tenant', 'tenant_name', 'plan', 'plan_id',
            'status', 'billing_interval', 'current_period_start',
            'current_period_end', 'cancel_at', 'canceled_at',
            'trial_start', 'trial_end', 'is_active',
            'days_until_renewal', 'created_at'
        ]
        read_only_fields = ['created_at']


class InvoiceSerializer(serializers.ModelSerializer):
    subscription_id = serializers.PrimaryKeyRelatedField(
        queryset=Subscription.objects.all(),
        source='subscription',
        write_only=True
    )
    
    class Meta:
        model = Invoice
        fields = [
            'id', 'subscription', 'subscription_id', 'amount', 'currency',
            'status', 'invoice_number', 'due_date', 'paid_at',
            'pdf_url', 'created_at'
        ]
        read_only_fields = ['created_at', 'invoice_number']


class PaymentMethodSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentMethod
        fields = [
            'id', 'tenant', 'payment_type', 'last_four', 'brand',
            'exp_month', 'exp_year', 'is_default', 'created_at'
        ]
        read_only_fields = ['created_at']


class SubscriptionCreateSerializer(serializers.Serializer):
    plan_id = serializers.IntegerField()
    billing_interval = serializers.ChoiceField(
        choices=['MONTHLY', 'YEARLY'],
        default='MONTHLY'
    )
    payment_method_id = serializers.CharField(required=False)
