from rest_framework import serializers
from .models import Client, Domain


class DomainSerializer(serializers.ModelSerializer):
    class Meta:
        model = Domain
        fields = ['id', 'domain', 'is_primary']


class ClientSerializer(serializers.ModelSerializer):
    domains = DomainSerializer(many=True, read_only=True)
    
    class Meta:
        model = Client
        fields = [
            'id', 'name', 'slug', 'created_on', 'is_active',
            'paid_until', 'on_trial', 'trial_ends', 'domains'
        ]
        read_only_fields = ['created_on']


class ClientCreateSerializer(serializers.ModelSerializer):
    domain = serializers.CharField(required=True)
    
    class Meta:
        model = Client
        fields = ['name', 'slug', 'domain']
    
    def create(self, validated_data):
        domain_name = validated_data.pop('domain')
        client = Client.objects.create(**validated_data)
        Domain.objects.create(
            domain=domain_name,
            tenant=client,
            is_primary=True
        )
        return client


class TenantStatsSerializer(serializers.Serializer):
    total_users = serializers.IntegerField()
    active_users = serializers.IntegerField()
    total_projects = serializers.IntegerField()
    storage_used = serializers.CharField()
