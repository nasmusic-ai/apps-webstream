import { useState, useEffect } from 'react';
import { Radio, Video, Clock, Calendar, Repeat } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { Timeslot, StreamMode, RecurringType } from '@/types';

interface TimeslotModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<Timeslot>) => void;
  initialData?: Timeslot | null;
}

const RECURRING_OPTIONS: { value: RecurringType; label: string }[] = [
  { value: 'none', label: 'One-time' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
];

const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function TimeslotModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}: TimeslotModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [djName, setDjName] = useState('');
  const [mode, setMode] = useState<StreamMode>('audio');
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [recurring, setRecurring] = useState<RecurringType>('none');
  const [recurringDays, setRecurringDays] = useState<number[]>([]);

  const isEditing = !!initialData;

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setDescription(initialData.description || '');
      setDjName(initialData.djName);
      setMode(initialData.mode);
      const start = new Date(initialData.startTime);
      setStartDate(start.toISOString().split('T')[0]);
      setStartTime(start.toTimeString().slice(0, 5));
      const end = new Date(initialData.endTime);
      setEndTime(end.toTimeString().slice(0, 5));
      setRecurring(initialData.recurring);
      setRecurringDays(initialData.recurringDays || []);
    } else {
      // Reset form
      setTitle('');
      setDescription('');
      setDjName('');
      setMode('audio');
      setStartDate('');
      setStartTime('');
      setEndTime('');
      setRecurring('none');
      setRecurringDays([]);
    }
  }, [initialData, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const startDateTime = new Date(`${startDate}T${startTime}`);
    const endDateTime = new Date(`${startDate}T${endTime}`);

    // If end time is before start time, assume it's the next day
    if (endDateTime <= startDateTime) {
      endDateTime.setDate(endDateTime.getDate() + 1);
    }

    onSubmit({
      title,
      description,
      djName,
      mode,
      startTime: startDateTime,
      endTime: endDateTime,
      recurring,
      recurringDays: recurring === 'weekly' ? recurringDays : undefined,
    });
  };

  const toggleRecurringDay = (day: number) => {
    setRecurringDays((prev) =>
      prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day].sort()
    );
  };

  const isValid =
    title.trim() &&
    djName.trim() &&
    startDate &&
    startTime &&
    endTime &&
    (recurring !== 'weekly' || recurringDays.length > 0);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {isEditing ? 'Edit Timeslot' : 'Create Timeslot'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Show Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Friday Night Live"
              className="bg-slate-950 border-slate-700 text-white"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of the show..."
              className="bg-slate-950 border-slate-700 text-white resize-none"
              rows={3}
            />
          </div>

          {/* DJ Name */}
          <div className="space-y-2">
            <Label htmlFor="djName">DJ / Host Name</Label>
            <Input
              id="djName"
              value={djName}
              onChange={(e) => setDjName(e.target.value)}
              placeholder="e.g., DJ Pulse"
              className="bg-slate-950 border-slate-700 text-white"
            />
          </div>

          {/* Stream Mode */}
          <div className="space-y-2">
            <Label>Stream Mode</Label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setMode('audio')}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 p-4 rounded-xl border transition-all',
                  mode === 'audio'
                    ? 'bg-purple-900/50 border-purple-500 text-white'
                    : 'bg-slate-950 border-slate-700 text-slate-400 hover:border-slate-600'
                )}
              >
                <Radio className="w-5 h-5" />
                Audio Only
              </button>
              <button
                type="button"
                onClick={() => setMode('video')}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 p-4 rounded-xl border transition-all',
                  mode === 'video'
                    ? 'bg-pink-900/50 border-pink-500 text-white'
                    : 'bg-slate-950 border-slate-700 text-slate-400 hover:border-slate-600'
                )}
              >
                <Video className="w-5 h-5" />
                Video + Audio
              </button>
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Date</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-slate-950 border-slate-700 text-white pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Time</Label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <Input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="bg-slate-950 border-slate-700 text-white pl-10"
                  />
                </div>
                <span className="text-slate-500">to</span>
                <Input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="bg-slate-950 border-slate-700 text-white flex-1"
                />
              </div>
            </div>
          </div>

          {/* Recurring */}
          <div className="space-y-2">
            <Label>Recurring</Label>
            <Select value={recurring} onValueChange={(v) => setRecurring(v as RecurringType)}>
              <SelectTrigger className="bg-slate-950 border-slate-700 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700">
                {RECURRING_OPTIONS.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                    className="text-white focus:bg-slate-800 focus:text-white"
                  >
                    <div className="flex items-center gap-2">
                      <Repeat className="w-4 h-4" />
                      {option.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Weekly Days Selection */}
          {recurring === 'weekly' && (
            <div className="space-y-2">
              <Label>Repeat on</Label>
              <div className="flex gap-2 flex-wrap">
                {WEEK_DAYS.map((day, index) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleRecurringDay(index)}
                    className={cn(
                      'w-10 h-10 rounded-lg text-sm font-medium transition-all',
                      recurringDays.includes(index)
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-950 border border-slate-700 text-slate-400 hover:border-slate-600'
                    )}
                  >
                    {day.charAt(0)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 border-slate-700"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!isValid}
              className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:opacity-50"
            >
              {isEditing ? 'Save Changes' : 'Create Timeslot'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
