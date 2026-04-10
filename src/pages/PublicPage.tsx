import { useState, useEffect } from 'react';
import { Radio, Calendar, MessageSquare, Users, Headphones, Video, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HybridPlayer, MiniPlayer } from '@/components/player';
import { LiveChat } from '@/components/chat';
import { ScheduleCalendar, TimeslotList } from '@/components/schedule';
import { useLocalStorage, useStream, useTimeslots, useChat } from '@/hooks';
import { cn } from '@/lib/utils';

export function PublicPage() {
  const { preferences, setStreamMode, setVolume, setShowChat } = useLocalStorage();
  const [showMiniPlayer, setShowMiniPlayer] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('now');

  const {
    stream,
    isPlaying,
    isLoading,
    mode,
    viewerCount,
    play,
    pause,
    setMode,
    volume,
    setVolume: setStreamVolume,
    isMuted,
    toggleMute,
  } = useStream({
    preferredMode: preferences.streamMode,
    autoPlay: preferences.autoPlay,
  });

  const { timeslots, currentTimeslot, upcomingTimeslots } = useTimeslots();
  const { messages, sendMessage } = useChat({
    roomId: stream?.webrtcRoomId || 'default',
    userId: 'guest-user',
    userName: 'Guest Listener',
  });

  // Sync preferences with stream
  useEffect(() => {
    if (mode !== preferences.streamMode) {
      setMode(preferences.streamMode);
    }
  }, [preferences.streamMode, mode, setMode]);

  const handleModeChange = (newMode: typeof mode) => {
    setMode(newMode);
    setStreamMode(newMode);
  };

  const handleVolumeChange = (newVolume: number) => {
    setStreamVolume(newVolume);
    setVolume(newVolume);
  };

  const isLive = stream?.status === 'live';

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
                <Radio className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-white font-bold text-xl">WE RADIO</h1>
                <span className="text-purple-400 text-xs font-medium tracking-wider">LIVE</span>
              </div>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-6">
              <a href="#" className="text-slate-300 hover:text-white transition-colors">Listen</a>
              <a href="#" className="text-slate-300 hover:text-white transition-colors">Schedule</a>
              <a href="#" className="text-slate-300 hover:text-white transition-colors">DJs</a>
              <a href="#" className="text-slate-300 hover:text-white transition-colors">About</a>
            </div>

            {/* Status & Mobile Menu */}
            <div className="flex items-center gap-4">
              {isLive ? (
                <Badge className="bg-red-600 hover:bg-red-700 text-white animate-pulse hidden sm:flex">
                  <span className="w-2 h-2 bg-white rounded-full mr-2" />
                  ON AIR
                </Badge>
              ) : (
                <Badge variant="secondary" className="bg-slate-800 text-slate-400 hidden sm:flex">
                  OFFLINE
                </Badge>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden text-white"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-slate-900 border-t border-slate-800">
            <div className="px-4 py-3 space-y-2">
              <a href="#" className="block text-slate-300 hover:text-white py-2">Listen</a>
              <a href="#" className="block text-slate-300 hover:text-white py-2">Schedule</a>
              <a href="#" className="block text-slate-300 hover:text-white py-2">DJs</a>
              <a href="#" className="block text-slate-300 hover:text-white py-2">About</a>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Player & Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hero Player */}
            <div className={cn(showMiniPlayer && 'hidden')}>
              <HybridPlayer
                stream={stream}
                mode={mode}
                isPlaying={isPlaying}
                isLoading={isLoading}
                viewerCount={viewerCount}
                volume={volume}
                isMuted={isMuted}
                onPlay={play}
                onPause={pause}
                onSetMode={handleModeChange}
                onVolumeChange={handleVolumeChange}
                onToggleMute={toggleMute}
                className="aspect-video"
              />
            </div>

            {/* Now Playing Info */}
            {currentTimeslot && (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <Badge className="bg-purple-600 text-white mb-2">NOW PLAYING</Badge>
                    <h2 className="text-2xl font-bold text-white mb-1">{currentTimeslot.title}</h2>
                    <p className="text-slate-400">with {currentTimeslot.djName}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="flex items-center gap-2 text-slate-400">
                        {mode === 'audio' ? (
                          <>
                            <Headphones className="w-4 h-4" />
                            <span>{stream?.listenerCount.toLocaleString()} listening</span>
                          </>
                        ) : (
                          <>
                            <Users className="w-4 h-4" />
                            <span>{viewerCount.toLocaleString()} watching</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="bg-slate-900 border border-slate-800">
                <TabsTrigger value="now" className="data-[state=active]:bg-purple-600">
                  <Radio className="w-4 h-4 mr-2" />
                  Now
                </TabsTrigger>
                <TabsTrigger value="schedule" className="data-[state=active]:bg-purple-600">
                  <Calendar className="w-4 h-4 mr-2" />
                  Schedule
                </TabsTrigger>
                <TabsTrigger value="upcoming" className="data-[state=active]:bg-purple-600">
                  <Video className="w-4 h-4 mr-2" />
                  Upcoming
                </TabsTrigger>
              </TabsList>

              <TabsContent value="now" className="mt-4">
                {currentTimeslot ? (
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-4">Current Show</h3>
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        'w-16 h-16 rounded-xl flex items-center justify-center',
                        currentTimeslot.mode === 'video' ? 'bg-pink-900/50' : 'bg-purple-900/50'
                      )}>
                        {currentTimeslot.mode === 'video' ? (
                          <Video className="w-8 h-8 text-pink-400" />
                        ) : (
                          <Radio className="w-8 h-8 text-purple-400" />
                        )}
                      </div>
                      <div>
                        <h4 className="text-white font-semibold">{currentTimeslot.title}</h4>
                        <p className="text-slate-400">{currentTimeslot.description}</p>
                        <p className="text-slate-500 text-sm mt-1">DJ: {currentTimeslot.djName}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center">
                    <Radio className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                    <p className="text-slate-400">No show currently live</p>
                    <p className="text-slate-600 text-sm">Check the schedule for upcoming shows</p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="schedule" className="mt-4">
                <ScheduleCalendar
                  timeslots={timeslots}
                  className="w-full"
                />
              </TabsContent>

              <TabsContent value="upcoming" className="mt-4">
                <TimeslotList
                  timeslots={upcomingTimeslots}
                  showActions={false}
                />
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column - Chat */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              {preferences.showChat ? (
                <LiveChat
                  messages={messages}
                  currentUserId="guest-user"
                  userRole="viewer"
                  onSendMessage={sendMessage}
                  className="h-[calc(100vh-8rem)]"
                />
              ) : (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center">
                  <MessageSquare className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-400">Chat is disabled</p>
                  <Button
                    variant="outline"
                    className="mt-3 border-slate-700"
                    onClick={() => setShowChat(true)}
                  >
                    Enable Chat
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Mini Player */}
      {showMiniPlayer && stream && (
        <MiniPlayer
          stream={stream}
          mode={mode}
          isPlaying={isPlaying}
          volume={volume}
          onPlay={play}
          onPause={pause}
          onSetMode={handleModeChange}
          onVolumeChange={handleVolumeChange}
          onClose={() => setShowMiniPlayer(false)}
          onExpand={() => setShowMiniPlayer(false)}
        />
      )}

      {/* Floating Mini Player Button */}
      {!showMiniPlayer && isPlaying && (
        <Button
          className="fixed bottom-6 right-6 bg-purple-600 hover:bg-purple-700 rounded-full shadow-lg"
          onClick={() => setShowMiniPlayer(true)}
        >
          <Radio className="w-5 h-5 mr-2" />
          Now Playing
        </Button>
      )}
    </div>
  );
}
