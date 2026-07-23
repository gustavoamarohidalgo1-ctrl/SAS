from rest_framework import serializers
from .models import Notification, NotificationPreference, ActivityLog


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = [
            'id', 'notification_type', 'title', 'message', 'priority',
            'is_read', 'action_url', 'metadata', 'created_at'
        ]
        read_only_fields = ['created_at']


class NotificationListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = [
            'id', 'notification_type', 'title', 'message', 'priority',
            'is_read', 'created_at'
        ]


class NotificationPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotificationPreference
        fields = [
            'id', 'email_notifications', 'push_notifications',
            'task_assigned', 'task_completed', 'comment_added',
            'project_update', 'invoice_generated', 'subscription_expiring',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']


class ActivityLogSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField()
    
    class Meta:
        model = ActivityLog
        fields = [
            'id', 'user', 'action', 'resource_type', 'resource_id',
            'description', 'ip_address', 'created_at'
        ]
        read_only_fields = ['created_at']


class MarkAsReadSerializer(serializers.Serializer):
    notification_ids = serializers.ListField(
        child=serializers.IntegerField(),
        required=False
    )
    mark_all = serializers.BooleanField(default=False)


class UnreadCountSerializer(serializers.Serializer):
    count = serializers.IntegerField()
