import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from rest_framework_simplejwt.tokens import AccessToken
from rest_framework_simplejwt.exceptions import TokenError


class NotificationConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.user = self.scope.get('user', AnonymousUser())
        self.tenant_id = self.scope.get('url_route', {}).get('kwargs', {}).get('tenant_id')
        
        if self.user.is_anonymous:
            await self.close()
            return
        
        self.room_group_name = f'notifications_{self.user.id}_{self.tenant_id}'
        
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        
        await self.accept()
        
        await self.send(text_data=json.dumps({
            'type': 'connection_established',
            'message': 'Connected to notification service'
        }))

    async def disconnect(self, close_code):
        if hasattr(self, 'room_group_name'):
            await self.channel_layer.group_discard(
                self.room_group_name,
                self.channel_name
            )

    async def receive(self, text_data):
        try:
            data = json.loads(text_data)
            
            if data.get('type') == 'ping':
                await self.send(text_data=json.dumps({'type': 'pong'}))
            
            elif data.get('type') == 'mark_read':
                notification_id = data.get('notification_id')
                if notification_id:
                    await self.mark_notification_read(notification_id)
                    await self.send(text_data=json.dumps({
                        'type': 'notification_marked_read',
                        'notification_id': notification_id
                    }))
            
            elif data.get('type') == 'mark_all_read':
                await self.mark_all_notifications_read()
                await self.send(text_data=json.dumps({
                    'type': 'all_notifications_marked_read'
                }))
                
        except json.JSONDecodeError:
            await self.send(text_data=json.dumps({
                'type': 'error',
                'message': 'Invalid JSON'
            }))

    async def notification(self, event):
        await self.send(text_data=json.dumps({
            'type': 'notification',
            'data': event['data']
        }))

    async def task_update(self, event):
        await self.send(text_data=json.dumps({
            'type': 'task_update',
            'data': event['data']
        }))

    async def project_update(self, event):
        await self.send(text_data=json.dumps({
            'type': 'project_update',
            'data': event['data']
        }))

    async def chat_message(self, event):
        await self.send(text_data=json.dumps({
            'type': 'chat_message',
            'data': event['data']
        }))

    @database_sync_to_async
    def mark_notification_read(self, notification_id):
        from apps.notifications.models import Notification
        Notification.objects.filter(
            id=notification_id,
            user=self.user
        ).update(is_read=True)

    @database_sync_to_async
    def mark_all_notifications_read(self):
        from apps.notifications.models import Notification
        Notification.objects.filter(
            user=self.user,
            is_read=False
        ).update(is_read=True)


class ProjectConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.user = self.scope.get('user', AnonymousUser())
        self.project_id = self.scope.get('url_route', {}).get('kwargs', {}).get('project_id')
        
        if self.user.is_anonymous:
            await self.close()
            return
        
        self.room_group_name = f'project_{self.project_id}'
        
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        
        await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, 'room_group_name'):
            await self.channel_layer.group_discard(
                self.room_group_name,
                self.channel_name
            )

    async def receive(self, text_data):
        try:
            data = json.loads(text_data)
            
            if data.get('type') == 'cursor_move':
                await self.channel_layer.group_send(
                    self.room_group_name,
                    {
                        'type': 'cursor_update',
                        'data': {
                            'user_id': self.user.id,
                            'username': self.user.username,
                            'position': data.get('position')
                        }
                    }
                )
            
            elif data.get('type') == 'task_update':
                await self.channel_layer.group_send(
                    self.room_group_name,
                    {
                        'type': 'task_moved',
                        'data': {
                            'user_id': self.user.id,
                            'username': self.user.username,
                            'task_id': data.get('task_id'),
                            'new_status': data.get('new_status')
                        }
                    }
                )
                
        except json.JSONDecodeError:
            pass

    async def cursor_update(self, event):
        if event['data']['user_id'] != self.user.id:
            await self.send(text_data=json.dumps({
                'type': 'cursor_update',
                'data': event['data']
            }))

    async def task_moved(self, event):
        await self.send(text_data=json.dumps({
            'type': 'task_moved',
            'data': event['data']
        }))
