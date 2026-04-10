import { useState } from 'react';
import { ChevronLeft, ChevronRight, Radio, Video, Clock, Calendar as CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Timeslot } from '@/types';

interface ScheduleCalendarProps {
  timeslots: Timeslot[];
  onSelectTimeslot?: (timeslot: Timeslot) => void;
  className?: string;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export function ScheduleCalendar({
  timeslots,
  onSelectTimeslot,
  className,
}: ScheduleCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + (direction === 'next' ? 1 : -1));
      return newDate;
    });
  };

  const getTimeslotsForDate = (date: Date) => {
    return timeslots.filter((slot) => {
      const slotDate = new Date(slot.startTime);
      return (
        slotDate.getDate() === date.getDate() &&
        slotDate.getMonth() === date.getMonth() &&
        slotDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const isToday = (day: number) => {
    const today = new Date();
    return (
      day === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear()
    );
  };

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDay }, (_, i) => i);

  return (
    <div className={cn('bg-slate-950 border border-slate-800 rounded-xl overflow-hidden', className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-purple-500" />
          <h3 className="font-semibold text-white">
            {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h3>
        </div>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigateMonth('prev')}
            className="text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentDate(new Date())}
            className="text-slate-400 hover:text-white hover:bg-slate-800"
          >
            Today
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigateMonth('next')}
            className="text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="p-4">
        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {DAYS.map((day) => (
            <div key={day} className="text-center text-xs font-medium text-slate-500 py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7 gap-1">
          {emptyDays.map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}
          {days.map((day) => {
            const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
            const dayTimeslots = getTimeslotsForDate(date);
            const hasLive = dayTimeslots.some((s) => s.isLive);
            const hasVideo = dayTimeslots.some((s) => s.mode === 'video');
            const hasAudio = dayTimeslots.some((s) => s.mode === 'audio');

            return (
              <button
                key={day}
                onClick={() => setSelectedDate(date)}
                className={cn(
                  'aspect-square rounded-lg p-1 flex flex-col items-center justify-start transition-all',
                  'hover:bg-slate-800 relative',
                  isToday(day) && 'bg-purple-900/30 border border-purple-500/50',
                  selectedDate?.getDate() === day && 'bg-slate-800'
                )}
              >
                <span
                  className={cn(
                    'text-sm font-medium',
                    isToday(day) ? 'text-purple-400' : 'text-slate-300'
                  )}
                >
                  {day}
                </span>
                {dayTimeslots.length > 0 && (
                  <div className="flex gap-0.5 mt-1">
                    {hasLive && (
                      <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                    )}
                    {hasVideo && (
                      <span className="w-1.5 h-1.5 bg-pink-500 rounded-full" />
                    )}
                    {hasAudio && (
                      <span className="w-1.5 h-1.5 bg-purple-500 rounded-full" />
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Date Timeslots */}
      {selectedDate && (
        <div className="border-t border-slate-800 p-4">
          <h4 className="text-sm font-medium text-slate-400 mb-3">
            {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </h4>
          <div className="space-y-2">
            {getTimeslotsForDate(selectedDate).length === 0 ? (
              <p className="text-slate-600 text-sm">No shows scheduled</p>
            ) : (
              getTimeslotsForDate(selectedDate).map((timeslot) => (
                <button
                  key={timeslot.id}
                  onClick={() => onSelectTimeslot?.(timeslot)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg bg-slate-900 hover:bg-slate-800 transition-colors text-left"
                >
                  <div
                    className={cn(
                      'w-10 h-10 rounded-lg flex items-center justify-center',
                      timeslot.mode === 'video' ? 'bg-pink-900/50' : 'bg-purple-900/50'
                    )}
                  >
                    {timeslot.mode === 'video' ? (
                      <Video className="w-5 h-5 text-pink-400" />
                    ) : (
                      <Radio className="w-5 h-5 text-purple-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-white font-medium truncate">{timeslot.title}</p>
                      {timeslot.isLive && (
                        <Badge className="bg-red-600 text-white text-xs px-1.5 py-0">
                          LIVE
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <Clock className="w-3 h-3" />
                      <span>
                        {new Date(timeslot.startTime).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                        {' - '}
                        {new Date(timeslot.endTime).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                  <span className="text-slate-500 text-sm">{timeslot.djName}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
