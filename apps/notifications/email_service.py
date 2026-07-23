from django.core.mail import send_mass_mail, send_mail
from django.template.loader import render_to_string
from django.conf import settings
from django.utils.html import strip_tags
import logging
from datetime import datetime

logger = logging.getLogger(__name__)


class EmailService:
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
    
    def send_welcome_email(self, user, tenant):
        try:
            context = {
                'user': user,
                'tenant': tenant,
                'login_url': f"{settings.FRONTEND_URL}/login",
                'current_year': datetime.now().year
            }
            
            html_message = render_to_string('emails/welcome.html', context)
            plain_message = strip_tags(html_message)
            
            send_mail(
                subject=f'Welcome to {tenant.name}!',
                message=plain_message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                html_message=html_message,
                fail_silently=False
            )
            
            logger.info(f"Welcome email sent to {user.email}")
            return True
        except Exception as e:
            logger.error(f"Error sending welcome email: {e}")
            return False
    
    def send_task_assigned_email(self, task, assignee, assigned_by):
        try:
            context = {
                'task': task,
                'assignee': assignee,
                'assigned_by': assigned_by,
                'task_url': f"{settings.FRONTEND_URL}/projects/{task.project.id}/tasks/{task.id}",
                'current_year': datetime.now().year
            }
            
            html_message = render_to_string('emails/task_assigned.html', context)
            plain_message = strip_tags(html_message)
            
            send_mail(
                subject=f'Task Assigned: {task.title}',
                message=plain_message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[assignee.email],
                html_message=html_message,
                fail_silently=False
            )
            
            logger.info(f"Task assigned email sent to {assignee.email}")
            return True
        except Exception as e:
            logger.error(f"Error sending task assigned email: {e}")
            return False
    
    def send_task_completed_email(self, task, completed_by, project_owner):
        try:
            context = {
                'task': task,
                'completed_by': completed_by,
                'project_owner': project_owner,
                'task_url': f"{settings.FRONTEND_URL}/projects/{task.project.id}/tasks/{task.id}",
                'current_year': datetime.now().year
            }
            
            html_message = render_to_string('emails/task_completed.html', context)
            plain_message = strip_tags(html_message)
            
            send_mail(
                subject=f'Task Completed: {task.title}',
                message=plain_message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[project_owner.email],
                html_message=html_message,
                fail_silently=False
            )
            
            logger.info(f"Task completed email sent to {project_owner.email}")
            return True
        except Exception as e:
            logger.error(f"Error sending task completed email: {e}")
            return False
    
    def send_invoice_email(self, invoice, recipient):
        try:
            context = {
                'invoice': invoice,
                'recipient': recipient,
                'tenant': invoice.subscription.tenant,
                'invoice_url': f"{settings.FRONTEND_URL}/billing/invoices/{invoice.id}",
                'current_year': datetime.now().year
            }
            
            html_message = render_to_string('emails/invoice.html', context)
            plain_message = strip_tags(html_message)
            
            send_mail(
                subject=f'Invoice {invoice.invoice_number}',
                message=plain_message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[recipient.email],
                html_message=html_message,
                fail_silently=False
            )
            
            logger.info(f"Invoice email sent to {recipient.email}")
            return True
        except Exception as e:
            logger.error(f"Error sending invoice email: {e}")
            return False
    
    def send_password_reset_email(self, user, reset_token):
        try:
            context = {
                'user': user,
                'reset_url': f"{settings.FRONTEND_URL}/reset-password?token={reset_token}",
                'current_year': datetime.now().year
            }
            
            html_message = render_to_string('emails/password_reset.html', context)
            plain_message = strip_tags(html_message)
            
            send_mail(
                subject='Password Reset Request',
                message=plain_message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                html_message=html_message,
                fail_silently=False
            )
            
            logger.info(f"Password reset email sent to {user.email}")
            return True
        except Exception as e:
            logger.error(f"Error sending password reset email: {e}")
            return False
    
    def send_invitation_email(self, invitation, invited_by, tenant):
        try:
            context = {
                'invitation': invitation,
                'invited_by': invited_by,
                'tenant': tenant,
                'invite_url': f"{settings.FRONTEND_URL}/invite/{invitation.token}",
                'current_year': datetime.now().year
            }
            
            html_message = render_to_string('emails/invitation.html', context)
            plain_message = strip_tags(html_message)
            
            send_mail(
                subject=f'You\'ve been invited to join {tenant.name}',
                message=plain_message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[invitation.email],
                html_message=html_message,
                fail_silently=False
            )
            
            logger.info(f"Invitation email sent to {invitation.email}")
            return True
        except Exception as e:
            logger.error(f"Error sending invitation email: {e}")
            return False
    
    def send_weekly_report_email(self, user, report_data):
        try:
            context = {
                'user': user,
                'report': report_data,
                'dashboard_url': f"{settings.FRONTEND_URL}/analytics",
                'current_year': datetime.now().year
            }
            
            html_message = render_to_string('emails/weekly_report.html', context)
            plain_message = strip_tags(html_message)
            
            send_mail(
                subject='Your Weekly Report',
                message=plain_message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                html_message=html_message,
                fail_silently=False
            )
            
            logger.info(f"Weekly report email sent to {user.email}")
            return True
        except Exception as e:
            logger.error(f"Error sending weekly report email: {e}")
            return False
    
    def send_bulk_notification(self, recipients, subject, template_name, context):
        try:
            messages = []
            
            for recipient in recipients:
                context.update({'recipient': recipient})
                html_message = render_to_string(f'emails/{template_name}.html', context)
                plain_message = strip_tags(html_message)
                
                messages.append((
                    subject,
                    plain_message,
                    settings.DEFAULT_FROM_EMAIL,
                    [recipient.email]
                ))
            
            send_mass_mail(messages, fail_silently=False)
            
            logger.info(f"Bulk notification sent to {len(recipients)} recipients")
            return True
        except Exception as e:
            logger.error(f"Error sending bulk notification: {e}")
            return False


email_service = EmailService()
