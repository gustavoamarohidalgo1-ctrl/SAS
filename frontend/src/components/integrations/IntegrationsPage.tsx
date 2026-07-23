import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  ExternalLink,
  Check,
  Plus,
  Zap,
  Github,
  Gitlab,
  Slack,
  Layout,
  Trello,
  Palette,
  Mail,
  Calendar,
  Cloud,
  CreditCard,
  BarChart3,
  Shield,
  Globe,
  Layers,
  Kanban,
} from 'lucide-react';
import { api } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/utils/cn';

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: any;
  category: string;
  connected: boolean;
  color: string;
}

const integrations: Integration[] = [
  { id: 'github', name: 'GitHub', description: 'Connect your repositories for code tracking', icon: Github, category: 'Development', connected: true, color: 'from-gray-800 to-gray-900' },
  { id: 'gitlab', name: 'GitLab', description: 'Sync with GitLab repositories', icon: Gitlab, category: 'Development', connected: false, color: 'from-orange-500 to-red-500' },
  { id: 'slack', name: 'Slack', description: 'Get notifications in Slack channels', icon: Slack, category: 'Communication', connected: true, color: 'from-purple-500 to-pink-500' },
  { id: 'jira', name: 'Jira', description: 'Import and sync Jira issues', icon: Kanban, category: 'Project Management', connected: false, color: 'from-blue-500 to-cyan-500' },
  { id: 'trello', name: 'Trello', description: 'Import Trello boards and cards', icon: Trello, category: 'Project Management', connected: false, color: 'from-blue-400 to-blue-600' },
  { id: 'figma', name: 'Figma', description: 'Embed Figma designs in tasks', icon: Palette, category: 'Design', connected: true, color: 'from-purple-400 to-pink-500' },
  { id: 'google-calendar', name: 'Google Calendar', description: 'Sync deadlines with your calendar', icon: Calendar, category: 'Productivity', connected: false, color: 'from-blue-500 to-green-500' },
  { id: 'google-drive', name: 'Google Drive', description: 'Attach files from Google Drive', icon: Cloud, category: 'Storage', connected: false, color: 'from-yellow-400 to-green-500' },
  { id: 'stripe', name: 'Stripe', description: 'Process payments and invoices', icon: CreditCard, category: 'Finance', connected: true, color: 'from-indigo-500 to-purple-500' },
  { id: 'mailchimp', name: 'Mailchimp', description: 'Email marketing automation', icon: Mail, category: 'Marketing', connected: false, color: 'from-yellow-400 to-red-500' },
  { id: 'zapier', name: 'Zapier', description: 'Connect with 5000+ apps', icon: Zap, category: 'Automation', connected: false, color: 'from-orange-400 to-orange-600' },
  { id: 'analytics', name: 'Google Analytics', description: 'Track website analytics', icon: BarChart3, category: 'Analytics', connected: false, color: 'from-blue-400 to-yellow-400' },
];

const categories = ['All', 'Development', 'Communication', 'Project Management', 'Design', 'Productivity', 'Storage', 'Finance', 'Marketing', 'Automation', 'Analytics'];

export default function IntegrationsPage() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [connectedFilter, setConnectedFilter] = useState<'all' | 'connected' | 'available'>('all');

  const filteredIntegrations = integrations.filter((integration) => {
    const matchesSearch = integration.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === 'All' || integration.category === activeCategory;
    const matchesConnected = connectedFilter === 'all' ||
      (connectedFilter === 'connected' && integration.connected) ||
      (connectedFilter === 'available' && !integration.connected);
    return matchesSearch && matchesCategory && matchesConnected;
  });

  const connectedCount = integrations.filter((i) => i.connected).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Integrations</h1>
          <p className="text-gray-500">Connect your favorite tools</p>
        </div>
        <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-500/25 rounded-xl">
          <Plus className="h-4 w-4 mr-2" />
          Custom Integration
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-400 flex items-center justify-center">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{integrations.length}</p>
                <p className="text-xs text-gray-500">Total Available</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-400 flex items-center justify-center">
                <Check className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{connectedCount}</p>
                <p className="text-xs text-gray-500">Connected</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-400 flex items-center justify-center">
                <Globe className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{integrations.length - connectedCount}</p>
                <p className="text-xs text-gray-500">Available</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search integrations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'connected', 'available'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setConnectedFilter(filter)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                connectedFilter === filter
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              activeCategory === category
                ? 'bg-violet-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Integrations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredIntegrations.map((integration) => (
          <Card key={integration.id} className="hover:shadow-lg transition-all group">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${integration.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                  <integration.icon className="h-7 w-7 text-white" />
                </div>
                {integration.connected ? (
                  <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-xs font-medium rounded-full flex items-center gap-1">
                    <Check className="h-3.5 w-3.5" />
                    Connected
                  </span>
                ) : (
                  <button className="p-2 rounded-lg bg-gray-100 hover:bg-violet-100 transition-colors opacity-0 group-hover:opacity-100">
                    <Plus className="h-4 w-4 text-gray-500 group-hover:text-violet-600" />
                  </button>
                )}
              </div>

              <h3 className="font-semibold text-gray-900 mb-1">{integration.name}</h3>
              <p className="text-sm text-gray-500 mb-4 line-clamp-2">{integration.description}</p>

              <div className="flex items-center justify-between">
                <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-lg">
                  {integration.category}
                </span>
                {integration.connected ? (
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" className="rounded-lg">
                      Configure
                    </Button>
                    <Button variant="ghost" size="sm" className="rounded-lg text-red-500 hover:text-red-600 hover:bg-red-50">
                      Disconnect
                    </Button>
                  </div>
                ) : (
                  <Button size="sm" className="rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700">
                    Connect
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredIntegrations.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Zap className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No integrations found</h3>
            <p className="text-gray-500">Try adjusting your search or filters</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
