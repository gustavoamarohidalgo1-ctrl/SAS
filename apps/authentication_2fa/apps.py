from django.apps import AppConfig


class Authentication2faConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.authentication_2fa'
    verbose_name = 'Two-Factor Authentication'
