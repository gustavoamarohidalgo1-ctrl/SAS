import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Users,
  Bell,
  Filter,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/utils/cn';

interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  time?: string;
  duration?: string;
  type: 'meeting' | 'deadline' | 'task' | 'event';
  color: string;
}

const eventTypeConfig = {
  meeting: { label: 'Meeting', color: 'bg-blue-500', lightColor: 'bg-blue-50 text-blue-700' },
  deadline: { label: 'Deadline', color: 'bg-red-500', lightColor: 'bg-red-50 text-red-700' },
  task: { label: 'Task', color: 'bg-violet-500', lightColor: 'bg-violet-50 text-violet-700' },
  event: { label: 'Event', color: 'bg-emerald-500', lightColor: 'bg-emerald-50 text-emerald-700' },
};

const mockEvents: CalendarEvent[] = [
  { id: '1', title: 'Team Standup', date: new Date(), time: '9:00 AM', duration: '30 min', type: 'meeting', color: 'border-blue-500' },
  { id: '2', title: 'Project Deadline', date: new Date(), time: '5:00 PM', type: 'deadline', color: 'border-red-500' },
  { id: '3', title: 'Design Review', date: new Date(Date.now() + 86400000), time: '2:00 PM', duration: '1 hour', type: 'meeting', color: 'border-blue-500' },
  { id: '4', title: 'Sprint Planning', date: new Date(Date.now() + 86400000 * 2), time: '10:00 AM', duration: '2 hours', type: 'meeting', color: 'border-blue-500' },
  { id: '5', title: 'API Integration', date: new Date(Date.now() + 86400000 * 3), type: 'task', color: 'border-violet-500' },
  { id: '6', title: 'Client Presentation', date: new Date(Date.now() + 86400000 * 5), time: '3:00 PM', duration: '1 hour', type: 'event', color: 'border-emerald-500' },
  { id: '7', title: 'Code Review Due', date: new Date(Date.now() + 86400000 * 4), type: 'deadline', color: 'border-red-500' },
];

const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [events, setEvents] = useState(mockEvents);
  const [view, setView] = useState<'month' | 'week'>('month');
  const [showEventModal, setShowEventModal] = useState(false);
  const [newEvent, setNewEvent] = useState({ title: '', date: '', time: '', type: 'meeting' as const });

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();

    const days: (Date | null)[] = [];
    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const getEventsForDate = (date: Date) => {
    return events.filter(
      (event) =>
        event.date.getDate() === date.getDate() &&
        event.date.getMonth() === date.getMonth() &&
        event.date.getFullYear() === date.getFullYear()
    );
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + (direction === 'prev' ? -1 : 1));
    setCurrentDate(newDate);
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const isSelected = (date: Date) => {
    if (!selectedDate) return false;
    return (
      date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear()
    );
  };

  const days = getDaysInMonth(currentDate);
  const selectedEvents = selectedDate ? getEventsForDate(selectedDate) : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
          <p className="text-gray-500">Manage your schedule and events</p>
        </div>
        <div className="flex gap-3">
          <div className="flex bg-gray-100 rounded-xl p-1">
            <button
              onClick={() => setView('month')}
              className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-all", view === 'month' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500')}
            >
              Month
            </button>
            <button
              onClick={() => setView('week')}
              className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-all", view === 'week' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500')}
            >
              Week
            </button>
          </div>
          <Button
            className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 rounded-xl"
            onClick={() => setShowEventModal(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Event
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Calendar */}
        <Card className="lg:col-span-3 overflow-hidden">
          <CardContent className="p-6">
            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">
                {months[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => navigateMonth('prev')}
                  className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <ChevronLeft className="h-5 w-5 text-gray-600" />
                </button>
                <button
                  onClick={() => setCurrentDate(new Date())}
                  className="px-4 py-2 rounded-xl hover:bg-gray-100 transition-colors text-sm font-medium"
                >
                  Today
                </button>
                <button
                  onClick={() => navigateMonth('next')}
                  className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <ChevronRight className="h-5 w-5 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Day Names */}
            <div className="grid grid-cols-7 mb-2">
              {daysOfWeek.map((day) => (
                <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1">
              {days.map((date, index) => {
                if (!date) {
                  return <div key={`empty-${index}`} className="h-24 bg-gray-50/50 rounded-xl" />;
                }

                const dayEvents = getEventsForDate(date);
                const today = isToday(date);
                const selected = isSelected(date);

                return (
                  <button
                    key={index}
                    onClick={() => setSelectedDate(date)}
                    className={cn(
                      "h-24 p-2 rounded-xl text-left transition-all hover:bg-violet-50",
                      selected && "bg-violet-100 ring-2 ring-violet-500",
                      !selected && today && "bg-blue-50",
                      !selected && !today && "bg-white"
                    )}
                  >
                    <span
                      className={cn(
                        "text-sm font-medium inline-flex items-center justify-center w-7 h-7 rounded-full",
                        today && "bg-blue-500 text-white",
                        selected && !today && "bg-violet-600 text-white",
                        !today && !selected && "text-gray-900"
                      )}
                    >
                      {date.getDate()}
                    </span>
                    <div className="mt-1 space-y-1">
                      {dayEvents.slice(0, 2).map((event) => (
                        <div
                          key={event.id}
                          className={cn("text-xs truncate px-1.5 py-0.5 rounded", eventTypeConfig[event.type].lightColor)}
                        >
                          {event.title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <span className="text-xs text-gray-500">+{dayEvents.length - 2} more</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Selected Date Events */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-gray-900 mb-4">
                {selectedDate
                  ? selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
                  : 'Select a date'}
              </h3>
              {selectedEvents.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">No events</p>
              ) : (
                <div className="space-y-3">
                  {selectedEvents.map((event) => (
                    <div key={event.id} className={cn("p-3 rounded-xl border-l-4 bg-white shadow-sm", event.color)}>
                      <p className="font-medium text-gray-900">{event.title}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                        {event.time && (
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {event.time}
                          </span>
                        )}
                        {event.duration && <span>{event.duration}</span>}
                      </div>
                      <span className={cn("inline-block mt-2 px-2 py-0.5 text-xs font-medium rounded", eventTypeConfig[event.type].lightColor)}>
                        {eventTypeConfig[event.type].label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Upcoming Events */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-gray-900 mb-4">Upcoming</h3>
              <div className="space-y-3">
                {events
                  .filter((e) => e.date >= new Date())
                  .sort((a, b) => a.date.getTime() - b.date.getTime())
                  .slice(0, 5)
                  .map((event) => (
                    <div key={event.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className={cn("w-2 h-2 rounded-full", eventTypeConfig[event.type].color)} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{event.title}</p>
                        <p className="text-xs text-gray-500">
                          {event.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          {event.time && ` • ${event.time}`}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          {/* Event Types Legend */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-gray-900 mb-4">Event Types</h3>
              <div className="space-y-2">
                {Object.entries(eventTypeConfig).map(([key, config]) => (
                  <div key={key} className="flex items-center gap-2">
                    <div className={cn("w-3 h-3 rounded-full", config.color)} />
                    <span className="text-sm text-gray-600">{config.label}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add Event Modal */}
      <Modal
        isOpen={showEventModal}
        onClose={() => setShowEventModal(false)}
        title="Add Event"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Event Title</label>
            <input
              type="text"
              value={newEvent.title}
              onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              placeholder="Event title"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
              <input
                type="date"
                value={newEvent.date}
                onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Time</label>
              <input
                type="time"
                value={newEvent.time}
                onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
            <select
              value={newEvent.type}
              onChange={(e) => setNewEvent({ ...newEvent, type: e.target.value as any })}
              className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <option value="meeting">Meeting</option>
              <option value="deadline">Deadline</option>
              <option value="task">Task</option>
              <option value="event">Event</option>
            </select>
          </div>
          <div className="flex gap-3 justify-end pt-4">
            <Button variant="outline" onClick={() => setShowEventModal(false)}>Cancel</Button>
            <Button onClick={() => {
              if (newEvent.title && newEvent.date) {
                setEvents([...events, {
                  id: Date.now().toString(),
                  title: newEvent.title,
                  date: new Date(newEvent.date),
                  time: newEvent.time,
                  type: newEvent.type,
                  color: `border-${eventTypeConfig[newEvent.type].color.replace('bg-', '')}`,
                }]);
                setShowEventModal(false);
                setNewEvent({ title: '', date: '', time: '', type: 'meeting' });
              }
            }}>Add Event</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
