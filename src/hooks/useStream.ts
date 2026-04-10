import { useState, useEffect, useRef, useCallback } from 'react';
import type { Stream, StreamMode } from '@/types';

interface UseStreamProps {
  streamId?: string;
  autoPlay?: boolean;
  preferredMode?: StreamMode;
}

interface UseStreamReturn {
  stream: Stream | null;
  isPlaying: boolean;
  isLoading: boolean;
  error: string | null;
  mode: StreamMode;
  viewerCount: number;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  play: () => void;
  pause: () => void;
  toggleMode: () => void;
  setMode: (mode: StreamMode) => void;
  volume: number;
  setVolume: (volume: number) => void;
  isMuted: boolean;
  toggleMute: () => void;
}

// Mock stream data - in production, this would come from your backend
const mockStream: Stream = {
  id: 'stream-001',
  title: 'Friday Night Live',
  djId: 'dj-001',
  djName: 'DJ Pulse',
  mode: 'video',
  status: 'live',
  startedAt: new Date(),
  viewerCount: 1247,
  listenerCount: 3421,
  audioUrl: 'https://streaming.example.com/radio.mp3',
  videoUrl: 'https://streaming.example.com/live.m3u8',
  webrtcRoomId: 'room-001',
  thumbnail: '',
};

export function useStream({
  streamId = 'stream-001',
  autoPlay = false,
  preferredMode = 'audio',
}: UseStreamProps = {}): UseStreamReturn {
  const [stream, setStream] = useState<Stream | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mode, setModeState] = useState<StreamMode>(preferredMode);
  const [viewerCount, setViewerCount] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Simulate fetching stream data
  useEffect(() => {
    const fetchStream = async () => {
      try {
        setIsLoading(true);
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 500));
        setStream(mockStream);
        setViewerCount(mockStream.viewerCount);
        setIsLoading(false);
      } catch (err) {
        setError('Failed to load stream');
        setIsLoading(false);
      }
    };

    fetchStream();
  }, [streamId]);

  // Simulate viewer count updates
  useEffect(() => {
    if (!stream || stream.status !== 'live') return;

    const interval = setInterval(() => {
      setViewerCount((prev) => {
        const change = Math.floor(Math.random() * 20) - 10;
        return Math.max(0, prev + change);
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [stream]);

  // Handle autoplay
  useEffect(() => {
    if (autoPlay && stream && !isLoading) {
      play();
    }
  }, [autoPlay, stream, isLoading]);

  const play = useCallback(async () => {
    const mediaElement = mode === 'audio' ? audioRef.current : videoRef.current;
    if (mediaElement) {
      try {
        await mediaElement.play();
        setIsPlaying(true);
        setError(null);
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          console.error('Play error:', err);
          setError('Failed to play stream');
        }
      }
    }
  }, [mode]);

  const pause = useCallback(() => {
    const mediaElement = mode === 'audio' ? audioRef.current : videoRef.current;
    if (mediaElement) {
      mediaElement.pause();
      setIsPlaying(false);
    }
  }, [mode]);

  const toggleMode = useCallback(() => {
    const wasPlaying = isPlaying;
    pause();
    setModeState((prev) => (prev === 'audio' ? 'video' : 'audio'));
    // Auto-play when switching if it was playing, using a clean promise chain
    if (wasPlaying) {
      void play();
    }
  }, [isPlaying, pause, play]);

  const setMode = useCallback((newMode: StreamMode) => {
    if (newMode === mode) return;
    const wasPlaying = isPlaying;
    pause();
    setModeState(newMode);
    if (wasPlaying) {
      void play();
    }
  }, [isPlaying, mode, pause, play]);

  const setVolume = useCallback((newVolume: number) => {
    const clampedVolume = Math.max(0, Math.min(1, newVolume));
    setVolumeState(clampedVolume);
    if (audioRef.current) audioRef.current.volume = clampedVolume;
    if (videoRef.current) videoRef.current.volume = clampedVolume;
    if (clampedVolume > 0) setIsMuted(false);
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const newMuted = !prev;
      if (audioRef.current) audioRef.current.muted = newMuted;
      if (videoRef.current) videoRef.current.muted = newMuted;
      return newMuted;
    });
  }, []);

  return {
    stream,
    isPlaying,
    isLoading,
    error,
    mode,
    viewerCount,
    audioRef,
    videoRef,
    play,
    pause,
    toggleMode,
    setMode,
    volume,
    setVolume,
    isMuted,
    toggleMute,
  };
}
