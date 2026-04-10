import { Play, Radio, Video, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import type { Stream, StreamMode } from '@/types';

interface MiniPlayerProps {
  stream: Stream | null;
  mode: StreamMode;
  isPlaying: boolean;
  volume: number;
  onPlay: () => void;
  onPause: () => void;
  onSetMode: (mode: StreamMode) => void;
  onVolumeChange: (volume: number) => void;
  onClose: () => void;
  onExpand: () => void;
  className?: string;
}

export function MiniPlayer({
  stream,
  mode,
  isPlaying,
  volume,
  onPlay,
  onPause,
  onSetMode,
  onVolumeChange,
  onClose,
  onExpand,
  className,
}: MiniPlayerProps) {
  if (!stream) return null;

  return (
    <div
      className={cn(
        'fixed bottom-0 left-0 right-0 bg-slate-950 border-t border-slate-800 p-3 z-50',
        className
      )}
    >
      <div className="max-w-7xl mx-auto flex items-center gap-4">
        {/* Thumbnail */}
        <div
          className="w-14 h-14 rounded-lg bg-slate-800 flex items-center justify-center cursor-pointer overflow-hidden"
          onClick={onExpand}
        >
          {stream.thumbnail ? (
            <img src={stream.thumbnail} alt={stream.title} className="w-full h-full object-cover" />
          ) : mode === 'audio' ? (
            <Radio className="w-6 h-6 text-purple-500" />
          ) : (
            <Video className="w-6 h-6 text-pink-500" />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0 cursor-pointer" onClick={onExpand}>
          <h4 className="text-white font-medium truncate">{stream.title}</h4>
          <p className="text-slate-400 text-sm truncate">{stream.djName}</p>
        </div>

        {/* Mode Toggle */}
        <div className="flex bg-slate-800 rounded-full p-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onSetMode('audio')}
            className={cn(
              'w-8 h-8 rounded-full',
              mode === 'audio' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
            )}
          >
            <Radio className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onSetMode('video')}
            className={cn(
              'w-8 h-8 rounded-full',
              mode === 'video' ? 'bg-pink-600 text-white' : 'text-slate-400 hover:text-white'
            )}
          >
            <Video className="w-4 h-4" />
          </Button>
        </div>

        {/* Play/Pause */}
        <Button
          variant="ghost"
          size="icon"
          onClick={isPlaying ? onPause : onPlay}
          className="text-white hover:bg-slate-800 w-10 h-10"
        >
          {isPlaying ? (
            <div className="flex gap-0.5">
              <span className="w-1 h-4 bg-white rounded-full" />
              <span className="w-1 h-4 bg-white rounded-full" />
            </div>
          ) : (
            <Play className="w-5 h-5 fill-white ml-0.5" />
          )}
        </Button>

        {/* Volume */}
        <div className="hidden sm:flex items-center gap-2 w-24">
          <span className="text-slate-400 text-xs">VOL</span>
          <Slider
            value={[volume * 100]}
            onValueChange={([v]) => onVolumeChange(v / 100)}
            max={100}
            step={1}
          />
        </div>

        {/* Close */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}
