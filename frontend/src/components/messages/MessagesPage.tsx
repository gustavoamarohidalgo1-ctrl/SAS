import { useState, useRef, useEffect } from 'react';
import {
  Send,
  Search,
  Plus,
  MoreVertical,
  Phone,
  Video,
  Paperclip,
  Smile,
  Image,
  Check,
  CheckCheck,
  Users,
  Hash,
  Lock,
  Star,
  Bell,
  Settings,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { cn, getInitials } from '@/utils/cn';

interface Channel {
  id: string;
  name: string;
  type: 'channel' | 'direct';
  lastMessage: string;
  lastMessageTime: string;
  unread: number;
  members?: number;
  avatar?: string;
}

interface Message {
  id: string;
  sender: string;
  senderAvatar: string;
  content: string;
  timestamp: string;
  isOwn: boolean;
  status: 'sent' | 'delivered' | 'read';
}

const mockChannels: Channel[] = [
  { id: '1', name: 'general', type: 'channel', lastMessage: 'Welcome to the team!', lastMessageTime: '10:30 AM', unread: 3, members: 24 },
  { id: '2', name: 'engineering', type: 'channel', lastMessage: 'Deploy completed successfully', lastMessageTime: '9:45 AM', unread: 0, members: 12 },
  { id: '3', name: 'design', type: 'channel', lastMessage: 'New mockups ready for review', lastMessageTime: 'Yesterday', unread: 1, members: 8 },
  { id: '4', name: 'marketing', type: 'channel', lastMessage: 'Campaign results are in!', lastMessageTime: 'Yesterday', unread: 0, members: 6 },
  { id: '5', name: 'random', type: 'channel', lastMessage: 'Happy Friday everyone!', lastMessageTime: 'Monday', unread: 5, members: 24 },
  { id: '6', name: 'Jane Smith', type: 'direct', lastMessage: 'Thanks for the update!', lastMessageTime: '11:20 AM', unread: 2, avatar: 'JS' },
  { id: '7', name: 'Mike Wilson', type: 'direct', lastMessage: 'Meeting at 3pm?', lastMessageTime: '9:00 AM', unread: 0, avatar: 'MW' },
  { id: '8', name: 'Sarah Johnson', type: 'direct', lastMessage: 'LGTM!', lastMessageTime: 'Yesterday', unread: 0, avatar: 'SJ' },
];

const mockMessages: Message[] = [
  { id: '1', sender: 'John Doe', senderAvatar: 'JD', content: 'Good morning everyone! Ready for the standup?', timestamp: '9:00 AM', isOwn: true, status: 'read' },
  { id: '2', sender: 'Jane Smith', senderAvatar: 'JS', content: 'Morning! Yes, I have a quick update on the dashboard.', timestamp: '9:02 AM', isOwn: false, status: 'read' },
  { id: '3', sender: 'Mike Wilson', senderAvatar: 'MW', content: 'Hey team, I finished the API integration yesterday. Ready for review.', timestamp: '9:05 AM', isOwn: false, status: 'read' },
  { id: '4', sender: 'John Doe', senderAvatar: 'JD', content: 'Awesome work Mike! I\'ll review it after standup.', timestamp: '9:07 AM', isOwn: true, status: 'read' },
  { id: '5', sender: 'Sarah Johnson', senderAvatar: 'SJ', content: 'Can someone help me with the authentication flow? I\'m stuck on the token refresh.', timestamp: '9:15 AM', isOwn: false, status: 'read' },
  { id: '6', sender: 'Jane Smith', senderAvatar: 'JS', content: 'Sure Sarah! I\'ll share my screen after the call.', timestamp: '9:18 AM', isOwn: false, status: 'delivered' },
  { id: '7', sender: 'John Doe', senderAvatar: 'JD', content: 'Let me know if you need any help too. We can pair program on it.', timestamp: '9:20 AM', isOwn: true, status: 'sent' },
];

export default function MessagesPage() {
  const [channels, setChannels] = useState(mockChannels);
  const [messages, setMessages] = useState(mockMessages);
  const [activeChannel, setActiveChannel] = useState('1');
  const [newMessage, setNewMessage] = useState('');
  const [search, setSearch] = useState('');
  const [channelFilter, setChannelFilter] = useState<'all' | 'channels' | 'direct'>('all');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      const msg: Message = {
        id: Date.now().toString(),
        sender: 'John Doe',
        senderAvatar: 'JD',
        content: newMessage,
        timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        isOwn: true,
        status: 'sent',
      };
      setMessages([...messages, msg]);
      setNewMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const filteredChannels = channels.filter((ch) => {
    const matchesSearch = ch.name.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = channelFilter === 'all' ||
      (channelFilter === 'channels' && ch.type === 'channel') ||
      (channelFilter === 'direct' && ch.type === 'direct');
    return matchesSearch && matchesFilter;
  });

  const activeChannelData = channels.find((ch) => ch.id === activeChannel);

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-4">
      {/* Sidebar */}
      <div className="w-80 flex-shrink-0 flex flex-col bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Messages</h2>
            <Button size="icon" variant="ghost" className="rounded-xl">
              <Plus className="h-5 w-5" />
            </Button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-1 p-2 border-b border-gray-100">
          {(['all', 'channels', 'direct'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setChannelFilter(filter)}
              className={cn(
                "flex-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                channelFilter === filter
                  ? 'bg-violet-100 text-violet-700'
                  : 'text-gray-500 hover:bg-gray-100'
              )}
            >
              {filter === 'all' ? 'All' : filter === 'channels' ? 'Channels' : 'Direct'}
            </button>
          ))}
        </div>

        {/* Channel List */}
        <div className="flex-1 overflow-y-auto">
          {filteredChannels.map((channel) => (
            <button
              key={channel.id}
              onClick={() => setActiveChannel(channel.id)}
              className={cn(
                "w-full flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors text-left",
                activeChannel === channel.id && "bg-violet-50 border-r-2 border-violet-600"
              )}
            >
              {channel.type === 'channel' ? (
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white">
                  <Hash className="h-5 w-5" />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white font-medium text-sm">
                  {channel.avatar || channel.name.charAt(0)}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-gray-900 truncate">{channel.name}</p>
                  <span className="text-xs text-gray-500">{channel.lastMessageTime}</span>
                </div>
                <p className="text-sm text-gray-500 truncate">{channel.lastMessage}</p>
              </div>
              {channel.unread > 0 && (
                <span className="w-5 h-5 bg-violet-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {channel.unread}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {/* Chat Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            {activeChannelData?.type === 'channel' ? (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white">
                <Hash className="h-5 w-5" />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white font-medium">
                {activeChannelData?.avatar || activeChannelData?.name.charAt(0)}
              </div>
            )}
            <div>
              <h3 className="font-semibold text-gray-900">{activeChannelData?.name}</h3>
              <p className="text-sm text-gray-500">
                {activeChannelData?.type === 'channel'
                  ? `${activeChannelData?.members} members`
                  : 'Online'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="rounded-xl">
              <Phone className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="rounded-xl">
              <Video className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" className="rounded-xl">
              <Search className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={cn("flex gap-3", msg.isOwn && "flex-row-reverse")}>
              {!msg.isOwn && (
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
                  {msg.senderAvatar}
                </div>
              )}
              <div className={cn("max-w-md", msg.isOwn && "text-right")}>
                {!msg.isOwn && (
                  <p className="text-xs font-medium text-gray-900 mb-1">{msg.sender}</p>
                )}
                <div className={cn(
                  "px-4 py-2.5 rounded-2xl",
                  msg.isOwn
                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-tr-sm"
                    : "bg-gray-100 text-gray-900 rounded-tl-sm"
                )}>
                  <p className="text-sm">{msg.content}</p>
                </div>
                <div className={cn("flex items-center gap-1 mt-1", msg.isOwn && "justify-end")}>
                  <span className="text-xs text-gray-500">{msg.timestamp}</span>
                  {msg.isOwn && (
                    msg.status === 'read' ? (
                      <CheckCheck className="h-3.5 w-3.5 text-blue-500" />
                    ) : msg.status === 'delivered' ? (
                      <CheckCheck className="h-3.5 w-3.5 text-gray-400" />
                    ) : (
                      <Check className="h-3.5 w-3.5 text-gray-400" />
                    )
                  )}
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-end gap-3">
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" className="rounded-xl">
                <Paperclip className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="rounded-xl">
                <Image className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="rounded-xl">
                <Smile className="h-5 w-5" />
              </Button>
            </div>
            <div className="flex-1 relative">
              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type a message..."
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                rows={1}
              />
            </div>
            <Button
              onClick={handleSendMessage}
              className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 rounded-xl"
              disabled={!newMessage.trim()}
            >
              <Send className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
