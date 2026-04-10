// WE RADIO LIVE - Core Types

export type StreamMode = 'audio' | 'video';
export type UserRole = 'admin' | 'dj' | 'viewer';
export type StreamStatus = 'live' | 'offline' | 'scheduled';
export type RecurringType = 'none' | 'daily' | 'weekly';

export interface User {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  avatar?: string;
  createdAt: Date;
}

export interface Timeslot {
  id: string;
  title: string;
  description?: string;
  djId: string;
  djName: string;
  djAvatar?: string;
  mode: StreamMode;
  startTime: Date;
  endTime: Date;
  recurring: RecurringType;
  recurringDays?: number[]; // 0-6 for weekly
  status: StreamStatus;
  isLive: boolean;
  thumbnail?: string;
  tags?: string[];
}

export interface Stream {
  id: string;
  timeslotId?: string;
  title: string;
  djId: string;
  djName: string;
  mode: StreamMode;
  status: StreamStatus;
  startedAt?: Date;
  endedAt?: Date;
  viewerCount: number;
  listenerCount: number;
  audioUrl?: string;
  videoUrl?: string;
  rtmpUrl?: string;
  webrtcRoomId?: string;
  thumbnail?: string;
}

export interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  message: string;
  timestamp: Date;
  isModerator?: boolean;
}

export interface UserPreferences {
  streamMode: StreamMode;
  volume: number;
  lastStreamId?: string;
  theme: 'dark' | 'light' | 'system';
  autoPlay: boolean;
  showChat: boolean;
  quality: 'auto' | 'low' | 'medium' | 'high';
}

export interface StreamStats {
  totalViewers: number;
  totalListeners: number;
  peakViewers: number;
  peakListeners: number;
  duration: number; // in seconds
  chatMessages: number;
}

export interface OverlayConfig {
  showLogo: boolean;
  showTitle: boolean;
  showDJName: boolean;
  showLiveBadge: boolean;
  lowerThirdText?: string;
  primaryColor: string;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

export interface BroadcastSettings {
  mode: StreamMode;
  enableCamera: boolean;
  enableMic: boolean;
  enableScreenShare: boolean;
  videoQuality: 'low' | 'medium' | 'high';
  audioQuality: 'low' | 'medium' | 'high';
}

export interface ScheduleDay {
  date: Date;
  timeslots: Timeslot[];
}

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  timestamp: Date;
  read: boolean;
}
