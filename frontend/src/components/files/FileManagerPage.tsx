import { useState } from 'react';
import {
  File,
  Folder,
  Upload,
  Download,
  Trash2,
  Eye,
  MoreVertical,
  Grid,
  List,
  Search,
  Filter,
  Plus,
  FileImage,
  FileText,
  FileVideo,
  FileAudio,
  FileCode,
  FileArchive,
  ChevronRight,
  HardDrive,
  Cloud,
  Star,
  Clock,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/utils/cn';

interface FileItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  mime_type?: string;
  size?: number;
  modified: string;
  starred: boolean;
  shared: boolean;
}

const mockFiles: FileItem[] = [
  { id: '1', name: 'Documents', type: 'folder', modified: '2024-03-15T10:30:00', starred: false, shared: true },
  { id: '2', name: 'Images', type: 'folder', modified: '2024-03-14T15:45:00', starred: true, shared: false },
  { id: '3', name: 'Projects', type: 'folder', modified: '2024-03-13T09:20:00', starred: false, shared: true },
  { id: '4', name: 'Contracts', type: 'folder', modified: '2024-03-12T14:10:00', starred: false, shared: false },
  { id: '5', name: 'design-mockup.pdf', type: 'file', mime_type: 'application/pdf', size: 2450000, modified: '2024-03-15T11:20:00', starred: true, shared: true },
  { id: '6', name: 'project-proposal.docx', type: 'file', mime_type: 'application/docx', size: 1250000, modified: '2024-03-14T16:30:00', starred: false, shared: false },
  { id: '7', name: 'budget-2024.xlsx', type: 'file', mime_type: 'application/xlsx', size: 850000, modified: '2024-03-13T10:45:00', starred: false, shared: true },
  { id: '8', name: 'team-photo.jpg', type: 'file', mime_type: 'image/jpeg', size: 3200000, modified: '2024-03-12T09:15:00', starred: true, shared: false },
  { id: '9', name: 'presentation.pptx', type: 'file', mime_type: 'application/pptx', size: 5600000, modified: '2024-03-11T14:20:00', starred: false, shared: true },
  { id: '10', name: 'meeting-notes.txt', type: 'file', mime_type: 'text/plain', size: 45000, modified: '2024-03-10T11:30:00', starred: false, shared: false },
  { id: '11', name: 'logo.png', type: 'file', mime_type: 'image/png', size: 1800000, modified: '2024-03-09T16:45:00', starred: true, shared: true },
  { id: '12', name: 'app-demo.mp4', type: 'file', mime_type: 'video/mp4', size: 45000000, modified: '2024-03-08T10:00:00', starred: false, shared: false },
];

const fileTypeIcons: Record<string, typeof File> = {
  'application/pdf': FileText,
  'application/docx': FileText,
  'application/xlsx': FileText,
  'image/jpeg': FileImage,
  'image/png': FileImage,
  'video/mp4': FileVideo,
  'text/plain': FileText,
  'application/pptx': FileText,
};

const fileTypeColors: Record<string, string> = {
  'application/pdf': 'bg-red-50 text-red-600',
  'application/docx': 'bg-blue-50 text-blue-600',
  'application/xlsx': 'bg-green-50 text-green-600',
  'image/jpeg': 'bg-purple-50 text-purple-600',
  'image/png': 'bg-purple-50 text-purple-600',
  'video/mp4': 'bg-amber-50 text-amber-600',
  'text/plain': 'bg-gray-100 text-gray-600',
  'application/pptx': 'bg-orange-50 text-orange-600',
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  return (bytes / (1024 * 1024 * 1024)).toFixed(1) + ' GB';
}

export default function FileManagerPage() {
  const [files, setFiles] = useState(mockFiles);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'files' | 'folders' | 'starred'>('all');
  const [currentPath, setCurrentPath] = useState<string[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);

  const filteredFiles = files.filter((file) => {
    const matchesSearch = file.name.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' ||
      (filter === 'files' && file.type === 'file') ||
      (filter === 'folders' && file.type === 'folder') ||
      (filter === 'starred' && file.starred);
    return matchesSearch && matchesFilter;
  });

  const toggleStar = (id: string) => {
    setFiles(files.map((f) => f.id === id ? { ...f, starred: !f.starred } : f));
  };

  const toggleSelect = (id: string) => {
    setSelectedFiles(
      selectedFiles.includes(id)
        ? selectedFiles.filter((f) => f !== id)
        : [...selectedFiles, id]
    );
  };

  const totalSize = files.filter((f) => f.type === 'file').reduce((acc, f) => acc + (f.size || 0), 0);
  const folderCount = files.filter((f) => f.type === 'folder').length;
  const fileCount = files.filter((f) => f.type === 'file').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">File Manager</h1>
          <p className="text-gray-500">Manage and organize your files</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-xl">
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
          <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-lg shadow-violet-500/25 rounded-xl">
            <Upload className="h-4 w-4 mr-2" />
            Upload
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Size', value: formatSize(totalSize), icon: HardDrive, color: 'from-violet-500 to-purple-400' },
          { label: 'Folders', value: folderCount, icon: Folder, color: 'from-blue-500 to-cyan-400' },
          { label: 'Files', value: fileCount, icon: File, color: 'from-emerald-500 to-green-400' },
          { label: 'Storage Used', value: '2.4 GB', icon: Cloud, color: 'from-amber-500 to-orange-400' },
        ].map((stat) => (
          <Card key={stat.label}>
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

      {/* Filters & View Toggle */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search files..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'files', 'folders', 'starred'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-medium transition-all",
                filter === f
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              )}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <div className="flex bg-gray-100 rounded-xl p-1">
          <button
            onClick={() => setView('grid')}
            className={cn("p-2 rounded-lg transition-all", view === 'grid' ? 'bg-white shadow-sm' : '')}
          >
            <Grid className="h-5 w-5 text-gray-600" />
          </button>
          <button
            onClick={() => setView('list')}
            className={cn("p-2 rounded-lg transition-all", view === 'list' ? 'bg-white shadow-sm' : '')}
          >
            <List className="h-5 w-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Storage Usage */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Storage Used</span>
            <span className="text-sm text-gray-500">2.4 GB of 10 GB</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full" style={{ width: '24%' }} />
          </div>
        </CardContent>
      </Card>

      {/* Files Grid/List */}
      {view === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
          {filteredFiles.map((file) => {
            const Icon = file.type === 'folder' ? Folder : (fileTypeIcons[file.mime_type || ''] || File);
            const colorClass = file.type === 'folder' ? 'bg-blue-50 text-blue-600' : (fileTypeColors[file.mime_type || ''] || 'bg-gray-100 text-gray-600');
            
            return (
              <div
                key={file.id}
                className={cn(
                  "p-4 rounded-2xl border-2 cursor-pointer transition-all hover:shadow-lg group",
                  selectedFiles.includes(file.id) ? "border-violet-500 bg-violet-50" : "border-gray-100 hover:border-violet-200"
                )}
                onClick={() => toggleSelect(file.id)}
              >
                <div className="relative mb-3">
                  <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mx-auto", colorClass)}>
                    <Icon className="h-7 w-7" />
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleStar(file.id); }}
                    className="absolute top-0 right-0 p-1"
                  >
                    <Star className={cn("h-4 w-4", file.starred ? "text-amber-400 fill-amber-400" : "text-gray-300")} />
                  </button>
                </div>
                <p className="text-sm font-medium text-gray-900 truncate text-center">{file.name}</p>
                {file.size && (
                  <p className="text-xs text-gray-500 text-center mt-1">{formatSize(file.size)}</p>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-100">
              {filteredFiles.map((file) => {
                const Icon = file.type === 'folder' ? Folder : (fileTypeIcons[file.mime_type || ''] || File);
                const colorClass = file.type === 'folder' ? 'bg-blue-50 text-blue-600' : (fileTypeColors[file.mime_type || ''] || 'bg-gray-100 text-gray-600');
                
                return (
                  <div
                    key={file.id}
                    className={cn(
                      "flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors cursor-pointer",
                      selectedFiles.includes(file.id) && "bg-violet-50"
                    )}
                    onClick={() => toggleSelect(file.id)}
                  >
                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", colorClass)}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{file.name}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(file.modified).toLocaleDateString()}
                        {file.size && ` • ${formatSize(file.size)}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={(e) => { e.stopPropagation(); toggleStar(file.id); }}>
                        <Star className={cn("h-4 w-4", file.starred ? "text-amber-400 fill-amber-400" : "text-gray-300")} />
                      </button>
                      <button className="p-2 rounded-lg hover:bg-gray-100">
                        <Download className="h-4 w-4 text-gray-400" />
                      </button>
                      <button className="p-2 rounded-lg hover:bg-red-50">
                        <Trash2 className="h-4 w-4 text-gray-400 hover:text-red-500" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Files */}
      <Card>
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">Recent Files</h2>
        </div>
        <CardContent className="p-0">
          <div className="divide-y divide-gray-100">
            {files
              .filter((f) => f.type === 'file')
              .sort((a, b) => new Date(b.modified).getTime() - new Date(a.modified).getTime())
              .slice(0, 5)
              .map((file) => {
                const Icon = fileTypeIcons[file.mime_type || ''] || File;
                const colorClass = fileTypeColors[file.mime_type || ''] || 'bg-gray-100 text-gray-600';
                return (
                  <div key={file.id} className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors">
                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", colorClass)}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{file.name}</p>
                      <p className="text-sm text-gray-500">{formatSize(file.size || 0)}</p>
                    </div>
                    <span className="text-xs text-gray-500">
                      <Clock className="h-3.5 w-3.5 inline mr-1" />
                      {new Date(file.modified).toLocaleDateString()}
                    </span>
                  </div>
                );
              })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
