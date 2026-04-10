import { useEffect, useRef, useState } from 'react';
import { Radio, Video, Play, Pause, Volume2, VolumeX, Maximize2, Minimize2, Users, Headphones } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { Stream, StreamMode } from '@/types';

interface HybridPlayerProps {
  stream: Stream | null;
  mode: StreamMode;
  isPlaying: boolean;
  isLoading: boolean;
  viewerCount: number;
  volume: number;
  isMuted: boolean;
  onPlay: () => void;
  onPause: () => void;
  onSetMode: (mode: StreamMode) => void;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  className?: string;
}

export function HybridPlayer({
  stream,
  mode,
  isPlaying,
  isLoading,
  viewerCount,
  volume,
  isMuted,
  onPlay,
  onPause,
  onSetMode,
  onVolumeChange,
  onToggleMute,
  className,
}: HybridPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync media elements with state
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume;
      videoRef.current.muted = isMuted;
    }
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.muted = isMuted;
    }
  }, [volume, isMuted]);

  // Handle play/pause
  useEffect(() => {
    const mediaElement = mode === 'audio' ? audioRef.current : videoRef.current;
    if (mediaElement) {
      if (isPlaying) {
        mediaElement.play().catch(console.error);
      } else {
        mediaElement.pause();
      }
    }
  }, [isPlaying, mode]);

  const handlePlayPause = () => {
    if (isPlaying) {
      onPause();
    } else {
      onPlay();
    }
  };

  const toggleFullscreen = () => {
    const container = document.getElementById('player-container');
    if (!container) return;

    if (!document.fullscreenElement) {
      container.requestFullscreen().then(() => setIsFullscreen(true)).catch(console.error);
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(console.error);
    }
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  const isLive = stream?.status === 'live';
  const count = mode === 'audio' ? stream?.listenerCount || 0 : viewerCount;

  return (
    <div
      id="player-container"
      className={cn(
        'relative bg-black rounded-xl overflow-hidden group',
        isFullscreen ? 'fixed inset-0 z-50 rounded-none' : '',
        className
      )}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      {/* Video Element */}
      {mode === 'video' && (
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          poster={stream?.thumbnail || '/placeholder-video.jpg'}
          playsInline
        >
          <source src={stream?.videoUrl} type="application/x-mpegURL" />
          Your browser does not support the video tag.
        </video>
      )}

      {/* Audio Visualizer (when audio mode) */}
      {mode === 'audio' && (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900">
          <audio ref={audioRef} src={stream?.audioUrl} />
          <AudioVisualizer isPlaying={isPlaying} />
        </div>
      )}

      {/* Live Badge */}
      {isLive && (
        <div className="absolute top-4 left-4 z-20">
          <Badge className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 animate-pulse">
            <span className="w-2 h-2 bg-white rounded-full mr-2" />
            LIVE
          </Badge>
        </div>
      )}

      {/* Viewer Count */}
      <div className="absolute top-4 right-4 z-20">
        <Badge variant="secondary" className="bg-black/60 text-white backdrop-blur-sm">
          {mode === 'audio' ? <Headphones className="w-3 h-3 mr-1" /> : <Users className="w-3 h-3 mr-1" />}
          {count.toLocaleString()}
        </Badge>
      </div>

      {/* Mode Toggle */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20">
        <div className="flex bg-black/60 backdrop-blur-sm rounded-full p-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onSetMode('audio')}
            className={cn(
              'rounded-full px-4 transition-all',
              mode === 'audio' ? 'bg-white text-black' : 'text-white hover:text-white hover:bg-white/20'
            )}
          >
            <Radio className="w-4 h-4 mr-2" />
            Audio
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onSetMode('video')}
            className={cn(
              'rounded-full px-4 transition-all',
              mode === 'video' ? 'bg-white text-black' : 'text-white hover:text-white hover:bg-white/20'
            )}
          >
            <Video className="w-4 h-4 mr-2" />
            Video
          </Button>
        </div>
      </div>

      {/* Center Play Button (when paused) */}
      {!isPlaying && !isLoading && (
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <Button
            size="lg"
            onClick={handlePlayPause}
            className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 border-2 border-white/50"
          >
            <Play className="w-10 h-10 text-white fill-white ml-1" />
          </Button>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center z-10 bg-black/50">
          <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin" />
        </div>
      )}

      {/* Controls Overlay */}
      <div
        className={cn(
          'absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4 transition-opacity duration-300',
          showControls || !isPlaying ? 'opacity-100' : 'opacity-0'
        )}
      >
        {/* Show Info */}
        {stream && (
          <div className="mb-4">
            <h3 className="text-white font-semibold text-lg">{stream.title}</h3>
            <p className="text-white/70 text-sm">{stream.djName}</p>
          </div>
        )}

        {/* Control Bar */}
        <div className="flex items-center gap-4">
          {/* Play/Pause */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handlePlayPause}
            className="text-white hover:bg-white/20"
          >
            {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
          </Button>

          {/* Volume */}
          <div className="flex items-center gap-2 flex-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleMute}
              className="text-white hover:bg-white/20"
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </Button>
            <Slider
              value={[isMuted ? 0 : volume * 100]}
              onValueChange={([v]) => onVolumeChange(v / 100)}
              max={100}
              step={1}
              className="w-24"
            />
          </div>

          {/* Fullscreen (video only) */}
          {mode === 'video' && (
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleFullscreen}
              className="text-white hover:bg-white/20"
            >
              {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// Audio Visualizer Component
function AudioVisualizer({ isPlaying }: { isPlaying: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bars = 64;
    const barWidth = canvas.width / bars;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (isPlaying) {
        for (let i = 0; i < bars; i++) {
          const height = Math.random() * canvas.height * 0.8;
          const x = i * barWidth;
          const y = (canvas.height - height) / 2;

          const gradient = ctx.createLinearGradient(0, y, 0, y + height);
          gradient.addColorStop(0, '#a855f7');
          gradient.addColorStop(0.5, '#ec4899');
          gradient.addColorStop(1, '#a855f7');

          ctx.fillStyle = gradient;
          ctx.fillRect(x, y, barWidth - 2, height);
        }
      } else {
        // Static bars when paused
        for (let i = 0; i < bars; i++) {
          const height = 10;
          const x = i * barWidth;
          const y = (canvas.height - height) / 2;
          ctx.fillStyle = 'rgba(168, 85, 247, 0.3)';
          ctx.fillRect(x, y, barWidth - 2, height);
        }
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying]);

  return (
    <canvas
      ref={canvasRef}
      width={400}
      height={200}
      className="w-full max-w-md h-48"
    />
  );
}
