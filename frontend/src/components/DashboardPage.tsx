import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  FolderKanban,
  CheckCircle,
  Users,
  DollarSign,
  TrendingUp,
  ArrowRight,
  Plus,
  FileText,
} from 'lucide-react';
import { api } from '@/services/api';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatDate, formatCurrency, getStatusColor } from '@/utils/cn';
import type { Project } from '@/types';

export default function DashboardPage() {
  const { data: projects } = useQuery({
    queryKey: ['projects'],
    queryFn: () => api.get('/projects/projects/').then((res) => res.data),
  });

  const { data: subscription } = useQuery({
    queryKey: ['subscription'],
    queryFn: () => api.get('/billing/subscriptions/current/').then((res) => res.data),
    retry: false,
  });

  const { data: notifications } = useQuery({
    queryKey: ['notifications-unread'],
    queryFn: () => api.get('/notifications/notifications/unread_count/').then((res) => res.data),
  });

  const stats = [
    {
      name: 'Total Projects',
      value: projects?.count || 0,
      icon: FolderKanban,
      gradient: 'from-blue-500 to-cyan-400',
      bg: 'bg-blue-50',
      text: 'text-blue-600',
    },
    {
      name: 'Active Tasks',
      value: projects?.results?.reduce((acc: number, p: Project) => acc + p.tasks_count, 0) || 0,
      icon: CheckCircle,
      gradient: 'from-emerald-500 to-teal-400',
      bg: 'bg-emerald-50',
      text: 'text-emerald-600',
    },
    {
      name: 'Team Members',
      value: 0,
      icon: Users,
      gradient: 'from-purple-500 to-pink-400',
      bg: 'bg-purple-50',
      text: 'text-purple-600',
    },
    {
      name: 'Monthly Revenue',
      value: subscription ? formatCurrency(0) : '$0',
      icon: DollarSign,
      gradient: 'from-amber-500 to-orange-400',
      bg: 'bg-amber-50',
      text: 'text-amber-600',
    },
  ];

  const recentProjects = projects?.results?.slice(0, 5) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500">Welcome back! Here's an overview of your projects.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.name} className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Projects */}
        <Card className="lg:col-span-2 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Recent Projects</h2>
              <Link to="/projects" className="text-sm font-medium text-violet-600 hover:text-violet-700 flex items-center gap-1">
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <CardContent className="p-0">
            {recentProjects.length === 0 ? (
              <div className="p-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FolderKanban className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-gray-500 mb-4">No projects yet</p>
                <Link to="/projects">
                  <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Project
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {recentProjects.map((project: Project) => (
                  <Link
                    key={project.id}
                    to={`/projects/${project.id}`}
                    className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white font-medium">
                        {project.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{project.name}</p>
                        <p className="text-sm text-gray-500">{project.completed_tasks}/{project.tasks_count} tasks</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                      {project.status.replace('_', ' ')}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Subscription Info */}
        <Card className="overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">Subscription</h2>
          </div>
          <CardContent className="p-6">
            {subscription ? (
              <div className="space-y-4">
                <div className="text-center p-6 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white">
                  <p className="text-2xl font-bold">{subscription.plan?.name}</p>
                  <p className="text-white/80 mt-1">{subscription.status}</p>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Billing Cycle</span>
                    <span className="font-medium">{subscription.billing_interval}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Renewal Date</span>
                    <span className="font-medium">{formatDate(subscription.current_period_end)}</span>
                  </div>
                </div>
                <Link to="/billing">
                  <Button variant="outline" className="w-full rounded-xl">
                    Manage Subscription
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="text-center py-6">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <DollarSign className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-gray-500 mb-4">No active subscription</p>
                <Link to="/billing">
                  <Button className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700">
                    View Plans
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
        </div>
        <CardContent className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link to="/projects">
              <div className="p-6 rounded-2xl border border-gray-100 hover:border-violet-200 hover:bg-violet-50/50 transition-all duration-200 text-center group cursor-pointer">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <FolderKanban className="h-6 w-6 text-white" />
                </div>
                <p className="font-medium text-gray-900">New Project</p>
              </div>
            </Link>
            <Link to="/analytics">
              <div className="p-6 rounded-2xl border border-gray-100 hover:border-violet-200 hover:bg-violet-50/50 transition-all duration-200 text-center group cursor-pointer">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-400 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
                <p className="font-medium text-gray-900">View Reports</p>
              </div>
            </Link>
            <Link to="/billing">
              <div className="p-6 rounded-2xl border border-gray-100 hover:border-violet-200 hover:bg-violet-50/50 transition-all duration-200 text-center group cursor-pointer">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-400 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <DollarSign className="h-6 w-6 text-white" />
                </div>
                <p className="font-medium text-gray-900">Invoices</p>
              </div>
            </Link>
            <Link to="/settings">
              <div className="p-6 rounded-2xl border border-gray-100 hover:border-violet-200 hover:bg-violet-50/50 transition-all duration-200 text-center group cursor-pointer">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-400 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <Users className="h-6 w-6 text-white" />
                </div>
                <p className="font-medium text-gray-900">Settings</p>
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
