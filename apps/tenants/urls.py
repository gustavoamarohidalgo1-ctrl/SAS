from django.urls import path
from . import views

urlpatterns = [
    path('', views.TenantListCreateView.as_view(), name='tenant-list'),
    path('<int:pk>/', views.TenantDetailView.as_view(), name='tenant-detail'),
    path('stats/', views.tenant_stats_view, name='tenant-stats'),
    path('switch/', views.switch_tenant_view, name='switch-tenant'),
]
