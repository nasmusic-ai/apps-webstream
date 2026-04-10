import { Radio, Video, Clock, Calendar, MoreVertical, Edit2, Trash2, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import type { Timeslot } from '@/types';

interface TimeslotListProps {
  timeslots: Timeslot[];
  onEdit?: (timeslot: Timeslot) => void;
  onDelete?: (timeslot: Timeslot) => void;
  onGoLive?: (timeslot: Timeslot) => void;
  showActions?: boolean;
  className?: string;
}

export function TimeslotList({
  timeslots,
  onEdit,
  onDelete,
  onGoLive,
  showActions = true,
  className,
}: TimeslotListProps) {
  const getStatusColor = (status: Timeslot['status'], isLive: boolean) => {
    if (isLive) return 'bg-red-600 text-white';
    switch (status) {
      case 'live':
        return 'bg-red-600 text-white';
      case 'scheduled':
        return 'bg-blue-600 text-white';
      case 'offline':
        return 'bg-slate-600 text-slate-300';
      default:
        return 'bg-slate-600 text-slate-300';
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className={cn('space-y-3', className)}>
      {timeslots.length === 0 ? (
        <div className="text-center py-8 bg-slate-950 border border-slate-800 rounded-xl">
          <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400">No timeslots scheduled</p>
          <p className="text-slate-600 text-sm">Create your first show timeslot</p>
        </div>
      ) : (
        timeslots.map((timeslot) => (
          <div
            key={timeslot.id}
            className={cn(
              'flex items-center gap-4 p-4 rounded-xl border transition-all',
              timeslot.isLive
                ? 'bg-red-950/20 border-red-500/50'
                : 'bg-slate-950 border-slate-800 hover:border-slate-700'
            )}
          >
            {/* Mode Icon */}
            <div
              className={cn(
                'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0',
                timeslot.mode === 'video'
                  ? 'bg-pink-900/50'
                  : 'bg-purple-900/50'
              )}
            >
              {timeslot.mode === 'video' ? (
                <Video className="w-6 h-6 text-pink-400" />
              ) : (
                <Radio className="w-6 h-6 text-purple-400" />
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-white font-semibold truncate">{timeslot.title}</h4>
                <Badge className={cn('text-xs', getStatusColor(timeslot.status, timeslot.isLive))}>
                  {timeslot.isLive ? 'LIVE NOW' : timeslot.status.toUpperCase()}
                </Badge>
                {timeslot.recurring !== 'none' && (
                  <Badge variant="outline" className="text-xs border-slate-700 text-slate-400">
                    {timeslot.recurring === 'daily' ? 'Daily' : 'Weekly'}
                  </Badge>
                )}
              </div>
              <p className="text-slate-400 text-sm truncate">{timeslot.description}</p>
              <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDate(timeslot.startTime)} {formatTime(timeslot.startTime)} - {formatTime(timeslot.endTime)}
                </span>
                <span>with {timeslot.djName}</span>
              </div>
            </div>

            {/* Actions */}
            {showActions && (
              <div className="flex items-center gap-2">
                {timeslot.status === 'scheduled' && !timeslot.isLive && (
                  <Button
                    size="sm"
                    onClick={() => onGoLive?.(timeslot)}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    <Play className="w-4 h-4 mr-1" />
                    Go Live
                  </Button>
                )}

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-slate-900 border-slate-700">
                    <DropdownMenuItem
                      onClick={() => onEdit?.(timeslot)}
                      className="text-slate-300 focus:text-white focus:bg-slate-800"
                    >
                      <Edit2 className="w-4 h-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => onDelete?.(timeslot)}
                      className="text-red-400 focus:text-red-400 focus:bg-red-950"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
