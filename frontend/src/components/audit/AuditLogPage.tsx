import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  Filter,
  Download,
  RefreshCw,
  User,
  FolderKanban,
  Settings,
  CreditCard,
  LogIn,
  LogOut,
  Plus,
  Edit2,
  Trash2,
  Eye,
  Shield,
  Key,
  Bell,
  Clock,
  ChevronDown,
} from 'lucide-react';
import { api } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { formatDateTime } from '@/utils/cn';
import type { AuditLog } from '@/types';

const actionIcons: Record<string, typeof User> = {
  create: Plus,
  update: Edit2,
  delete: Trash2,
  view: Eye,
  login: LogIn,
  logout: LogOut,
  export: Download,
  invite: User,
  settings: Settings,
  billing: CreditCard,
  security: Shield,
  api_key: Key,
  notification: Bell,
};

const actionColors: Record<string, string> = {
  create: 'bg-emerald-50 text-emerald-600',
  update: 'bg-blue-50 text-blue-600',
  delete: 'bg-red-50 text-red-600',
  view: 'bg-gray-100 text-gray-600',
  login: 'bg-violet-50 text-violet-600',
  logout: 'bg-gray-100 text-gray-500',
  export: 'bg-amber-50 text-amber-600',
  invite: 'bg-cyan-50 text-cyan-600',
  settings: 'bg-purple-50 text-purple-600',
  billing: 'bg-green-50 text-green-600',
  security: 'bg-red-50 text-red-600',
  api_key: 'bg-indigo-50 text-indigo-600',
  notification: 'bg-yellow-50 text-yellow-600',
};

const mockAuditLogs: AuditLog[] = [
  {
    id: 1,
    action: 'login',
    resource_type: 'session',
    resource_id: null,
    details: { ip: '192.168.1.1', browser: 'Chrome' },
    user_name: 'John Doe',
    user_email: 'john@example.com',
    created_at: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
  },
  {
    id: 2,
    action: 'create',
    resource_type: 'project',
    resource_id: '123',
    details: { name: 'New Website' },
    user_name: 'John Doe',
    user_email: 'john@example.com',
    created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: 3,
    action: 'update',
    resource_type: 'project',
    resource_id: '123',
    details: { field: 'status', from: 'PLANNING', to: 'IN_PROGRESS' },
    user_name: 'Jane Smith',
    user_email: 'jane@example.com',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: 4,
    action: 'invite',
    resource_type: 'user',
    resource_id: '456',
    details: { email: 'newuser@example.com', role: 'MEMBER' },
    user_name: 'John Doe',
    user_email: 'john@example.com',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
  {
    id: 5,
    action: 'create',
    resource_type: 'task',
    resource_id: '789',
    details: { title: 'Update homepage design' },
    user_name: 'Jane Smith',
    user_email: 'jane@example.com',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
  },
  {
    id: 6,
    action: 'settings',
    resource_type: 'organization',
    resource_id: null,
    details: { changed: 'notification preferences' },
    user_name: 'John Doe',
    user_email: 'john@example.com',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
];

export default function AuditLogPage() {
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [resourceFilter, setResourceFilter] = useState('all');

  const filteredLogs = mockAuditLogs.filter((log) => {
    const matchesSearch =
      log.user_name.toLowerCase().includes(search.toLowerCase()) ||
      log.resource_type.toLowerCase().includes(search.toLowerCase()) ||
      log.action.toLowerCase().includes(search.toLowerCase());
    const matchesAction = actionFilter === 'all' || log.action === actionFilter;
    const matchesResource = resourceFilter === 'all' || log.resource_type === resourceFilter;
    return matchesSearch && matchesAction && matchesResource;
  });

  const uniqueActions = [...new Set(mockAuditLogs.map((log) => log.action))];
  const uniqueResources = [...new Set(mockAuditLogs.map((log) => log.resource_type))];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>
          <p className="text-gray-500">Track all activity in your workspace</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-xl">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 rounded-xl">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Events', value: mockAuditLogs.length, color: 'from-violet-500 to-purple-400' },
          { label: 'Today', value: mockAuditLogs.filter((l) => new Date(l.created_at).toDateString() === new Date().toDateString()).length, color: 'from-blue-500 to-cyan-400' },
          { label: 'Unique Users', value: new Set(mockAuditLogs.map((l) => l.user_email)).size, color: 'from-emerald-500 to-green-400' },
          { label: 'Actions', value: uniqueActions.length, color: 'from-amber-500 to-orange-400' },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                  <Clock className="h-5 w-5 text-white" />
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
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search audit log..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            <option value="all">All Actions</option>
            {uniqueActions.map((action) => (
              <option key={action} value={action}>{action.charAt(0).toUpperCase() + action.slice(1)}</option>
            ))}
          </select>
          <select
            value={resourceFilter}
            onChange={(e) => setResourceFilter(e.target.value)}
            className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            <option value="all">All Resources</option>
            {uniqueResources.map((resource) => (
              <option key={resource} value={resource}>{resource.charAt(0).toUpperCase() + resource.slice(1).replace('_', ' ')}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Audit Log List */}
      <Card>
        <CardContent className="p-0">
          {filteredLogs.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-gray-400" />
              </div>
              <p className="text-gray-500">No audit logs found</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredLogs.map((log) => {
                const Icon = actionIcons[log.action] || Eye;
                const colorClass = actionColors[log.action] || 'bg-gray-100 text-gray-600';

                return (
                  <div key={log.id} className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">{log.user_name}</span>
                        <span className="text-gray-500">{log.action}</span>
                        <span className="font-medium text-violet-600">{log.resource_type.replace('_', ' ')}</span>
                        {log.resource_id && (
                          <span className="text-gray-400">#{log.resource_id}</span>
                        )}
                      </div>
                      {log.details && (
                        <p className="text-sm text-gray-500 mt-1 truncate">
                          {JSON.stringify(log.details)}
                        </p>
                      )}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm text-gray-500">{formatDateTime(log.created_at)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
