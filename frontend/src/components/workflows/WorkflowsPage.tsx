import { useState } from 'react';
import {
  Zap,
  Plus,
  Play,
  Pause,
  Settings,
  Trash2,
  Copy,
  ChevronRight,
  ArrowRight,
  Clock,
  CheckCircle,
  Bell,
  Mail,
  GitBranch,
  Filter,
  MoreVertical,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/utils/cn';

interface Workflow {
  id: string;
  name: string;
  description: string;
  trigger: string;
  actions: string[];
  enabled: boolean;
  lastRun?: string;
  runsCount: number;
}

const mockWorkflows: Workflow[] = [
  {
    id: '1',
    name: 'Notify on task completion',
    description: 'Send notification when a task is marked as done',
    trigger: 'Task status changed to DONE',
    actions: ['Send Slack notification', 'Update project progress'],
    enabled: true,
    lastRun: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    runsCount: 156,
  },
  {
    id: '2',
    name: 'Auto-assign reviewer',
    description: 'Automatically assign a reviewer when task moves to IN_REVIEW',
    trigger: 'Task status changed to IN_REVIEW',
    actions: ['Assign team lead as reviewer'],
    enabled: true,
    lastRun: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    runsCount: 89,
  },
  {
    id: '3',
    name: 'Weekly progress report',
    description: 'Generate and send weekly project progress report',
    trigger: 'Schedule: Every Monday at 9:00 AM',
    actions: ['Generate report', 'Send email to team', 'Post to Slack'],
    enabled: false,
    runsCount: 12,
  },
  {
    id: '4',
    name: 'Welcome new members',
    description: 'Send welcome message when a new member joins',
    trigger: 'New user added to workspace',
    actions: ['Send welcome email', 'Assign onboarding tasks', 'Notify admin'],
    enabled: true,
    lastRun: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    runsCount: 24,
  },
];

const triggerTypes = [
  { value: 'task_status', label: 'Task Status Change', icon: GitBranch },
  { value: 'schedule', label: 'Schedule', icon: Clock },
  { value: 'user_join', label: 'User Joins', icon: Plus },
  { value: 'project_create', label: 'Project Created', icon: CheckCircle },
];

const actionTypes = [
  { value: 'notify', label: 'Send Notification', icon: Bell },
  { value: 'email', label: 'Send Email', icon: Mail },
  { value: 'assign', label: 'Assign User', icon: Plus },
  { value: 'update', label: 'Update Field', icon: Settings },
];

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState(mockWorkflows);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newWorkflow, setNewWorkflow] = useState({
    name: '',
    description: '',
    trigger: '',
    actions: [] as string[],
  });

  const toggleWorkflow = (id: string) => {
    setWorkflows(workflows.map((w) => w.id === id ? { ...w, enabled: !w.enabled } : w));
  };

  const deleteWorkflow = (id: string) => {
    setWorkflows(workflows.filter((w) => w.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Workflows</h1>
          <p className="text-gray-500">Automate your project tasks</p>
        </div>
        <Button
          className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-500/25 rounded-xl"
          onClick={() => setShowCreateModal(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          New Workflow
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Workflows', value: workflows.length, color: 'from-violet-500 to-purple-400' },
          { label: 'Active', value: workflows.filter((w) => w.enabled).length, color: 'from-emerald-500 to-green-400' },
          { label: 'Total Runs', value: workflows.reduce((acc, w) => acc + w.runsCount, 0), color: 'from-blue-500 to-cyan-400' },
          { label: 'Triggers', value: new Set(workflows.map((w) => w.trigger.split(':')[0])).size, color: 'from-amber-500 to-orange-400' },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                  <Zap className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-500">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Workflows List */}
      {workflows.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-violet-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Zap className="h-10 w-10 text-violet-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No workflows yet</h3>
            <p className="text-gray-500 mb-6 max-w-sm mx-auto">
              Create your first workflow to automate repetitive tasks
            </p>
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Workflow
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {workflows.map((workflow) => (
            <Card key={workflow.id} className="hover:shadow-lg transition-all">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center",
                      workflow.enabled
                        ? "bg-gradient-to-br from-emerald-500 to-green-400"
                        : "bg-gray-100"
                    )}>
                      <Zap className={cn("h-6 w-6", workflow.enabled ? "text-white" : "text-gray-400")} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-gray-900">{workflow.name}</h3>
                        {workflow.enabled ? (
                          <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 text-xs font-medium rounded-full">
                            Active
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs font-medium rounded-full">
                            Paused
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{workflow.description}</p>
                      
                      {/* Trigger */}
                      <div className="flex items-center gap-2 mt-3 text-sm">
                        <span className="text-gray-500">Trigger:</span>
                        <span className="px-2 py-1 bg-violet-50 text-violet-600 rounded-lg font-medium">
                          {workflow.trigger}
                        </span>
                      </div>
                      
                      {/* Actions */}
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-sm text-gray-500">Actions:</span>
                        <div className="flex items-center gap-2 flex-wrap">
                          {workflow.actions.map((action, i) => (
                            <span key={i} className="flex items-center gap-1 text-sm">
                              <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-lg">{action}</span>
                              {i < workflow.actions.length - 1 && (
                                <ArrowRight className="h-3 w-3 text-gray-400" />
                              )}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
                        <span>{workflow.runsCount} runs</span>
                        {workflow.lastRun && (
                          <span>Last run: {new Date(workflow.lastRun).toLocaleDateString()}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleWorkflow(workflow.id)}
                      className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                      title={workflow.enabled ? 'Pause' : 'Enable'}
                    >
                      {workflow.enabled ? (
                        <ToggleRight className="h-6 w-6 text-emerald-500" />
                      ) : (
                        <ToggleLeft className="h-6 w-6 text-gray-400" />
                      )}
                    </button>
                    <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                      <Copy className="h-4 w-4 text-gray-400" />
                    </button>
                    <button
                      onClick={() => deleteWorkflow(workflow.id)}
                      className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="h-4 w-4 text-gray-400 hover:text-red-500" />
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Workflow Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Workflow"
        size="lg"
      >
        <form className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Workflow Name</label>
            <input
              type="text"
              value={newWorkflow.name}
              onChange={(e) => setNewWorkflow({ ...newWorkflow, name: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              placeholder="My workflow"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={newWorkflow.description}
              onChange={(e) => setNewWorkflow({ ...newWorkflow, description: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
              rows={2}
              placeholder="What does this workflow do?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Trigger</label>
            <div className="grid grid-cols-2 gap-3">
              {triggerTypes.map((trigger) => (
                <button
                  key={trigger.value}
                  type="button"
                  onClick={() => setNewWorkflow({ ...newWorkflow, trigger: trigger.label })}
                  className={cn(
                    "p-4 rounded-xl border-2 text-left transition-all",
                    newWorkflow.trigger === trigger.label
                      ? "border-violet-500 bg-violet-50"
                      : "border-gray-200 hover:border-gray-300"
                  )}
                >
                  <trigger.icon className={cn(
                    "h-5 w-5 mb-2",
                    newWorkflow.trigger === trigger.label ? "text-violet-600" : "text-gray-400"
                  )} />
                  <p className={cn(
                    "font-medium text-sm",
                    newWorkflow.trigger === trigger.label ? "text-violet-600" : "text-gray-900"
                  )}>{trigger.label}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Actions</label>
            <div className="grid grid-cols-2 gap-3">
              {actionTypes.map((action) => (
                <button
                  key={action.value}
                  type="button"
                  onClick={() => {
                    const actions = newWorkflow.actions.includes(action.label)
                      ? newWorkflow.actions.filter((a) => a !== action.label)
                      : [...newWorkflow.actions, action.label];
                    setNewWorkflow({ ...newWorkflow, actions });
                  }}
                  className={cn(
                    "p-4 rounded-xl border-2 text-left transition-all",
                    newWorkflow.actions.includes(action.label)
                      ? "border-violet-500 bg-violet-50"
                      : "border-gray-200 hover:border-gray-300"
                  )}
                >
                  <action.icon className={cn(
                    "h-5 w-5 mb-2",
                    newWorkflow.actions.includes(action.label) ? "text-violet-600" : "text-gray-400"
                  )} />
                  <p className={cn(
                    "font-medium text-sm",
                    newWorkflow.actions.includes(action.label) ? "text-violet-600" : "text-gray-900"
                  )}>{action.label}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t border-gray-100">
            <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button type="submit" className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700">
              Create Workflow
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
