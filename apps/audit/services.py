from django.utils import timezone
from django.conf import settings
import json
import threading
import logging

logger = logging.getLogger(__name__)


class AuditService:
    _instance = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialized = False
        return cls._instance
    
    def __init__(self):
        if self._initialized:
            return
        self._initialized = True
    
    def log(self, user, action, resource_type, resource_id=None, resource_name=None,
            description='', old_value=None, new_value=None, ip_address=None,
            user_agent=None, metadata=None, tenant=None):
        try:
            from apps.audit.models import AuditLog
            
            audit_log = AuditLog(
                user=user,
                action=action,
                resource_type=resource_type,
                resource_id=str(resource_id) if resource_id else '',
                resource_name=resource_name or '',
                description=description,
                old_value=old_value,
                new_value=new_value,
                ip_address=ip_address,
                user_agent=user_agent,
                metadata=metadata or {}
            )
            
            if tenant:
                audit_log.tenant = tenant
            
            audit_log.save()
            
            return audit_log
        except Exception as e:
            logger.error(f"Error creating audit log: {e}")
            return None
    
    def log_create(self, user, resource_type, resource, tenant=None, **kwargs):
        return self.log(
            user=user,
            action='CREATE',
            resource_type=resource_type,
            resource_id=resource.id,
            resource_name=str(resource),
            description=f"Created {resource_type.lower()} '{resource}'",
            new_value=self._serialize_resource(resource),
            tenant=tenant,
            **kwargs
        )
    
    def log_update(self, user, resource_type, resource, old_values, new_values, 
                   tenant=None, **kwargs):
        return self.log(
            user=user,
            action='UPDATE',
            resource_type=resource_type,
            resource_id=resource.id,
            resource_name=str(resource),
            description=f"Updated {resource_type.lower()} '{resource}'",
            old_value=old_values,
            new_value=new_values,
            tenant=tenant,
            **kwargs
        )
    
    def log_delete(self, user, resource_type, resource, tenant=None, **kwargs):
        return self.log(
            user=user,
            action='DELETE',
            resource_type=resource_type,
            resource_id=resource.id,
            resource_name=str(resource),
            description=f"Deleted {resource_type.lower()} '{resource}'",
            old_value=self._serialize_resource(resource),
            tenant=tenant,
            **kwargs
        )
    
    def log_login(self, user, ip_address=None, user_agent=None, tenant=None, **kwargs):
        return self.log(
            user=user,
            action='LOGIN',
            resource_type='USER',
            resource_id=user.id,
            resource_name=user.username,
            description=f"User '{user.username}' logged in",
            ip_address=ip_address,
            user_agent=user_agent,
            tenant=tenant,
            **kwargs
        )
    
    def log_logout(self, user, ip_address=None, user_agent=None, tenant=None, **kwargs):
        return self.log(
            user=user,
            action='LOGOUT',
            resource_type='USER',
            resource_id=user.id,
            resource_name=user.username,
            description=f"User '{user.username}' logged out",
            ip_address=ip_address,
            user_agent=user_agent,
            tenant=tenant,
            **kwargs
        )
    
    def log_permission_change(self, user, target_user, old_role, new_role, 
                              tenant=None, **kwargs):
        return self.log(
            user=user,
            action='PERMISSION_CHANGE',
            resource_type='USER',
            resource_id=target_user.id,
            resource_name=target_user.username,
            description=f"Changed role of '{target_user.username}' from {old_role} to {new_role}",
            old_value={'role': old_role},
            new_value={'role': new_role},
            tenant=tenant,
            **kwargs
        )
    
    def log_settings_change(self, user, settings_type, old_settings, new_settings,
                            tenant=None, **kwargs):
        return self.log(
            user=user,
            action='SETTINGS_CHANGE',
            resource_type='SETTINGS',
            resource_name=settings_type,
            description=f"Updated {settings_type} settings",
            old_value=old_settings,
            new_value=new_settings,
            tenant=tenant,
            **kwargs
        )
    
    def log_export(self, user, resource_type, export_format, filters=None,
                   tenant=None, **kwargs):
        return self.log(
            user=user,
            action='EXPORT',
            resource_type=resource_type,
            description=f"Exported {resource_type.lower()} data as {export_format}",
            metadata={'format': export_format, 'filters': filters or {}},
            tenant=tenant,
            **kwargs
        )
    
    def log_import(self, user, resource_type, import_count, tenant=None, **kwargs):
        return self.log(
            user=user,
            action='IMPORT',
            resource_type=resource_type,
            description=f"Imported {import_count} {resource_type.lower()} records",
            metadata={'import_count': import_count},
            tenant=tenant,
            **kwargs
        )
    
    def get_user_activity(self, user, start_date=None, end_date=None, limit=100):
        from apps.audit.models import AuditLog
        
        queryset = AuditLog.objects.filter(user=user)
        
        if start_date:
            queryset = queryset.filter(timestamp__gte=start_date)
        if end_date:
            queryset = queryset.filter(timestamp__lte=end_date)
        
        return queryset[:limit]
    
    def get_resource_history(self, resource_type, resource_id, limit=100):
        from apps.audit.models import AuditLog
        
        return AuditLog.objects.filter(
            resource_type=resource_type,
            resource_id=str(resource_id)
        )[:limit]
    
    def get_tenant_activity(self, tenant, start_date=None, end_date=None, limit=100):
        from apps.audit.models import AuditLog
        
        queryset = AuditLog.objects.filter(tenant=tenant)
        
        if start_date:
            queryset = queryset.filter(timestamp__gte=start_date)
        if end_date:
            queryset = queryset.filter(timestamp__lte=end_date)
        
        return queryset[:limit]
    
    def _serialize_resource(self, resource):
        try:
            if hasattr(resource, 'to_dict'):
                return resource.to_dict()
            elif hasattr(resource, '__dict__'):
                data = {}
                for key, value in resource.__dict__.items():
                    if not key.startswith('_'):
                        try:
                            json.dumps(value)
                            data[key] = value
                        except (TypeError, ValueError):
                            data[key] = str(value)
                return data
            return {'str': str(resource)}
        except Exception:
            return {'str': str(resource)}
    
    def async_log(self, *args, **kwargs):
        thread = threading.Thread(target=self.log, args=args, kwargs=kwargs)
        thread.daemon = True
        thread.start()


audit_service = AuditService()
