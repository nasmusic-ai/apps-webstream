import { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Monitor,
  Radio,
  Play,
  Square,
  Users,
  Volume2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { BroadcastOverlay } from '@/components/overlay';
import { LiveChat } from '@/components/chat';
import { useWebRTC, useChat, useTimeslots } from '@/hooks';
import { cn } from '@/lib/utils';
import type { StreamMode, Timeslot } from '@/types';

export function BroadcastPanel() {
  const [isLive, setIsLive] = useState(false);
  const [mode, setMode] = useState<StreamMode>('video');
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [streamDuration, setStreamDuration] = useState(0);
  const [selectedTimeslot, setSelectedTimeslot] = useState<Timeslot | null>(null);
  const [showPreview, setShowPreview] = useState(true);
  const [audioLevel, setAudioLevel] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  const { upcomingTimeslots } = useTimeslots();
  const {
    localStream,
    isConnecting,
    error,
    startBroadcast,
    stopBroadcast,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
    isAudioEnabled,
    isVideoEnabled,
    isScreenSharing,
    audioLevel: realAudioLevel,
  } = useWebRTC({
    roomId: 'broadcast-room',
    isBroadcaster: true,
  });

  const { messages, sendMessage } = useChat({
    roomId: 'broadcast-room',
    userId: 'dj-user',
    userName: 'DJ Host',
  });

  // Update video preview when stream changes
  useEffect(() => {
    if (videoRef.current && localStream) {
      videoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  // Stream duration timer
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isLive) {
      interval = setInterval(() => {
        setStreamDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isLive]);

  // Simulate audio level visualization
  useEffect(() => {
    if (!isLive || !isAudioEnabled) {
      setAudioLevel(0);
      return;
    }
    setAudioLevel(realAudioLevel);
  }, [isLive, isAudioEnabled, realAudioLevel]);

  const handleGoLive = async () => {
    try {
      await startBroadcast({
        audio: true,
        video: mode === 'video' ? { width: 1280, height: 720 } : false,
      });
      setIsLive(true);
      setStreamDuration(0);
    } catch (err) {
      console.error('Failed to start broadcast:', err);
    }
  };

  const handleEndStream = () => {
    stopBroadcast();
    setIsLive(false);
    setStreamDuration(0);
  };

  const handleToggleScreenShare = async () => {
    await toggleScreenShare();
  };

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
              <Radio className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold">WE RADIO</h1>
              <span className="text-purple-400 text-xs">BROADCAST PANEL</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {isLive && (
              <Badge className="bg-red-600 text-white animate-pulse">
                <span className="w-2 h-2 bg-white rounded-full mr-2" />
                LIVE
              </Badge>
            )}
            <div className="flex items-center gap-2 text-slate-400">
              <Users className="w-4 h-4" />
              <span>1,247</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-4 lg:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Preview & Controls */}
          <div className="lg:col-span-2 space-y-6">
            {/* Preview Window */}
            <Card className="bg-slate-900 border-slate-800 overflow-hidden">
              <CardContent className="p-0 relative">
                <div className="aspect-video bg-black relative">
                  {showPreview && localStream ? (
                    <>
                      <video
                        ref={videoRef}
                        autoPlay
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                      />
                      <BroadcastOverlay
                        isLive={isLive}
                        mode={mode}
                        isAudioEnabled={isAudioEnabled}
                        isVideoEnabled={isVideoEnabled}
                        isScreenSharing={isScreenSharing}
                        duration={streamDuration}
                        onToggleAudio={toggleAudio}
                        onToggleVideo={toggleVideo}
                        onToggleScreenShare={handleToggleScreenShare}
                      />
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="text-center">
                        <Video className="w-16 h-16 text-slate-700 mx-auto mb-4" />
                        <p className="text-slate-500">Camera preview disabled</p>
                        <Button
                          variant="outline"
                          className="mt-3 border-slate-700"
                          onClick={() => setShowPreview(true)}
                        >
                          Enable Preview
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Stream Controls */}
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader>
                <CardTitle className="text-white">Stream Controls</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {/* Audio Toggle */}
                  <button
                    onClick={toggleAudio}
                    className={cn(
                      'flex flex-col items-center gap-2 p-4 rounded-xl border transition-all',
                      isAudioEnabled
                        ? 'bg-green-900/30 border-green-600 text-green-400'
                        : 'bg-red-900/30 border-red-600 text-red-400'
                    )}
                  >
                    {isAudioEnabled ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
                    <span className="text-sm font-medium">
                      {isAudioEnabled ? 'Mic On' : 'Mic Off'}
                    </span>
                  </button>

                  {/* Video Toggle */}
                  <button
                    onClick={toggleVideo}
                    className={cn(
                      'flex flex-col items-center gap-2 p-4 rounded-xl border transition-all',
                      isVideoEnabled
                        ? 'bg-green-900/30 border-green-600 text-green-400'
                        : 'bg-red-900/30 border-red-600 text-red-400'
                    )}
                  >
                    {isVideoEnabled ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
                    <span className="text-sm font-medium">
                      {isVideoEnabled ? 'Camera On' : 'Camera Off'}
                    </span>
                  </button>

                  {/* Screen Share */}
                  <button
                    onClick={handleToggleScreenShare}
                    className={cn(
                      'flex flex-col items-center gap-2 p-4 rounded-xl border transition-all',
                      isScreenSharing
                        ? 'bg-blue-900/30 border-blue-600 text-blue-400'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    )}
                  >
                    <Monitor className="w-6 h-6" />
                    <span className="text-sm font-medium">
                      {isScreenSharing ? 'Sharing' : 'Share Screen'}
                    </span>
                  </button>

                  {/* Mode Toggle */}
                  <button
                    onClick={() => setMode(mode === 'audio' ? 'video' : 'audio')}
                    className={cn(
                      'flex flex-col items-center gap-2 p-4 rounded-xl border transition-all',
                      mode === 'video'
                        ? 'bg-pink-900/30 border-pink-600 text-pink-400'
                        : 'bg-purple-900/30 border-purple-600 text-purple-400'
                    )}
                  >
                    {mode === 'video' ? <Video className="w-6 h-6" /> : <Radio className="w-6 h-6" />}
                    <span className="text-sm font-medium">
                      {mode === 'video' ? 'Video Mode' : 'Audio Mode'}
                    </span>
                  </button>
                </div>

                {/* Go Live Button */}
                <div className="mt-6">
                  {!isLive ? (
                    <Button
                      onClick={handleGoLive}
                      disabled={isConnecting}
                      className="w-full h-14 bg-red-600 hover:bg-red-700 text-white text-lg font-semibold"
                    >
                      {isConnecting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                          Connecting...
                        </>
                      ) : (
                        <>
                          <Play className="w-5 h-5 mr-2 fill-white" />
                          GO LIVE
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button
                      onClick={handleEndStream}
                      variant="destructive"
                      className="w-full h-14 text-lg font-semibold"
                    >
                      <Square className="w-5 h-5 mr-2 fill-white" />
                      END STREAM
                    </Button>
                  )}
                </div>

                {error && (
                  <p className="mt-4 text-red-400 text-sm text-center">{error}</p>
                )}
              </CardContent>
            </Card>

            {/* Audio Levels */}
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Volume2 className="w-5 h-5" />
                  Audio Levels
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <div className="flex-1 h-8 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={cn(
                        'h-full transition-all duration-100',
                        audioLevel > 80 ? 'bg-red-500' : audioLevel > 50 ? 'bg-yellow-500' : 'bg-green-500'
                      )}
                      style={{ width: `${audioLevel}%` }}
                    />
                  </div>
                  <span className="text-slate-400 text-sm w-12 text-right">
                    {Math.round(audioLevel)}%
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Timeslots & Chat */}
          <div className="space-y-6">
            {/* Timeslot Selector */}
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader>
                <CardTitle className="text-white">Your Timeslots</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-48">
                  <div className="space-y-2">
                    {upcomingTimeslots.length === 0 ? (
                      <p className="text-slate-500 text-sm">No upcoming timeslots</p>
                    ) : (
                      upcomingTimeslots.map((slot) => (
                        <button
                          key={slot.id}
                          onClick={() => setSelectedTimeslot(slot)}
                          className={cn(
                            'w-full p-3 rounded-lg text-left transition-all',
                            selectedTimeslot?.id === slot.id
                              ? 'bg-purple-900/50 border border-purple-500'
                              : 'bg-slate-800 hover:bg-slate-700'
                          )}
                        >
                          <div className="flex items-center gap-2">
                            {slot.mode === 'video' ? (
                              <Video className="w-4 h-4 text-pink-400" />
                            ) : (
                              <Radio className="w-4 h-4 text-purple-400" />
                            )}
                            <span className="text-white font-medium text-sm">{slot.title}</span>
                          </div>
                          <p className="text-slate-400 text-xs mt-1">
                            {new Date(slot.startTime).toLocaleString()}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Stream Info */}
            {isLive && (
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader>
                  <CardTitle className="text-white">Stream Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Duration</span>
                    <span className="text-white font-mono">{formatDuration(streamDuration)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Viewers</span>
                    <span className="text-white">1,247</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Mode</span>
                    <Badge className={mode === 'video' ? 'bg-pink-600' : 'bg-purple-600'}>
                      {mode === 'video' ? 'Video' : 'Audio'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Live Chat */}
            <LiveChat
              messages={messages}
              currentUserId="dj-user"
              userRole="dj"
              onSendMessage={sendMessage}
              className="h-96"
            />
          </div>
        </div>
      </main>
    </div>
  );
}
