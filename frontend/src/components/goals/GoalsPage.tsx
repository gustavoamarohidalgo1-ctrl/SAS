import { useState } from 'react';
import {
  Target,
  Plus,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  Circle,
  ChevronDown,
  ChevronRight,
  Calendar,
  User,
  MoreVertical,
  Edit2,
  Trash2,
  Flag,
  Award,
  BarChart3,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/utils/cn';

interface KeyResult {
  id: string;
  title: string;
  progress: number;
  target: number;
  current: number;
  unit: string;
  status: 'on_track' | 'at_risk' | 'behind';
}

interface Objective {
  id: string;
  title: string;
  description: string;
  progress: number;
  due_date: string;
  owner: string;
  key_results: KeyResult[];
  status: 'active' | 'completed' | 'paused';
}

const mockObjectives: Objective[] = [
  {
    id: '1',
    title: 'Increase User Engagement',
    description: 'Drive higher user engagement across the platform',
    progress: 68,
    due_date: '2024-06-30',
    owner: 'John Doe',
    status: 'active',
    key_results: [
      { id: '1', title: 'Increase daily active users by 25%', progress: 80, target: 10000, current: 8000, unit: 'users', status: 'on_track' },
      { id: '2', title: 'Improve session duration to 10 minutes', progress: 60, target: 10, current: 6, unit: 'minutes', status: 'at_risk' },
      { id: '3', title: 'Achieve 40% weekly retention rate', progress: 45, target: 40, current: 18, unit: '%', status: 'behind' },
    ],
  },
  {
    id: '2',
    title: 'Launch New Features',
    description: 'Deliver key product features on schedule',
    progress: 45,
    due_date: '2024-09-30',
    owner: 'Jane Smith',
    status: 'active',
    key_results: [
      { id: '4', title: 'Launch kanban board feature', progress: 100, target: 1, current: 1, unit: 'feature', status: 'on_track' },
      { id: '5', title: 'Complete API v2 documentation', progress: 70, target: 100, current: 70, unit: '%', status: 'on_track' },
      { id: '6', title: 'Release mobile app beta', progress: 20, target: 1, current: 0.2, unit: 'release', status: 'behind' },
    ],
  },
  {
    id: '3',
    title: 'Improve Revenue',
    description: 'Grow MRR and reduce churn',
    progress: 82,
    due_date: '2024-12-31',
    owner: 'Mike Wilson',
    status: 'active',
    key_results: [
      { id: '7', title: 'Grow MRR to $50,000', progress: 90, target: 50000, current: 45000, unit: '$', status: 'on_track' },
      { id: '8', title: 'Reduce churn to below 5%', progress: 75, target: 5, current: 6.5, unit: '%', status: 'at_risk' },
      { id: '9', title: 'Achieve 95% customer satisfaction', progress: 85, target: 95, current: 80.75, unit: '%', status: 'on_track' },
    ],
  },
  {
    id: '4',
    title: 'Build High-Performance Team',
    description: 'Attract and retain top talent',
    progress: 100,
    due_date: '2024-03-31',
    owner: 'Sarah Johnson',
    status: 'completed',
    key_results: [
      { id: '10', title: 'Hire 5 senior engineers', progress: 100, target: 5, current: 5, unit: 'hires', status: 'on_track' },
      { id: '11', title: 'Achieve employee satisfaction score of 4.5', progress: 100, target: 4.5, current: 4.6, unit: '/5', status: 'on_track' },
    ],
  },
];

const statusConfig = {
  on_track: { label: 'On Track', color: 'bg-emerald-50 text-emerald-600', icon: TrendingUp },
  at_risk: { label: 'At Risk', color: 'bg-amber-50 text-amber-600', icon: AlertCircle },
  behind: { label: 'Behind', color: 'bg-red-50 text-red-600', icon: TrendingDown },
};

const objectiveStatusConfig = {
  active: { label: 'Active', color: 'bg-blue-50 text-blue-600' },
  completed: { label: 'Completed', color: 'bg-emerald-50 text-emerald-600' },
  paused: { label: 'Paused', color: 'bg-gray-100 text-gray-600' },
};

function AlertCircle(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  );
}

export default function GoalsPage() {
  const [objectives, setObjectives] = useState(mockObjectives);
  const [expandedObjective, setExpandedObjective] = useState<string | null>('1');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newObjective, setNewObjective] = useState({ title: '', description: '', due_date: '', owner: '' });

  const stats = {
    total: objectives.length,
    active: objectives.filter((o) => o.status === 'active').length,
    completed: objectives.filter((o) => o.status === 'completed').length,
    avgProgress: Math.round(objectives.reduce((acc, o) => acc + o.progress, 0) / objectives.length),
  };

  const toggleObjective = (id: string) => {
    setExpandedObjective(expandedObjective === id ? null : id);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Goals & OKRs</h1>
          <p className="text-gray-500">Track objectives and key results</p>
        </div>
        <Button
          className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-500/25 rounded-xl"
          onClick={() => setShowCreateModal(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          New Objective
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Objectives', value: stats.total, color: 'from-violet-500 to-purple-400' },
          { label: 'Active', value: stats.active, color: 'from-blue-500 to-cyan-400' },
          { label: 'Completed', value: stats.completed, color: 'from-emerald-500 to-green-400' },
          { label: 'Avg Progress', value: `${stats.avgProgress}%`, color: 'from-amber-500 to-orange-400' },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                  <Target className="h-5 w-5 text-white" />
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

      {/* Objectives List */}
      <div className="space-y-4">
        {objectives.map((objective) => {
          const isExpanded = expandedObjective === objective.id;
          const statusStyle = objectiveStatusConfig[objective.status];
          
          return (
            <Card key={objective.id} className="overflow-hidden">
              <div
                className="p-6 cursor-pointer hover:bg-gray-50/50 transition-colors"
                onClick={() => toggleObjective(objective.id)}
              >
                <div className="flex items-start gap-4">
                  <div className="flex items-center gap-3 flex-1">
                    <button className="p-1">
                      {isExpanded ? (
                        <ChevronDown className="h-5 w-5 text-gray-400" />
                      ) : (
                        <ChevronRight className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center",
                      objective.status === 'completed'
                        ? "bg-gradient-to-br from-emerald-500 to-green-400"
                        : "bg-gradient-to-br from-violet-500 to-indigo-500"
                    )}>
                      {objective.status === 'completed' ? (
                        <CheckCircle className="h-6 w-6 text-white" />
                      ) : (
                        <Target className="h-6 w-6 text-white" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-gray-900">{objective.title}</h3>
                        <span className={cn("px-2 py-0.5 text-xs font-medium rounded-full", statusStyle.color)}>
                          {statusStyle.label}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{objective.description}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">{objective.progress}%</p>
                      <p className="text-xs text-gray-500">Progress</p>
                    </div>
                    <div className="w-32">
                      <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all duration-500",
                            objective.progress >= 70 ? "bg-gradient-to-r from-emerald-500 to-green-400" :
                            objective.progress >= 40 ? "bg-gradient-to-r from-amber-500 to-orange-400" :
                            "bg-gradient-to-r from-red-500 to-pink-400"
                          )}
                          style={{ width: `${objective.progress}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-right text-sm">
                      <p className="text-gray-500">Due {new Date(objective.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                      <p className="text-gray-500 flex items-center gap-1 justify-end">
                        <User className="h-3.5 w-3.5" />
                        {objective.owner}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Expanded Key Results */}
              {isExpanded && (
                <div className="border-t border-gray-100 p-6 bg-gray-50/50">
                  <h4 className="font-medium text-gray-900 mb-4">Key Results</h4>
                  <div className="space-y-4">
                    {objective.key_results.map((kr) => {
                      const krStatus = statusConfig[kr.status];
                      const StatusIcon = krStatus.icon;
                      return (
                        <div key={kr.id} className="flex items-center gap-4 p-4 bg-white rounded-xl">
                          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", krStatus.color)}>
                            <StatusIcon className="h-5 w-5" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{kr.title}</p>
                            <p className="text-sm text-gray-500">
                              {kr.current} / {kr.target} {kr.unit}
                            </p>
                          </div>
                          <div className="w-48">
                            <div className="flex items-center justify-between text-sm mb-1">
                              <span className={cn("px-2 py-0.5 text-xs font-medium rounded", krStatus.color)}>
                                {krStatus.label}
                              </span>
                              <span className="font-medium">{kr.progress}%</span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className={cn(
                                  "h-full rounded-full transition-all duration-500",
                                  kr.progress >= 70 ? "bg-emerald-500" :
                                  kr.progress >= 40 ? "bg-amber-500" :
                                  "bg-red-500"
                                )}
                                style={{ width: `${kr.progress}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Create Objective Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Objective"
        size="lg"
      >
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Objective Title</label>
            <input
              type="text"
              value={newObjective.title}
              onChange={(e) => setNewObjective({ ...newObjective, title: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              placeholder="What do you want to achieve?"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={newObjective.description}
              onChange={(e) => setNewObjective({ ...newObjective, description: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
              rows={2}
              placeholder="Describe the objective..."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Due Date</label>
              <input
                type="date"
                value={newObjective.due_date}
                onChange={(e) => setNewObjective({ ...newObjective, due_date: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Owner</label>
              <input
                type="text"
                value={newObjective.owner}
                onChange={(e) => setNewObjective({ ...newObjective, owner: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
                placeholder="Owner name"
              />
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-4 border-t border-gray-100">
            <Button variant="outline" onClick={() => setShowCreateModal(false)}>Cancel</Button>
            <Button onClick={() => {
              if (newObjective.title) {
                setObjectives([...objectives, {
                  id: Date.now().toString(),
                  ...newObjective,
                  progress: 0,
                  status: 'active',
                  key_results: [],
                }]);
                setShowCreateModal(false);
                setNewObjective({ title: '', description: '', due_date: '', owner: '' });
              }
            }}>Create Objective</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
