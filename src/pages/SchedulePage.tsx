import React from 'react';
import { useTimeslots } from '@/hooks';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';
import { Calendar, Clock, Music, Video, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function SchedulePage() {
  const { timeslots, isLoading } = useTimeslots();
  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-bold text-white flex items-center gap-3">
            <Calendar className="w-10 h-10 text-purple-500" />
            Broadcast Schedule
          </h1>
          <p className="text-slate-400 mt-2">Tune in to your favorite DJs and shows throughout the week.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
        {weekDays.map((day) => {
          const daySlots = timeslots.filter(slot => isSameDay(new Date(slot.startTime), day))
            .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
          const isToday = isSameDay(day, today);

          return (
            <div key={day.toString()} className="flex flex-col gap-4">
              <div className={`text-center p-3 rounded-t-xl border-x border-t ${
                isToday ? 'bg-purple-600/20 border-purple-500/50' : 'bg-slate-900/50 border-slate-800'
              }`}>
                <div className={`text-xs font-bold uppercase tracking-wider ${isToday ? 'text-purple-400' : 'text-slate-500'}`}>
                  {format(day, 'eee')}
                </div>
                <div className={`text-2xl font-bold ${isToday ? 'text-white' : 'text-slate-300'}`}>
                  {format(day, 'd')}
                </div>
              </div>

              <ScrollArea className="h-[500px] rounded-b-xl border border-slate-800 bg-slate-900/20 p-2">
                <div className="flex flex-col gap-3">
                  {daySlots.length > 0 ? (
                    daySlots.map((slot) => (
                      <Card key={slot.id} className="bg-slate-900/80 border-slate-800 hover:border-slate-700 transition-colors overflow-hidden">
                        <CardHeader className="p-3 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <Badge variant={slot.mode === 'video' ? 'default' : 'secondary'} className="text-[10px] h-4 px-1 flex items-center gap-1 bg-purple-600/20 text-purple-400 border-none">
                              {slot.mode === 'video' ? <Video size={10} /> : <Music size={10} />}
                              {slot.mode.toUpperCase()}
                            </Badge>
                            {slot.isLive && (
                              <Badge className="bg-red-500 text-[10px] h-4 px-1 border-none animate-pulse">LIVE</Badge>
                            )}
                          </div>
                          <CardTitle className="text-sm font-semibold text-white line-clamp-1">{slot.title}</CardTitle>
                        </CardHeader>
                        <CardContent className="p-3 pt-0">
                          <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                            <Clock size={12} className="text-purple-500" />
                            {format(new Date(slot.startTime), 'HH:mm')} - {format(new Date(slot.endTime), 'HH:mm')}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-300">
                            <User size={12} className="text-slate-500" />
                            {slot.djName}
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <div className="text-[10px] text-slate-600 text-center py-8 italic">No shows scheduled</div>
                  )}
                </div>
              </ScrollArea>
            </div>
          );
        })}
      </div>
    </div>
  );
}
