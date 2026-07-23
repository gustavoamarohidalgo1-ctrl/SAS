import { useState } from 'react';
import {
  Tag,
  Plus,
  Zap,
  Bug,
  Sparkles,
  Shield,
  Clock,
  ChevronRight,
  ExternalLink,
  GitCommit,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/utils/cn';

interface ChangelogEntry {
  id: string;
  version: string;
  date: string;
  title: string;
  description: string;
  type: 'feature' | 'improvement' | 'fix' | 'security';
  changes: string[];
}

const mockChangelog: ChangelogEntry[] = [
  {
    id: '1',
    version: '2.4.0',
    date: '2024-03-15',
    title: 'Kanban Board & Calendar View',
    description: 'Major update with new project views and enhanced task management.',
    type: 'feature',
    changes: [
      'New Kanban board view for projects with drag-and-drop',
      'Calendar view to visualize tasks and deadlines',
      'Improved task filtering and search',
      'New time tracking widget on dashboard',
      'Performance improvements across the app',
    ],
  },
  {
    id: '2',
    version: '2.3.2',
    date: '2024-03-10',
    title: 'Bug Fixes & Performance',
    description: 'Stability improvements and bug fixes.',
    type: 'fix',
    changes: [
      'Fixed notification badge not updating in real-time',
      'Fixed project creation modal closing unexpectedly',
      'Improved API response times by 40%',
      'Fixed dark mode styling issues',
      'Resolved memory leak in analytics charts',
    ],
  },
  {
    id: '3',
    version: '2.3.1',
    date: '2024-03-05',
    title: 'Enhanced Security',
    description: 'Security improvements and compliance updates.',
    type: 'security',
    changes: [
      'Added two-factor authentication support',
      'Enhanced session management',
      'Improved password encryption',
      'Added audit logging for sensitive actions',
      'SOC 2 Type II compliance updates',
    ],
  },
  {
    id: '4',
    version: '2.3.0',
    date: '2024-02-28',
    title: 'Team Collaboration Features',
    description: 'New features for better team collaboration and communication.',
    type: 'feature',
    changes: [
      'New messaging system with channels and direct messages',
      'Real-time collaboration on documents',
      'Team goals and OKRs tracking',
      'Improved member roles and permissions',
      'New file manager with folder support',
    ],
  },
  {
    id: '5',
    version: '2.2.5',
    date: '2024-02-20',
    title: 'UI Improvements',
    description: 'Visual enhancements and user experience improvements.',
    type: 'improvement',
    changes: [
      'Redesigned dashboard with new widgets',
      'Improved mobile responsiveness',
      'New gradient color scheme',
      'Enhanced animations and transitions',
      'Better accessibility support',
    ],
  },
  {
    id: '6',
    version: '2.2.0',
    date: '2024-02-15',
    title: 'Workflow Automation',
    description: 'Automate repetitive tasks with custom workflows.',
    type: 'feature',
    changes: [
      'New workflow builder with visual editor',
      'Pre-built workflow templates',
      'Custom triggers and actions',
      'Workflow execution history',
      'Integration with popular tools',
    ],
  },
];

const typeConfig = {
  feature: { label: 'New Feature', color: 'bg-violet-50 text-violet-600', icon: Sparkles, dotColor: 'bg-violet-500' },
  improvement: { label: 'Improvement', color: 'bg-blue-50 text-blue-600', icon: Zap, dotColor: 'bg-blue-500' },
  fix: { label: 'Bug Fix', color: 'bg-emerald-50 text-emerald-600', icon: Bug, dotColor: 'bg-emerald-500' },
  security: { label: 'Security', color: 'bg-amber-50 text-amber-600', icon: Shield, dotColor: 'bg-amber-500' },
};

export default function ChangelogPage() {
  const [filter, setFilter] = useState<'all' | 'feature' | 'improvement' | 'fix' | 'security'>('all');

  const filteredChangelog = mockChangelog.filter(
    (entry) => filter === 'all' || entry.type === filter
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <div className="w-16 h-16 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-violet-500/25">
          <Tag className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Changelog</h1>
        <p className="text-gray-500">See what's new in SaaS Platform</p>
      </div>

      {/* Filters */}
      <div className="flex justify-center gap-2">
        {(['all', 'feature', 'improvement', 'fix', 'security'] as const).map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={cn(
              "px-4 py-2 rounded-xl text-sm font-medium transition-all",
              filter === type
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            )}
          >
            {type === 'all' ? 'All Updates' : typeConfig[type].label}
          </button>
        ))}
      </div>

      {/* Timeline */}
      <div className="relative max-w-3xl mx-auto">
        {/* Vertical line */}
        <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-gray-200" />

        <div className="space-y-8">
          {filteredChangelog.map((entry, i) => {
            const config = typeConfig[entry.type];
            const Icon = config.icon;
            const isLeft = i % 2 === 0;

            return (
              <div key={entry.id} className="relative">
                {/* Timeline dot */}
                <div className="absolute left-4 md:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-white border-4 border-violet-500 z-10" />

                {/* Content */}
                <div className={cn(
                  "ml-12 md:ml-0 md:w-[calc(50%-2rem)]",
                  isLeft ? "md:mr-auto md:pr-8 md:text-right" : "md:ml-auto md:pl-8"
                )}>
                  <Card className="hover:shadow-lg transition-all">
                    <CardContent className="p-6">
                      <div className={cn("flex items-start gap-3", isLeft && "md:flex-row-reverse md:text-right")}>
                        <div className={`w-10 h-10 rounded-xl ${config.color} flex items-center justify-center flex-shrink-0`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <div className={cn("flex items-center gap-2 mb-1", isLeft && "md:justify-end")}>
                            <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${config.color}`}>
                              {config.label}
                            </span>
                            <span className="text-sm text-gray-500">v{entry.version}</span>
                          </div>
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">{entry.title}</h3>
                          <p className="text-sm text-gray-500 mb-3">{entry.description}</p>
                          <p className="text-xs text-gray-400 flex items-center gap-1 mb-3" style={{ justifyContent: isLeft ? 'flex-end' : 'flex-start' }}>
                            <Clock className="h-3.5 w-3.5" />
                            {new Date(entry.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                          </p>
                          <ul className={cn("space-y-2 text-sm text-gray-600", isLeft && "md:text-right")}>
                            {entry.changes.map((change, j) => (
                              <li key={j} className={cn("flex items-start gap-2", isLeft && "md:flex-row-reverse")}>
                                <div className={`w-1.5 h-1.5 rounded-full ${config.dotColor} mt-2 flex-shrink-0`} />
                                <span>{change}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Subscribe */}
      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-6 text-center">
          <h3 className="font-semibold text-gray-900 mb-2">Stay Updated</h3>
          <p className="text-sm text-gray-500 mb-4">
            Get notified about new features and improvements
          </p>
          <div className="flex gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
            <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 rounded-xl">
              Subscribe
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
