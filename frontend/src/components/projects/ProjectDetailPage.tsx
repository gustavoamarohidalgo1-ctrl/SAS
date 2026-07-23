import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Plus,
  Calendar,
  Users,
  CheckCircle,
  Clock,
  MoreVertical,
  FileText,
  MessageSquare,
  Paperclip,
  Filter,
  Search,
  GripVertical,
  Edit2,
  Trash2,
  AlertCircle,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { api } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { formatDate, getStatusColor, getInitials } from '@/utils/cn';
import type { Project, Task } from '@/types';

const taskStatusConfig = {
  TODO: { label: 'To Do', color: 'bg-gray-100 text-gray-700', dot: 'bg-gray-400' },
  IN_PROGRESS: { label: 'In Progress', color: 'bg-blue-50 text-blue-700', dot: 'bg-blue-500' },
  IN_REVIEW: { label: 'In Review', color: 'bg-purple-50 text-purple-700', dot: 'bg-purple-500' },
  DONE: { label: 'Done', color: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
};

const priorityConfig = {
  LOW: { label: 'Low', color: 'bg-gray-100 text-gray-600' },
  MEDIUM: { label: 'Medium', color: 'bg-amber-50 text-amber-700' },
  HIGH: { label: 'High', color: 'bg-orange-50 text-orange-700' },
  URGENT: { label: 'Urgent', color: 'bg-red-50 text-red-700' },
};

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'tasks' | 'members' | 'activity'>('tasks');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', status: 'TODO' as Task['status'], priority: 'MEDIUM' as Task['priority'] });

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => api.get(`/projects/projects/${id}/`).then((res) => res.data),
  });

  const { data: tasksData } = useQuery({
    queryKey: ['tasks', id, statusFilter],
    queryFn: () => {
      const params = statusFilter !== 'all' ? `?status=${statusFilter}` : '';
      return api.get(`/projects/projects/${id}/tasks/${params}`).then((res) => res.data);
    },
  });

  const createTaskMutation = useMutation({
    mutationFn: (data: typeof newTask) => api.post(`/projects/projects/${id}/tasks/`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', id] });
      setShowNewTaskModal(false);
      setNewTask({ title: '', description: '', status: 'TODO', priority: 'MEDIUM' });
    },
  });

  const tasks: Task[] = tasksData?.results || [];
  const taskCounts = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === 'TODO').length,
    inProgress: tasks.filter((t) => t.status === 'IN_PROGRESS').length,
    inReview: tasks.filter((t) => t.status === 'IN_REVIEW').length,
    done: tasks.filter((t) => t.status === 'DONE').length,
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-100 rounded-lg w-48 animate-pulse" />
        <div className="h-48 bg-gray-100 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Project not found</p>
        <Link to="/projects" className="text-violet-600 hover:underline mt-2 inline-block">
          Back to Projects
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            to="/projects"
            className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-gray-500" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white font-bold">
                {project.name.charAt(0)}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
                <p className="text-gray-500 text-sm">{project.description || 'No description'}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-xl">
            <Edit2 className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <Button
            className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 rounded-xl"
            onClick={() => setShowNewTaskModal(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Task
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Tasks', value: taskCounts.total, icon: FileText, color: 'from-violet-500 to-purple-400' },
          { label: 'To Do', value: taskCounts.todo, icon: Clock, color: 'from-gray-500 to-gray-400' },
          { label: 'In Progress', value: taskCounts.inProgress, icon: AlertCircle, color: 'from-blue-500 to-cyan-400' },
          { label: 'Completed', value: taskCounts.done, icon: CheckCircle, color: 'from-emerald-500 to-green-400' },
        ].map((stat) => (
          <Card key={stat.label} className="overflow-hidden">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                  <stat.icon className="h-5 w-5 text-white" />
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

      {/* Progress */}
      <Card className="overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-700">Project Progress</span>
            <span className="text-sm font-bold text-gray-900">
              {taskCounts.total > 0 ? Math.round((taskCounts.done / taskCounts.total) * 100) : 0}%
            </span>
          </div>
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full transition-all duration-700"
              style={{ width: `${taskCounts.total > 0 ? (taskCounts.done / taskCounts.total) * 100 : 0}%` }}
            />
          </div>
          <div className="flex justify-between mt-3 text-xs text-gray-500">
            <span>{taskCounts.done} completed</span>
            <span>{taskCounts.total - taskCounts.done} remaining</span>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {(['tasks', 'members', 'activity'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Tasks */}
      {activeTab === 'tasks' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            {['all', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  statusFilter === status
                    ? 'bg-violet-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status === 'all' ? 'All' : taskStatusConfig[status as keyof typeof taskStatusConfig]?.label}
              </button>
            ))}
          </div>

          {/* Task list */}
          {tasks.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <CheckCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">No tasks yet</p>
                <Button onClick={() => setShowNewTaskModal(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Task
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {tasks.map((task) => {
                const status = taskStatusConfig[task.status];
                const priority = priorityConfig[task.priority];
                return (
                  <Card key={task.id} className="hover:shadow-md transition-all cursor-pointer group">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <GripVertical className="h-5 w-5 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className={`w-2 h-2 rounded-full ${status.dot}`} />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 group-hover:text-violet-600 transition-colors">
                            {task.title}
                          </p>
                          {task.description && (
                            <p className="text-sm text-gray-500 truncate mt-1">{task.description}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`px-2 py-1 rounded-md text-xs font-medium ${priority.color}`}>
                            {priority.label}
                          </span>
                          <span className={`px-2 py-1 rounded-md text-xs font-medium ${status.color}`}>
                            {status.label}
                          </span>
                          {task.assigned_to && (
                            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white text-xs font-medium">
                              {getInitials(task.assigned_to.first_name, task.assigned_to.last_name)}
                            </div>
                          )}
                          {task.due_date && (
                            <span className="text-xs text-gray-500 flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" />
                              {formatDate(task.due_date)}
                            </span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Members */}
      {activeTab === 'members' && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-gray-900">Team Members</h3>
              <Button variant="outline" size="sm" className="rounded-xl">
                <Plus className="h-4 w-4 mr-2" />
                Invite
              </Button>
            </div>
            <div className="space-y-4">
              {project.members?.map((member: any) => (
                <div key={member.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white font-medium">
                      {getInitials(member.first_name, member.last_name)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{member.full_name || member.username}</p>
                      <p className="text-sm text-gray-500">{member.email}</p>
                    </div>
                  </div>
                  <span className="px-3 py-1 bg-violet-50 text-violet-600 text-xs font-medium rounded-lg">
                    {member.role}
                  </span>
                </div>
              ))}
              {(!project.members || project.members.length === 0) && (
                <p className="text-gray-500 text-center py-8">No members yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Activity */}
      {activeTab === 'activity' && (
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold text-gray-900 mb-6">Recent Activity</h3>
            <div className="space-y-6">
              {[
                { user: 'John Doe', action: 'completed task', target: 'Update homepage design', time: '2 hours ago', color: 'bg-emerald-500' },
                { user: 'Jane Smith', action: 'created task', target: 'Implement authentication', time: '4 hours ago', color: 'bg-blue-500' },
                { user: 'John Doe', action: 'commented on', target: 'Database schema', time: '6 hours ago', color: 'bg-purple-500' },
              ].map((activity, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className={`w-8 h-8 rounded-full ${activity.color} flex items-center justify-center text-white text-xs font-medium`}>
                    {activity.user.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm text-gray-900">
                      <span className="font-medium">{activity.user}</span>
                      {' '}{activity.action}{' '}
                      <span className="font-medium text-violet-600">{activity.target}</span>
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* New Task Modal */}
      <Modal
        isOpen={showNewTaskModal}
        onClose={() => setShowNewTaskModal(false)}
        title="Create New Task"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createTaskMutation.mutate(newTask);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
            <input
              type="text"
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              placeholder="Task title"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
              rows={3}
              placeholder="Optional description"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={newTask.status}
                onChange={(e) => setNewTask({ ...newTask, status: e.target.value as Task['status'] })}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="IN_REVIEW">In Review</option>
                <option value="DONE">Done</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
              <select
                value={newTask.priority}
                onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as Task['priority'] })}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-4">
            <Button type="button" variant="outline" onClick={() => setShowNewTaskModal(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createTaskMutation.isPending}>
              {createTaskMutation.isPending ? 'Creating...' : 'Create Task'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
