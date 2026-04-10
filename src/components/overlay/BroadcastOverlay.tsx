import { Mic, MicOff, Video, VideoOff, Monitor, Radio } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { StreamMode } from '@/types';

interface BroadcastOverlayProps {
  isLive: boolean;
  mode: StreamMode;
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  isScreenSharing: boolean;
  duration: number;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
  onToggleScreenShare: () => void;
  className?: string;
}

export function BroadcastOverlay({
  isLive,
  mode,
  isAudioEnabled,
  isVideoEnabled,
  isScreenSharing,
  duration,
  onToggleAudio,
  onToggleVideo,
  onToggleScreenShare,
  className,
}: BroadcastOverlayProps) {
  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={cn('absolute inset-0 pointer-events-none', className)}>
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center">
        {/* Live Badge */}
        <div className="pointer-events-auto">
          {isLive ? (
            <Badge className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 animate-pulse">
              <span className="w-2 h-2 bg-white rounded-full mr-2" />
              LIVE
            </Badge>
          ) : (
            <Badge variant="secondary" className="bg-slate-700 text-slate-300 px-4 py-2">
              <Radio className="w-4 h-4 mr-2" />
              STANDBY
            </Badge>
          )}
        </div>

        {/* Duration */}
        {isLive && (
          <div className="bg-black/60 backdrop-blur-md rounded-lg px-4 py-2">
            <span className="text-white font-mono text-lg">{formatDuration(duration)}</span>
          </div>
        )}

        {/* Mode Indicator */}
        <div className="pointer-events-auto">
          <Badge
            className={cn(
              'px-4 py-2',
              mode === 'video'
                ? 'bg-pink-600 hover:bg-pink-700 text-white'
                : 'bg-purple-600 hover:bg-purple-700 text-white'
            )}
          >
            {mode === 'video' ? <Video className="w-4 h-4 mr-2" /> : <Radio className="w-4 h-4 mr-2" />}
            {mode === 'video' ? 'VIDEO MODE' : 'AUDIO MODE'}
          </Badge>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-auto">
        <div className="flex items-center gap-3 bg-black/70 backdrop-blur-md rounded-full px-6 py-3">
          {/* Audio Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleAudio}
            className={cn(
              'w-12 h-12 rounded-full transition-all',
              isAudioEnabled
                ? 'bg-slate-700 text-white hover:bg-slate-600'
                : 'bg-red-600 text-white hover:bg-red-700'
            )}
          >
            {isAudioEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </Button>

          {/* Video Toggle (only in video mode) */}
          {mode === 'video' && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleVideo}
              className={cn(
                'w-12 h-12 rounded-full transition-all',
                isVideoEnabled
                  ? 'bg-slate-700 text-white hover:bg-slate-600'
                  : 'bg-red-600 text-white hover:bg-red-700'
              )}
            >
              {isVideoEnabled ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
            </Button>
          )}

          {/* Screen Share (only in video mode) */}
          {mode === 'video' && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleScreenShare}
              className={cn(
                'w-12 h-12 rounded-full transition-all',
                isScreenSharing
                  ? 'bg-green-600 text-white hover:bg-green-700'
                  : 'bg-slate-700 text-white hover:bg-slate-600'
              )}
            >
              <Monitor className="w-5 h-5" />
            </Button>
          )}
        </div>
      </div>

      {/* Audio Level Indicator */}
      {isAudioEnabled && (
        <div className="absolute bottom-6 right-6">
          <AudioLevelIndicator isActive={isAudioEnabled} />
        </div>
      )}
    </div>
  );
}

// Audio Level Indicator Component
function AudioLevelIndicator({ isActive }: { isActive: boolean }) {
  return (
    <div className="flex items-end gap-1 h-8">
      {[...Array(8)].map((_, i) => (
        <div
          key={i}
          className={cn(
            'w-1 bg-green-500 rounded-full transition-all duration-150',
            isActive && 'animate-pulse'
          )}
          style={{
            height: isActive ? `${20 + Math.random() * 60}%` : '20%',
            animationDelay: `${i * 50}ms`,
          }}
        />
      ))}
    </div>
  );
}
