import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart,
} from 'recharts';
import { Plus, FileText, Layout, TrendingUp, TrendingDown, ArrowRight, BarChart3 } from 'lucide-react';
import { api } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { formatDate } from '@/utils/cn';
import type { Report, Dashboard } from '@/types';

const COLORS = ['#8b5cf6', '#6366f1', '#06b6d4', '#10b981'];

export default function AnalyticsPage() {
  const { data: overview } = useQuery({
    queryKey: ['analytics-overview'],
    queryFn: () => api.get('/analytics/metrics/overview/').then((res) => res.data),
  });

  const { data: reports } = useQuery({
    queryKey: ['reports'],
    queryFn: () => api.get('/analytics/reports/').then((res) => res.data),
  });

  const { data: dashboards } = useQuery({
    queryKey: ['dashboards'],
    queryFn: () => api.get('/analytics/dashboards/').then((res) => res.data),
  });

  const stats = [
    {
      name: 'Total Projects',
      value: overview?.total_projects || 0,
      change: '+12%',
      trend: 'up',
      gradient: 'from-violet-500 to-purple-400',
    },
    {
      name: 'Active Projects',
      value: overview?.active_projects || 0,
      change: '+5%',
      trend: 'up',
      gradient: 'from-indigo-500 to-blue-400',
    },
    {
      name: 'Total Tasks',
      value: overview?.total_tasks || 0,
      change: '+18%',
      trend: 'up',
      gradient: 'from-cyan-500 to-teal-400',
    },
    {
      name: 'Completed Tasks',
      value: overview?.completed_tasks || 0,
      change: '+24%',
      trend: 'up',
      gradient: 'from-emerald-500 to-green-400',
    },
  ];

  const projectStatusData = [
    { name: 'Total', value: overview?.total_projects || 0 },
    { name: 'Active', value: overview?.active_projects || 0 },
    { name: 'Completed', value: overview?.completed_tasks || 0 },
  ];

  const revenueData = [
    { name: 'Jan', revenue: 4000, expenses: 2400 },
    { name: 'Feb', revenue: 3000, expenses: 1398 },
    { name: 'Mar', revenue: 9800, expenses: 2000 },
    { name: 'Apr', revenue: 3908, expenses: 2780 },
    { name: 'May', revenue: 4800, expenses: 1808 },
    { name: 'Jun', revenue: 3800, expenses: 2300 },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-500">Track your project performance and metrics</p>
        </div>
        <div className="flex gap-3">
          <Link to="/analytics/reports">
            <Button variant="outline" className="rounded-xl">
              <FileText className="h-4 w-4 mr-2" />
              Reports
            </Button>
          </Link>
          <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-500/25 rounded-xl">
            <Plus className="h-4 w-4 mr-2" />
            New Report
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.name} className="overflow-hidden hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.name}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  <div className="flex items-center gap-1 mt-2">
                    {stat.trend === 'up' ? (
                      <TrendingUp className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    )}
                    <span className={`text-sm font-medium ${stat.trend === 'up' ? 'text-emerald-500' : 'text-red-500'}`}>
                      {stat.change}
                    </span>
                    <span className="text-xs text-gray-400">vs last month</span>
                  </div>
                </div>
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg`}>
                  <BarChart3 className="h-7 w-7 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-gray-100">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Revenue Overview</CardTitle>
              <span className="text-sm text-gray-500">Last 6 months</span>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                  <YAxis stroke="#9ca3af" fontSize={12} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                    formatter={(value) => [`$${value}`, 'Revenue']}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Project Status Pie Chart */}
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-gray-100">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Project Distribution</CardTitle>
              <span className="text-sm text-gray-500">All projects</span>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={projectStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {projectStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-4">
              {projectStatusData.map((item, index) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                  <span className="text-sm text-gray-600">{item.name}: {item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reports & Dashboards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Reports */}
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-gray-100">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Recent Reports</CardTitle>
              <Link to="/analytics/reports" className="text-sm font-medium text-violet-600 hover:text-violet-700 flex items-center gap-1">
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {reports?.results?.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FileText className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-gray-500 mb-4">No reports yet</p>
                <Link to="/analytics/reports/new">
                  <Button className="rounded-xl">Create Report</Button>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {reports?.results?.slice(0, 4).map((report: Report) => (
                  <div key={report.id} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
                        <FileText className="h-5 w-5 text-violet-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{report.name}</p>
                        <p className="text-sm text-gray-500">{report.report_type}</p>
                      </div>
                    </div>
                    <div className="text-right text-sm text-gray-500">
                      {report.last_generated ? formatDate(report.last_generated) : 'Never'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Dashboards */}
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-gray-100">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">My Dashboards</CardTitle>
              <Link to="/analytics/dashboards/new" className="text-sm font-medium text-violet-600 hover:text-violet-700 flex items-center gap-1">
                Create new <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {dashboards?.results?.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Layout className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-gray-500 mb-4">No dashboards yet</p>
                <Link to="/analytics/dashboards/new">
                  <Button className="rounded-xl">Create Dashboard</Button>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {dashboards?.results?.slice(0, 4).map((dashboard: Dashboard) => (
                  <div key={dashboard.id} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                        <Layout className="h-5 w-5 text-indigo-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{dashboard.name}</p>
                        <p className="text-sm text-gray-500">{dashboard.widgets_count} widgets</p>
                      </div>
                    </div>
                    {dashboard.is_default && (
                      <span className="px-3 py-1 bg-violet-50 text-violet-600 text-xs font-medium rounded-full">
                        Default
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
