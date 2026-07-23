import { useState } from 'react';
import {
  FileText,
  Plus,
  Download,
  Calendar,
  BarChart3,
  PieChart,
  TrendingUp,
  Clock,
  Users,
  FolderKanban,
  Filter,
  Eye,
  Trash2,
  Copy,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/utils/cn';

interface Report {
  id: string;
  name: string;
  type: string;
  description: string;
  created_at: string;
  last_generated: string;
  status: 'ready' | 'generating' | 'scheduled';
}

const mockReports: Report[] = [
  { id: '1', name: 'Weekly Project Summary', type: 'project', description: 'Overview of all projects progress', created_at: new Date(Date.now() - 86400000 * 7).toISOString(), last_generated: new Date(Date.now() - 86400000).toISOString(), status: 'ready' },
  { id: '2', name: 'Team Performance', type: 'team', description: 'Individual team member contributions', created_at: new Date(Date.now() - 86400000 * 14).toISOString(), last_generated: new Date(Date.now() - 86400000 * 2).toISOString(), status: 'ready' },
  { id: '3', name: 'Time Tracking Report', type: 'time', description: 'Detailed time tracking analysis', created_at: new Date(Date.now() - 86400000 * 30).toISOString(), last_generated: new Date(Date.now() - 86400000 * 3).toISOString(), status: 'ready' },
  { id: '4', name: 'Billing Overview', type: 'billing', description: 'Monthly billing and subscription stats', created_at: new Date(Date.now() - 86400000 * 5).toISOString(), last_generated: new Date().toISOString(), status: 'generating' },
  { id: '5', name: 'Sprint Retrospective', type: 'custom', description: 'Sprint velocity and completion rates', created_at: new Date(Date.now() - 86400000 * 10).toISOString(), last_generated: new Date(Date.now() - 86400000 * 5).toISOString(), status: 'scheduled' },
];

const reportTypes = [
  { value: 'project', label: 'Project Reports', icon: FolderKanban },
  { value: 'team', label: 'Team Reports', icon: Users },
  { value: 'time', label: 'Time Reports', icon: Clock },
  { value: 'billing', label: 'Billing Reports', icon: BarChart3 },
  { value: 'custom', label: 'Custom Reports', icon: FileText },
];

const typeConfig: Record<string, { color: string; bg: string }> = {
  project: { color: 'text-violet-600', bg: 'bg-violet-50' },
  team: { color: 'text-blue-600', bg: 'bg-blue-50' },
  time: { color: 'text-emerald-600', bg: 'bg-emerald-50' },
  billing: { color: 'text-amber-600', bg: 'bg-amber-50' },
  custom: { color: 'text-purple-600', bg: 'bg-purple-50' },
};

const statusConfig: Record<string, { label: string; color: string }> = {
  ready: { label: 'Ready', color: 'bg-emerald-50 text-emerald-600' },
  generating: { label: 'Generating', color: 'bg-amber-50 text-amber-600' },
  scheduled: { label: 'Scheduled', color: 'bg-blue-50 text-blue-600' },
};

export default function ReportsPage() {
  const [reports, setReports] = useState(mockReports);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeType, setActiveType] = useState('all');
  const [newReport, setNewReport] = useState({ name: '', type: 'project', description: '', schedule: 'manual' });

  const filteredReports = reports.filter((r) => activeType === 'all' || r.type === activeType);

  const handleCreateReport = () => {
    const report: Report = {
      id: Date.now().toString(),
      name: newReport.name,
      type: newReport.type,
      description: newReport.description,
      created_at: new Date().toISOString(),
      last_generated: new Date().toISOString(),
      status: 'ready',
    };
    setReports([report, ...reports]);
    setShowCreateModal(false);
    setNewReport({ name: '', type: 'project', description: '', schedule: 'manual' });
  };

  const deleteReport = (id: string) => {
    setReports(reports.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
          <p className="text-gray-500">Generate and manage project reports</p>
        </div>
        <Button
          className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-500/25 rounded-xl"
          onClick={() => setShowCreateModal(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Report
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Reports', value: reports.length, color: 'from-violet-500 to-purple-400' },
          { label: 'Ready', value: reports.filter((r) => r.status === 'ready').length, color: 'from-emerald-500 to-green-400' },
          { label: 'Generating', value: reports.filter((r) => r.status === 'generating').length, color: 'from-amber-500 to-orange-400' },
          { label: 'Scheduled', value: reports.filter((r) => r.status === 'scheduled').length, color: 'from-blue-500 to-cyan-400' },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                  <FileText className="h-5 w-5 text-white" />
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

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveType('all')}
          className={cn(
            "px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all",
            activeType === 'all'
              ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25'
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          )}
        >
          All Reports
        </button>
        {reportTypes.map((type) => (
          <button
            key={type.value}
            onClick={() => setActiveType(type.value)}
            className={cn(
              "px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all flex items-center gap-2",
              activeType === type.value
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            )}
          >
            <type.icon className="h-4 w-4" />
            {type.label}
          </button>
        ))}
      </div>

      {/* Reports Grid */}
      {filteredReports.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-violet-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FileText className="h-10 w-10 text-violet-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No reports found</h3>
            <p className="text-gray-500 mb-6">Create your first report to get started</p>
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Report
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredReports.map((report) => {
            const typeStyle = typeConfig[report.type] || typeConfig.custom;
            const statusStyle = statusConfig[report.status];
            return (
              <Card key={report.id} className="hover:shadow-lg transition-all group">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 rounded-2xl ${typeStyle.bg} flex items-center justify-center`}>
                      <FileText className={`h-6 w-6 ${typeStyle.color}`} />
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusStyle.color}`}>
                      {statusStyle.label}
                    </span>
                  </div>

                  <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-violet-600 transition-colors">
                    {report.name}
                  </h3>
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2">{report.description}</p>

                  <div className="text-xs text-gray-500 mb-4">
                    <p>Last generated: {new Date(report.last_generated).toLocaleDateString()}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" className="flex-1 rounded-xl">
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1 rounded-xl">
                      <Download className="h-4 w-4 mr-1" />
                      Export
                    </Button>
                    <button
                      onClick={() => deleteReport(report.id)}
                      className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="h-4 w-4 text-gray-400 hover:text-red-500" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Report Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Report"
        size="lg"
      >
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Report Name</label>
            <input
              type="text"
              value={newReport.name}
              onChange={(e) => setNewReport({ ...newReport, name: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              placeholder="My report"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Report Type</label>
            <div className="grid grid-cols-2 gap-3">
              {reportTypes.map((type) => (
                <button
                  key={type.value}
                  onClick={() => setNewReport({ ...newReport, type: type.value })}
                  className={cn(
                    "p-4 rounded-xl border-2 text-left transition-all",
                    newReport.type === type.value
                      ? "border-violet-500 bg-violet-50"
                      : "border-gray-200 hover:border-gray-300"
                  )}
                >
                  <type.icon className={cn(
                    "h-5 w-5 mb-2",
                    newReport.type === type.value ? "text-violet-600" : "text-gray-400"
                  )} />
                  <p className={cn(
                    "font-medium text-sm",
                    newReport.type === type.value ? "text-violet-600" : "text-gray-900"
                  )}>{type.label}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={newReport.description}
              onChange={(e) => setNewReport({ ...newReport, description: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
              rows={2}
              placeholder="What does this report show?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Schedule</label>
            <select
              value={newReport.schedule}
              onChange={(e) => setNewReport({ ...newReport, schedule: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <option value="manual">Manual</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t border-gray-100">
            <Button variant="outline" onClick={() => setShowCreateModal(false)}>Cancel</Button>
            <Button onClick={handleCreateReport} disabled={!newReport.name}>Create Report</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
