from django.utils import timezone
from django.db import transaction
from django.conf import settings
import requests
import json
import logging
from datetime import timedelta
from celery import shared_task

logger = logging.getLogger(__name__)


class WorkflowEngine:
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
        self._node_handlers = {}
        self._register_default_handlers()
    
    def _register_default_handlers(self):
        self._node_handlers = {
            'ACTION': self._handle_action,
            'CONDITION': self._handle_condition,
            'LOOP': self._handle_loop,
            'DELAY': self._handle_delay,
            'NOTIFICATION': self._handle_notification,
            'HTTP_REQUEST': self._handle_http_request,
            'DATA_TRANSFORM': self._handle_data_transform,
            'APPROVAL': self._handle_approval,
            'BRANCH': self._handle_branch,
            'MERGE': self._handle_merge,
        }
    
    def execute_workflow(self, workflow, input_data=None, user=None):
        from apps.workflows.models import WorkflowExecution
        
        execution = WorkflowExecution.objects.create(
            workflow=workflow,
            triggered_by=user,
            status='RUNNING',
            input_data=input_data or {},
            started_at=timezone.now()
        )
        
        try:
            start_node = workflow.nodes.filter(node_type='START').first()
            if not start_node:
                start_node = workflow.nodes.first()
            
            if not start_node:
                raise ValueError("Workflow has no nodes")
            
            context = {
                'execution': execution,
                'workflow': workflow,
                'input_data': input_data or {},
                'variables': workflow.variables.copy(),
                'current_node': start_node,
            }
            
            result = self._execute_node(start_node, context)
            
            execution.status = 'COMPLETED'
            execution.output_data = result
            execution.completed_at = timezone.now()
            execution.duration_ms = int((execution.completed_at - execution.started_at).total_seconds() * 1000)
            execution.save()
            
            workflow.execution_count += 1
            workflow.last_executed = timezone.now()
            workflow.save(update_fields=['execution_count', 'last_executed'])
            
            return execution
            
        except Exception as e:
            execution.status = 'FAILED'
            execution.error_message = str(e)
            execution.completed_at = timezone.now()
            execution.duration_ms = int((execution.completed_at - execution.started_at).total_seconds() * 1000)
            execution.save()
            
            logger.error(f"Workflow execution failed: {e}")
            raise
    
    def _execute_node(self, node, context):
        from apps.workflows.models import WorkflowNodeExecution
        
        node_execution = WorkflowNodeExecution.objects.create(
            execution=context['execution'],
            node=node,
            status='RUNNING',
            input_data=context.get('variables', {}),
            started_at=timezone.now()
        )
        
        try:
            handler = self._node_handlers.get(node.node_type)
            if not handler:
                raise ValueError(f"No handler for node type: {node.node_type}")
            
            result = handler(node, context)
            
            node_execution.status = 'COMPLETED'
            node_execution.output_data = result
            node_execution.completed_at = timezone.now()
            node_execution.duration_ms = int((node_execution.completed_at - node_execution.started_at).total_seconds() * 1000)
            node_execution.save()
            
            next_edges = context['workflow'].edges.filter(source_node=node)
            
            for edge in next_edges:
                if self._evaluate_condition(edge.condition, context):
                    context['variables'].update(result)
                    self._execute_node(edge.target_node, context)
            
            return result
            
        except Exception as e:
            node_execution.status = 'FAILED'
            node_execution.error_message = str(e)
            node_execution.completed_at = timezone.now()
            node_execution.duration_ms = int((node_execution.completed_at - node_execution.started_at).total_seconds() * 1000)
            node_execution.save()
            raise
    
    def _handle_action(self, node, context):
        config = node.config
        action_type = config.get('action_type', '')
        
        if action_type == 'create_task':
            from apps.projects.models import Task
            task = Task.objects.create(
                title=config.get('title', 'New Task'),
                description=config.get('description', ''),
                project_id=config.get('project_id'),
                assigned_to_id=config.get('assigned_to_id'),
                priority=config.get('priority', 'MEDIUM'),
                tenant=context['execution'].workflow.tenant
            )
            return {'task_id': task.id, 'task_title': task.title}
        
        elif action_type == 'update_task':
            from apps.projects.models import Task
            task = Task.objects.get(id=config.get('task_id'))
            update_fields = config.get('update_fields', {})
            for key, value in update_fields.items():
                setattr(task, key, value)
            task.save()
            return {'task_id': task.id, 'updated': True}
        
        elif action_type == 'send_email':
            from apps.notifications.email_service import email_service
            email_service.send_bulk_notification(
                recipients=config.get('recipients', []),
                subject=config.get('subject', ''),
                template_name=config.get('template', 'notification'),
                context=config.get('context', {})
            )
            return {'email_sent': True}
        
        return {'action': action_type, 'completed': True}
    
    def _handle_condition(self, node, context):
        config = node.config
        condition_type = config.get('condition_type', 'expression')
        
        if condition_type == 'expression':
            expression = config.get('expression', 'True')
            result = eval(expression, {"context": context, "variables": context.get('variables', {})})
            return {'result': result, 'branch': 'true' if result else 'false'}
        
        elif condition_type == 'field_value':
            field = config.get('field', '')
            operator = config.get('operator', '==')
            value = config.get('value', '')
            
            field_value = context.get('variables', {}).get(field)
            
            if operator == '==':
                result = field_value == value
            elif operator == '!=':
                result = field_value != value
            elif operator == '>':
                result = field_value > value
            elif operator == '<':
                result = field_value < value
            elif operator == 'contains':
                result = value in field_value if field_value else False
            else:
                result = False
            
            return {'result': result, 'branch': 'true' if result else 'false'}
        
        return {'result': True}
    
    def _handle_loop(self, node, context):
        config = node.config
        loop_type = config.get('loop_type', 'count')
        items = []
        
        if loop_type == 'count':
            count = config.get('count', 1)
            items = list(range(count))
        elif loop_type == 'items':
            items = config.get('items', [])
        elif loop_type == 'query':
            pass
        
        results = []
        for i, item in enumerate(items):
            context['variables']['loop_index'] = i
            context['variables']['loop_item'] = item
            results.append({'index': i, 'item': item})
        
        return {'iterations': len(items), 'results': results}
    
    def _handle_delay(self, node, context):
        config = node.config
        delay_type = config.get('delay_type', 'seconds')
        value = config.get('value', 0)
        
        if delay_type == 'seconds':
            delay = timedelta(seconds=value)
        elif delay_type == 'minutes':
            delay = timedelta(minutes=value)
        elif delay_type == 'hours':
            delay = timedelta(hours=value)
        elif delay_type == 'days':
            delay = timedelta(days=value)
        else:
            delay = timedelta(seconds=value)
        
        return {'delay': str(delay), 'delayed_until': str(timezone.now() + delay)}
    
    def _handle_notification(self, node, context):
        config = node.config
        notification_type = config.get('notification_type', 'email')
        
        if notification_type == 'email':
            from apps.notifications.email_service import email_service
            email_service.send_bulk_notification(
                recipients=config.get('recipients', []),
                subject=config.get('subject', ''),
                template_name=config.get('template', 'notification'),
                context=config.get('context', {})
            )
        elif notification_type == 'push':
            pass
        elif notification_type == 'sms':
            pass
        
        return {'notification_sent': True, 'type': notification_type}
    
    def _handle_http_request(self, node, context):
        config = node.config
        method = config.get('method', 'GET').upper()
        url = config.get('url', '')
        headers = config.get('headers', {})
        body = config.get('body', None)
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=body, headers=headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=body, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)
            else:
                response = requests.request(method, url, json=body, headers=headers, timeout=30)
            
            return {
                'status_code': response.status_code,
                'response': response.json() if response.headers.get('content-type', '').startswith('application/json') else response.text,
                'success': 200 <= response.status_code < 300
            }
        except Exception as e:
            return {'error': str(e), 'success': False}
    
    def _handle_data_transform(self, node, context):
        config = node.config
        transform_type = config.get('transform_type', 'map')
        
        if transform_type == 'map':
            field = config.get('field', '')
            mapping = config.get('mapping', {})
            value = context.get('variables', {}).get(field)
            result = mapping.get(str(value), value)
            return {'transformed_value': result}
        
        elif transform_type == 'filter':
            field = config.get('field', '')
            condition = config.get('condition', {})
            items = context.get('variables', {}).get(field, [])
            if isinstance(items, list):
                filtered = [i for i in items if self._evaluate_simple_condition(i, condition)]
                return {'filtered_items': filtered}
        
        elif transform_type == 'aggregate':
            field = config.get('field', '')
            operation = config.get('operation', 'sum')
            items = context.get('variables', {}).get(field, [])
            if isinstance(items, list) and items:
                if operation == 'sum':
                    result = sum(items)
                elif operation == 'avg':
                    result = sum(items) / len(items)
                elif operation == 'count':
                    result = len(items)
                elif operation == 'min':
                    result = min(items)
                elif operation == 'max':
                    result = max(items)
                else:
                    result = items
                return {'aggregated_value': result}
        
        return {'transformed': True}
    
    def _handle_approval(self, node, context):
        config = node.config
        approvers = config.get('approvers', [])
        approval_type = config.get('approval_type', 'any')
        
        return {
            'pending': True,
            'approvers': approvers,
            'approval_type': approval_type
        }
    
    def _handle_branch(self, node, context):
        config = node.config
        branches = config.get('branches', [])
        
        return {'branches': branches, 'branch_count': len(branches)}
    
    def _handle_merge(self, node, context):
        return {'merged': True}
    
    def _evaluate_condition(self, condition, context):
        if not condition:
            return True
        
        try:
            condition_type = condition.get('type', 'expression')
            
            if condition_type == 'expression':
                expression = condition.get('expression', 'True')
                return eval(expression, {"context": context, "variables": context.get('variables', {})})
            
            return True
        except Exception:
            return False
    
    def _evaluate_simple_condition(self, item, condition):
        field = condition.get('field', '')
        operator = condition.get('operator', '==')
        value = condition.get('value', '')
        
        item_value = item.get(field) if isinstance(item, dict) else getattr(item, field, None)
        
        if operator == '==':
            return item_value == value
        elif operator == '!=':
            return item_value != value
        elif operator == '>':
            return item_value > value
        elif operator == '<':
            return item_value < value
        elif operator == 'contains':
            return value in item_value if item_value else False
        
        return False


workflow_engine = WorkflowEngine()


@shared_task
def execute_workflow_task(workflow_id, input_data=None, user_id=None):
    from apps.workflows.models import Workflow
    from apps.users.models import User
    
    workflow = Workflow.objects.get(id=workflow_id)
    user = User.objects.get(id=user_id) if user_id else None
    
    return workflow_engine.execute_workflow(workflow, input_data, user)


@shared_task
def check_scheduled_workflows():
    from apps.workflows.models import WorkflowSchedule
    
    now = timezone.now()
    schedules = WorkflowSchedule.objects.filter(
        is_active=True,
        next_run__lte=now
    )
    
    for schedule in schedules:
        execute_workflow_task.delay(schedule.workflow.id)
        
        schedule.last_run = now
        schedule.execution_count += 1
        
        if schedule.frequency == 'HOURLY':
            schedule.next_run = now + timedelta(hours=1)
        elif schedule.frequency == 'DAILY':
            schedule.next_run = now + timedelta(days=1)
        elif schedule.frequency == 'WEEKLY':
            schedule.next_run = now + timedelta(weeks=1)
        elif schedule.frequency == 'MONTHLY':
            schedule.next_run = now + timedelta(days=30)
        
        schedule.save()
