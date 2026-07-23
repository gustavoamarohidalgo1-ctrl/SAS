from rest_framework import serializers
from .models import (
    Workflow, WorkflowNode, WorkflowEdge, WorkflowExecution,
    WorkflowNodeExecution, WorkflowTemplate, WorkflowSchedule
)


class WorkflowNodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = WorkflowNode
        fields = [
            'id', 'workflow', 'node_type', 'name', 'position_x',
            'position_y', 'config', 'description', 'timeout_seconds',
            'retry_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']


class WorkflowEdgeSerializer(serializers.ModelSerializer):
    source_node_name = serializers.CharField(source='source_node.name', read_only=True)
    target_node_name = serializers.CharField(source='target_node.name', read_only=True)
    
    class Meta:
        model = WorkflowEdge
        fields = [
            'id', 'workflow', 'source_node', 'target_node',
            'source_node_name', 'target_node_name', 'condition',
            'label', 'created_at'
        ]
        read_only_fields = ['created_at']


class WorkflowSerializer(serializers.ModelSerializer):
    nodes = WorkflowNodeSerializer(many=True, read_only=True)
    edges = WorkflowEdgeSerializer(many=True, read_only=True)
    created_by = serializers.StringRelatedField()
    node_count = serializers.SerializerMethodField()
    edge_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Workflow
        fields = [
            'id', 'name', 'description', 'trigger_type', 'status',
            'created_by', 'trigger_config', 'variables', 'tags',
            'execution_count', 'last_executed', 'is_template',
            'nodes', 'edges', 'node_count', 'edge_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at', 'execution_count', 'last_executed']
    
    def get_node_count(self, obj):
        return obj.nodes.count()
    
    def get_edge_count(self, obj):
        return obj.edges.count()


class WorkflowNodeExecutionSerializer(serializers.ModelSerializer):
    node_name = serializers.CharField(source='node.name', read_only=True)
    node_type = serializers.CharField(source='node.node_type', read_only=True)
    
    class Meta:
        model = WorkflowNodeExecution
        fields = [
            'id', 'execution', 'node', 'node_name', 'node_type',
            'status', 'input_data', 'output_data', 'error_message',
            'started_at', 'completed_at', 'duration_ms', 'retry_attempt',
            'created_at'
        ]
        read_only_fields = ['created_at']


class WorkflowExecutionSerializer(serializers.ModelSerializer):
    workflow_name = serializers.CharField(source='workflow.name', read_only=True)
    triggered_by = serializers.StringRelatedField()
    node_executions = WorkflowNodeExecutionSerializer(many=True, read_only=True)
    
    class Meta:
        model = WorkflowExecution
        fields = [
            'id', 'workflow', 'workflow_name', 'triggered_by', 'status',
            'input_data', 'output_data', 'error_message', 'started_at',
            'completed_at', 'duration_ms', 'node_executions', 'created_at'
        ]
        read_only_fields = ['created_at']


class WorkflowTemplateSerializer(serializers.ModelSerializer):
    created_by = serializers.StringRelatedField()
    
    class Meta:
        model = WorkflowTemplate
        fields = [
            'id', 'name', 'description', 'category', 'workflow_data',
            'thumbnail', 'usage_count', 'is_official', 'created_by',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at', 'usage_count']


class WorkflowScheduleSerializer(serializers.ModelSerializer):
    workflow_name = serializers.CharField(source='workflow.name', read_only=True)
    
    class Meta:
        model = WorkflowSchedule
        fields = [
            'id', 'workflow', 'workflow_name', 'frequency',
            'cron_expression', 'next_run', 'last_run', 'is_active',
            'max_executions', 'execution_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at', 'execution_count']


class WorkflowCreateSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=200)
    description = serializers.CharField(required=False, default='')
    trigger_type = serializers.ChoiceField(
        choices=['MANUAL', 'SCHEDULED', 'EVENT', 'WEBHOOK'],
        default='MANUAL'
    )
    nodes = serializers.ListField(child=WorkflowNodeSerializer())
    edges = serializers.ListField(child=WorkflowEdgeSerializer())
    trigger_config = serializers.DictField(default=dict)
    variables = serializers.DictField(default=dict)
    tags = serializers.ListField(child=serializers.CharField(), default=list)
