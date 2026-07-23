import { useState } from 'react';
import {
  Plus,
  MoreVertical,
  Calendar,
  MessageSquare,
  Paperclip,
  GripVertical,
  Filter,
  Search,
  CheckCircle,
  Clock,
  AlertCircle,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/utils/cn';

interface KanbanTask {
  id: string;
  title: string;
  description?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  assignee?: { name: string; avatar: string };
  due_date?: string;
  tags: string[];
  subtasks?: number;
  subtasksDone?: number;
  comments?: number;
  attachments?: number;
}

interface Column {
  id: string;
  title: string;
  color: string;
  dotColor: string;
  tasks: KanbanTask[];
}

const initialColumns: Column[] = [
  {
    id: 'backlog',
    title: 'Backlog',
    color: 'bg-gray-100',
    dotColor: 'bg-gray-400',
    tasks: [
      { id: '1', title: 'Research competitors', priority: 'LOW', tags: ['research'], comments: 2 },
      { id: '2', title: 'Define user personas', priority: 'MEDIUM', tags: ['design'], assignee: { name: 'Jane Smith', avatar: 'JS' } },
    ],
  },
  {
    id: 'todo',
    title: 'To Do',
    color: 'bg-blue-50',
    dotColor: 'bg-blue-500',
    tasks: [
      { id: '3', title: 'Design landing page', priority: 'HIGH', tags: ['design', 'marketing'], due_date: '2024-03-15', assignee: { name: 'John Doe', avatar: 'JD' }, subtasks: 5, subtasksDone: 2, comments: 4, attachments: 2 },
      { id: '4', title: 'Set up CI/CD pipeline', priority: 'MEDIUM', tags: ['devops'], assignee: { name: 'Mike Wilson', avatar: 'MW' } },
      { id: '5', title: 'Create API documentation', priority: 'LOW', tags: ['docs'], comments: 1 },
    ],
  },
  {
    id: 'in-progress',
    title: 'In Progress',
    color: 'bg-violet-50',
    dotColor: 'bg-violet-500',
    tasks: [
      { id: '6', title: 'Implement authentication', priority: 'URGENT', tags: ['backend', 'security'], assignee: { name: 'John Doe', avatar: 'JD' }, subtasks: 8, subtasksDone: 5, comments: 6, attachments: 1 },
      { id: '7', title: 'Build dashboard components', priority: 'HIGH', tags: ['frontend'], assignee: { name: 'Jane Smith', avatar: 'JS' }, due_date: '2024-03-10', comments: 3 },
    ],
  },
  {
    id: 'review',
    title: 'In Review',
    color: 'bg-amber-50',
    dotColor: 'bg-amber-500',
    tasks: [
      { id: '8', title: 'Update user profile page', priority: 'MEDIUM', tags: ['frontend'], assignee: { name: 'Mike Wilson', avatar: 'MW' }, comments: 2, attachments: 1 },
    ],
  },
  {
    id: 'done',
    title: 'Done',
    color: 'bg-emerald-50',
    dotColor: 'bg-emerald-500',
    tasks: [
      { id: '9', title: 'Set up project repository', priority: 'LOW', tags: ['devops'], assignee: { name: 'John Doe', avatar: 'JD' } },
      { id: '10', title: 'Create database schema', priority: 'HIGH', tags: ['backend'], assignee: { name: 'Jane Smith', avatar: 'JS' }, subtasks: 3, subtasksDone: 3 },
    ],
  },
];

const priorityConfig = {
  LOW: { label: 'Low', color: 'bg-gray-100 text-gray-600' },
  MEDIUM: { label: 'Medium', color: 'bg-amber-50 text-amber-700' },
  HIGH: { label: 'High', color: 'bg-orange-50 text-orange-700' },
  URGENT: { label: 'Urgent', color: 'bg-red-50 text-red-700' },
};

const tagColors: Record<string, string> = {
  design: 'bg-purple-100 text-purple-700',
  frontend: 'bg-blue-100 text-blue-700',
  backend: 'bg-green-100 text-green-700',
  devops: 'bg-cyan-100 text-cyan-700',
  docs: 'bg-gray-100 text-gray-600',
  research: 'bg-pink-100 text-pink-700',
  marketing: 'bg-yellow-100 text-yellow-700',
  security: 'bg-red-100 text-red-700',
};

export default function KanbanPage() {
  const [columns, setColumns] = useState(initialColumns);
  const [search, setSearch] = useState('');
  const [draggedTask, setDraggedTask] = useState<KanbanTask | null>(null);
  const [dragSourceColumn, setDragSourceColumn] = useState<string | null>(null);

  const handleDragStart = (task: KanbanTask, columnId: string) => {
    setDraggedTask(task);
    setDragSourceColumn(columnId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetColumnId: string) => {
    if (!draggedTask || !dragSourceColumn) return;

    const newColumns = columns.map((col) => {
      if (col.id === dragSourceColumn) {
        return { ...col, tasks: col.tasks.filter((t) => t.id !== draggedTask.id) };
      }
      if (col.id === targetColumnId) {
        return { ...col, tasks: [...col.tasks, draggedTask] };
      }
      return col;
    });

    setColumns(newColumns);
    setDraggedTask(null);
    setDragSourceColumn(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kanban Board</h1>
          <p className="text-gray-500">Drag and drop tasks between columns</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 rounded-xl">
            <Plus className="h-4 w-4 mr-2" />
            Add Task
          </Button>
        </div>
      </div>

      {/* Board */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map((column) => (
          <div
            key={column.id}
            className="flex-shrink-0 w-80"
            onDragOver={handleDragOver}
            onDrop={() => handleDrop(column.id)}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${column.dotColor}`} />
                <h3 className="font-semibold text-gray-900">{column.title}</h3>
                <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-medium rounded-full">
                  {column.tasks.length}
                </span>
              </div>
              <button className="p-1 rounded-lg hover:bg-gray-100">
                <MoreVertical className="h-4 w-4 text-gray-400" />
              </button>
            </div>

            {/* Tasks */}
            <div className="space-y-3 min-h-[200px] p-2 bg-gray-50/50 rounded-2xl">
              {column.tasks
                .filter((task) => task.title.toLowerCase().includes(search.toLowerCase()))
                .map((task) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={() => handleDragStart(task, column.id)}
                    className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 cursor-grab active:cursor-grabbing hover:shadow-md transition-all group"
                  >
                    {/* Tags */}
                    {task.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {task.tags.map((tag) => (
                          <span
                            key={tag}
                            className={cn("px-2 py-0.5 text-xs font-medium rounded-md", tagColors[tag] || 'bg-gray-100 text-gray-600')}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Title */}
                    <h4 className="font-medium text-gray-900 mb-2 group-hover:text-violet-600 transition-colors">
                      {task.title}
                    </h4>

                    {/* Description */}
                    {task.description && (
                      <p className="text-sm text-gray-500 mb-3 line-clamp-2">{task.description}</p>
                    )}

                    {/* Subtasks Progress */}
                    {task.subtasks !== undefined && (
                      <div className="mb-3">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-gray-500">Progress</span>
                          <span className="font-medium">{task.subtasksDone}/{task.subtasks}</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full"
                            style={{ width: `${((task.subtasksDone || 0) / task.subtasks) * 100}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Footer */}
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                      <div className="flex items-center gap-3">
                        {/* Priority */}
                        <span className={cn("px-2 py-0.5 text-xs font-medium rounded", priorityConfig[task.priority].color)}>
                          {priorityConfig[task.priority].label}
                        </span>

                        {/* Due Date */}
                        {task.due_date && (
                          <span className="flex items-center gap-1 text-xs text-gray-500">
                            <Calendar className="h-3.5 w-3.5" />
                            {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Comments */}
                        {task.comments !== undefined && task.comments > 0 && (
                          <span className="flex items-center gap-1 text-xs text-gray-500">
                            <MessageSquare className="h-3.5 w-3.5" />
                            {task.comments}
                          </span>
                        )}

                        {/* Attachments */}
                        {task.attachments !== undefined && task.attachments > 0 && (
                          <span className="flex items-center gap-1 text-xs text-gray-500">
                            <Paperclip className="h-3.5 w-3.5" />
                            {task.attachments}
                          </span>
                        )}

                        {/* Assignee */}
                        {task.assignee && (
                          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white text-xs font-medium" title={task.assignee.name}>
                            {task.assignee.avatar}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

              {/* Add Task Button */}
              <button className="w-full p-3 border-2 border-dashed border-gray-200 rounded-xl text-sm text-gray-500 hover:border-violet-300 hover:text-violet-600 hover:bg-violet-50/50 transition-all flex items-center justify-center gap-2">
                <Plus className="h-4 w-4" />
                Add Task
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
