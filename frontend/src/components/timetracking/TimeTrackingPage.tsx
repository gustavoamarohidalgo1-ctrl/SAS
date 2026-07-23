import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Play,
  Pause,
  Square,
  Clock,
  Calendar,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Trash2,
  Edit2,
  CheckCircle,
  Timer,
  TrendingUp,
  BarChart3,
} from 'lucide-react';
import { api } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { formatDateTime } from '@/utils/cn';

interface TimeEntry {
  id: string;
  task_name: string;
  project_name: string;
  description: string;
  duration: number;
  date: string;
  is_running: boolean;
}

const mockTimeEntries: TimeEntry[] = [
  { id: '1', task_name: 'Update homepage design', project_name: 'Website Redesign', description: 'Working on hero section', duration: 3600, date: new Date().toISOString(), is_running: false },
  { id: '2', task_name: 'API integration', project_name: 'Mobile App', description: 'Implementing auth endpoints', duration: 7200, date: new Date(Date.now() - 86400000).toISOString(), is_running: false },
  { id: '3', task_name: 'Database optimization', project_name: 'Backend', description: 'Query optimization', duration: 1800, date: new Date(Date.now() - 86400000 * 2).toISOString(), is_running: false },
  { id: '4', task_name: 'User testing', project_name: 'Website Redesign', description: 'Conducting usability tests', duration: 5400, date: new Date(Date.now() - 86400000 * 3).toISOString(), is_running: false },
];

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export default function TimeTrackingPage() {
  const [isTracking, setIsTracking] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [currentTask, setCurrentTask] = useState('');
  const [currentProject, setCurrentProject] = useState('');
  const [currentDescription, setCurrentDescription] = useState('');
  const [timeEntries, setTimeEntries] = useState(mockTimeEntries);
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualEntry, setManualEntry] = useState({ task_name: '', project_name: '', description: '', hours: 0, minutes: 0, date: new Date().toISOString().split('T')[0] });
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isTracking) {
      timerRef.current = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTracking]);

  const handleStart = () => {
    setIsTracking(true);
    setElapsedTime(0);
  };

  const handlePause = () => {
    setIsTracking(false);
  };

  const handleStop = () => {
    if (elapsedTime > 0 && currentTask) {
      const newEntry: TimeEntry = {
        id: Date.now().toString(),
        task_name: currentTask,
        project_name: currentProject || 'Unassigned',
        description: currentDescription,
        duration: elapsedTime,
        date: new Date().toISOString(),
        is_running: false,
      };
      setTimeEntries([newEntry, ...timeEntries]);
    }
    setIsTracking(false);
    setElapsedTime(0);
    setCurrentTask('');
    setCurrentProject('');
    setCurrentDescription('');
  };

  const handleAddManual = () => {
    const duration = (manualEntry.hours * 3600) + (manualEntry.minutes * 60);
    if (manualEntry.task_name && duration > 0) {
      const newEntry: TimeEntry = {
        id: Date.now().toString(),
        task_name: manualEntry.task_name,
        project_name: manualEntry.project_name || 'Unassigned',
        description: manualEntry.description,
        duration,
        date: new Date(manualEntry.date).toISOString(),
        is_running: false,
      };
      setTimeEntries([newEntry, ...timeEntries]);
      setShowManualModal(false);
      setManualEntry({ task_name: '', project_name: '', description: '', hours: 0, minutes: 0, date: new Date().toISOString().split('T')[0] });
    }
  };

  const deleteEntry = (id: string) => {
    setTimeEntries(timeEntries.filter((e) => e.id !== id));
  };

  const totalToday = timeEntries
    .filter((e) => new Date(e.date).toDateString() === new Date().toDateString())
    .reduce((acc, e) => acc + e.duration, 0);

  const totalWeek = timeEntries
    .filter((e) => {
      const entryDate = new Date(e.date);
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return entryDate >= weekAgo;
    })
    .reduce((acc, e) => acc + e.duration, 0);

  const totalAll = timeEntries.reduce((acc, e) => acc + e.duration, 0);

  const projectStats = timeEntries.reduce((acc, entry) => {
    acc[entry.project_name] = (acc[entry.project_name] || 0) + entry.duration;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Time Tracking</h1>
          <p className="text-gray-500">Track and manage your work time</p>
        </div>
        <Button
          className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-500/25 rounded-xl"
          onClick={() => setShowManualModal(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Manual Entry
        </Button>
      </div>

      {/* Timer */}
      <Card className="overflow-hidden">
        <div className="bg-gradient-to-r from-violet-600 to-indigo-600 p-8">
          <div className="text-center text-white">
            <div className="text-7xl font-mono font-bold mb-6 tracking-wider">
              {formatDuration(elapsedTime)}
            </div>
            
            {!isTracking ? (
              <div className="space-y-4 max-w-md mx-auto">
                <input
                  type="text"
                  placeholder="What are you working on?"
                  value={currentTask}
                  onChange={(e) => setCurrentTask(e.target.value)}
                  className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white"
                />
                <input
                  type="text"
                  placeholder="Project (optional)"
                  value={currentProject}
                  onChange={(e) => setCurrentProject(e.target.value)}
                  className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white"
                />
                <div className="flex gap-3 justify-center">
                  <Button
                    onClick={handleStart}
                    className="bg-white text-violet-600 hover:bg-white/90 rounded-xl px-8"
                    disabled={!currentTask}
                  >
                    <Play className="h-5 w-5 mr-2" />
                    Start Timer
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-white/80 text-lg">{currentTask}</p>
                {currentProject && <p className="text-white/60">{currentProject}</p>}
                <div className="flex gap-3 justify-center">
                  <Button
                    onClick={handlePause}
                    className="bg-white/20 hover:bg-white/30 text-white rounded-xl px-6"
                  >
                    <Pause className="h-5 w-5 mr-2" />
                    Pause
                  </Button>
                  <Button
                    onClick={handleStop}
                    className="bg-red-500 hover:bg-red-600 text-white rounded-xl px-6"
                  >
                    <Square className="h-5 w-5 mr-2" />
                    Stop
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
                <Clock className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{formatDuration(totalToday)}</p>
                <p className="text-xs text-gray-500">Today</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-400 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{formatDuration(totalWeek)}</p>
                <p className="text-xs text-gray-500">This Week</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-400 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{formatDuration(totalAll)}</p>
                <p className="text-xs text-gray-500">Total</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Project Breakdown */}
      <Card className="overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Time by Project</h2>
        </div>
        <CardContent className="p-6">
          {Object.entries(projectStats).length === 0 ? (
            <p className="text-gray-500 text-center py-4">No time entries yet</p>
          ) : (
            <div className="space-y-4">
              {Object.entries(projectStats)
                .sort(([, a], [, b]) => b - a)
                .map(([project, duration]) => {
                  const percentage = totalAll > 0 ? (duration / totalAll) * 100 : 0;
                  return (
                    <div key={project}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-900">{project}</span>
                        <span className="text-sm text-gray-500">{formatDuration(duration)}</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Entries */}
      <Card className="overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Recent Entries</h2>
        </div>
        <CardContent className="p-0">
          {timeEntries.length === 0 ? (
            <div className="p-12 text-center">
              <Timer className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No time entries yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {timeEntries.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
                      <Timer className="h-5 w-5 text-violet-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{entry.task_name}</p>
                      <p className="text-sm text-gray-500">{entry.project_name}</p>
                      {entry.description && (
                        <p className="text-xs text-gray-400 mt-1">{entry.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-mono font-semibold text-gray-900">{formatDuration(entry.duration)}</p>
                      <p className="text-xs text-gray-500">{new Date(entry.date).toLocaleDateString()}</p>
                    </div>
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="h-4 w-4 text-gray-400 hover:text-red-500" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Manual Entry Modal */}
      <Modal
        isOpen={showManualModal}
        onClose={() => setShowManualModal(false)}
        title="Add Manual Time Entry"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Task</label>
            <input
              type="text"
              value={manualEntry.task_name}
              onChange={(e) => setManualEntry({ ...manualEntry, task_name: e.target.value })}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              placeholder="Task name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Project</label>
            <input
              type="text"
              value={manualEntry.project_name}
              onChange={(e) => setManualEntry({ ...manualEntry, project_name: e.target.value })}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              placeholder="Project name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={manualEntry.description}
              onChange={(e) => setManualEntry({ ...manualEntry, description: e.target.value })}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
              rows={2}
              placeholder="Optional description"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hours</label>
              <input
                type="number"
                min="0"
                value={manualEntry.hours}
                onChange={(e) => setManualEntry({ ...manualEntry, hours: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Minutes</label>
              <input
                type="number"
                min="0"
                max="59"
                value={manualEntry.minutes}
                onChange={(e) => setManualEntry({ ...manualEntry, minutes: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
            <input
              type="date"
              value={manualEntry.date}
              onChange={(e) => setManualEntry({ ...manualEntry, date: e.target.value })}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div className="flex gap-3 justify-end pt-4">
            <Button variant="outline" onClick={() => setShowManualModal(false)}>Cancel</Button>
            <Button onClick={handleAddManual} disabled={!manualEntry.task_name}>Add Entry</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
