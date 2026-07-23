from django.urls import path
from . import consumers

websocket_urlpatterns = [
    path('ws/notifications/<int:tenant_id>/', consumers.NotificationConsumer.as_asgi()),
    path('ws/project/<int:project_id>/', consumers.ProjectConsumer.as_asgi()),
]
