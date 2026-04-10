import React, { useState } from 'react';
import {
  LayoutDashboard,
  Calendar,
  Users,
  BarChart3,
  Settings,
  Radio,
  Video,
  Plus,
  LogOut,
  Menu,
  X,
  TrendingUp,
  Headphones,
  Eye,
  Clock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ScheduleCalendar, TimeslotList } from '@/components/schedule';
import { useTimeslots } from '@/hooks';
import { cn } from '@/lib/utils';
import type { Timeslot } from '@/types';
import { TimeslotModal } from './TimeslotModal';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const SIDEBAR_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'schedule', label: 'Schedule', icon: Calendar },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminDashboard() {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [timeslotModalOpen, setTimeslotModalOpen] = useState(false);
  const [editingTimeslot, setEditingTimeslot] = useState<Timeslot | null>(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [timeslotToDelete, setTimeslotToDelete] = useState<Timeslot | null>(null);

  const { timeslots, currentTimeslot, upcomingTimeslots, createTimeslot, updateTimeslot, deleteTimeslot } = useTimeslots();

  // Mock analytics data
  const analytics = {
    totalListeners: 15420,
    totalViewers: 8932,
    peakListeners: 3241,
    peakViewers: 1876,
    avgSessionDuration: 45, // minutes
    totalShows: 48,
    liveShows: 3,
  };

  const handleCreateTimeslot = (data: Partial<Timeslot>) => {
    createTimeslot(data);
    setTimeslotModalOpen(false);
  };

  const handleUpdateTimeslot = (data: Partial<Timeslot>) => {
    if (editingTimeslot) {
      updateTimeslot(editingTimeslot.id, data);
      setEditingTimeslot(null);
    }
  };

  const handleEditTimeslot = (timeslot: Timeslot) => {
    setEditingTimeslot(timeslot);
    setTimeslotModalOpen(true);
  };

  const handleDeleteTimeslot = (timeslot: Timeslot) => {
    setTimeslotToDelete(timeslot);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (timeslotToDelete) {
      await deleteTimeslot(timeslotToDelete.id);
      setDeleteDialogOpen(false);
      setTimeslotToDelete(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 bg-slate-900 border-r border-slate-800 transition-transform duration-300 lg:relative',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-20'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
                <Radio className="w-5 h-5 text-white" />
              </div>
              {sidebarOpen && (
                <div>
                  <h1 className="text-white font-bold">WE RADIO</h1>
                  <span className="text-purple-400 text-xs">ADMIN</span>
                </div>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden text-slate-400"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Navigation */}
          <ScrollArea className="flex-1 py-4">
            <nav className="space-y-1 px-2">
              {SIDEBAR_ITEMS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all',
                    activeSection === item.id
                      ? 'bg-purple-600 text-white'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  )}
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {sidebarOpen && <span>{item.label}</span>}
                </button>
              ))}
            </nav>
          </ScrollArea>

          {/* Footer */}
          <div className="p-4 border-t border-slate-800">
            <Button
              variant="ghost"
              className="w-full flex items-center gap-3 text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <LogOut className="w-5 h-5" />
              {sidebarOpen && <span>Logout</span>}
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="hidden lg:flex text-slate-400"
              >
                <Menu className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-slate-400"
              >
                <Menu className="w-5 h-5" />
              </Button>
              <h2 className="text-xl font-semibold text-white capitalize">{activeSection}</h2>
            </div>
            <div className="flex items-center gap-4">
              <Badge className="bg-green-600 text-white">
                <span className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse" />
                System Online
              </Badge>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="p-6">
          {activeSection === 'dashboard' && (
            <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  title="Total Listeners"
                  value={analytics.totalListeners.toLocaleString()}
                  icon={Headphones}
                  trend="+12%"
                  trendUp={true}
                />
                <StatCard
                  title="Total Viewers"
                  value={analytics.totalViewers.toLocaleString()}
                  icon={Eye}
                  trend="+8%"
                  trendUp={true}
                />
                <StatCard
                  title="Live Shows"
                  value={analytics.liveShows.toString()}
                  icon={Radio}
                  trend="Active"
                  trendUp={true}
                />
                <StatCard
                  title="Avg Session"
                  value={`${analytics.avgSessionDuration}m`}
                  icon={Clock}
                  trend="+5%"
                  trendUp={true}
                />
              </div>

              {/* Current & Upcoming */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Radio className="w-5 h-5 text-red-500" />
                      Currently Live
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {currentTimeslot ? (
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
                          <p className="text-slate-400">{currentTimeslot.djName}</p>
                          <Badge className="mt-2 bg-red-600 text-white">LIVE NOW</Badge>
                        </div>
                      </div>
                    ) : (
                      <p className="text-slate-500">No show currently live</p>
                    )}
                  </CardContent>
                </Card>

                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-purple-500" />
                      Next Up
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {upcomingTimeslots[0] ? (
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          'w-16 h-16 rounded-xl flex items-center justify-center',
                          upcomingTimeslots[0].mode === 'video' ? 'bg-pink-900/50' : 'bg-purple-900/50'
                        )}>
                          {upcomingTimeslots[0].mode === 'video' ? (
                            <Video className="w-8 h-8 text-pink-400" />
                          ) : (
                            <Radio className="w-8 h-8 text-purple-400" />
                          )}
                        </div>
                        <div>
                          <h4 className="text-white font-semibold">{upcomingTimeslots[0].title}</h4>
                          <p className="text-slate-400">{upcomingTimeslots[0].djName}</p>
                          <p className="text-slate-500 text-sm mt-1">
                            {new Date(upcomingTimeslots[0].startTime).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-slate-500">No upcoming shows</p>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions */}
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader>
                  <CardTitle className="text-white">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-3">
                  <Button
                    onClick={() => {
                      setEditingTimeslot(null);
                      setTimeslotModalOpen(true);
                    }}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Timeslot
                  </Button>
                  <Button variant="outline" className="border-slate-700">
                    <Users className="w-4 h-4 mr-2" />
                    Manage Users
                  </Button>
                  <Button variant="outline" className="border-slate-700">
                    <BarChart3 className="w-4 h-4 mr-2" />
                    View Reports
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}

          {activeSection === 'schedule' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Schedule Management</h3>
                <Button
                  onClick={() => {
                    setEditingTimeslot(null);
                    setTimeslotModalOpen(true);
                  }}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Timeslot
                </Button>
              </div>

              <Tabs defaultValue="list">
                <TabsList className="bg-slate-900 border border-slate-800">
                  <TabsTrigger value="list" className="data-[state=active]:bg-purple-600">List View</TabsTrigger>
                  <TabsTrigger value="calendar" className="data-[state=active]:bg-purple-600">Calendar</TabsTrigger>
                </TabsList>

                <TabsContent value="list" className="mt-4">
                  <TimeslotList
                    timeslots={timeslots}
                    onEdit={handleEditTimeslot}
                    onDelete={handleDeleteTimeslot}
                  />
                </TabsContent>

                <TabsContent value="calendar" className="mt-4">
                  <ScheduleCalendar timeslots={timeslots} />
                </TabsContent>
              </Tabs>
            </div>
          )}

          {activeSection === 'analytics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader>
                    <CardTitle className="text-white">Listener Trends</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 flex items-center justify-center">
                      <div className="text-center">
                        <TrendingUp className="w-12 h-12 text-purple-500 mx-auto mb-3" />
                        <p className="text-slate-400">Analytics visualization coming soon</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader>
                    <CardTitle className="text-white">Viewer Engagement</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 flex items-center justify-center">
                      <div className="text-center">
                        <BarChart3 className="w-12 h-12 text-pink-500 mx-auto mb-3" />
                        <p className="text-slate-400">Engagement charts coming soon</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeSection === 'users' && (
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader>
                <CardTitle className="text-white">User Management</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-400">User management features coming soon</p>
              </CardContent>
            </Card>
          )}

          {activeSection === 'settings' && (
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader>
                <CardTitle className="text-white">System Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-400">Settings panel coming soon</p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Timeslot Modal */}
      <TimeslotModal
        isOpen={timeslotModalOpen}
        onClose={() => {
          setTimeslotModalOpen(false);
          setEditingTimeslot(null);
        }}
        onSubmit={editingTimeslot ? handleUpdateTimeslot : handleCreateTimeslot}
        initialData={editingTimeslot}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-slate-900 border-slate-800 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              This action cannot be undone. This will permanently delete the timeslot
              {timeslotToDelete && <span className="font-semibold text-white"> "{timeslotToDelete.title}"</span>}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-slate-800 border-slate-700 text-white hover:bg-slate-700">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// Stat Card Component
function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  trendUp,
}: {
  title: string;
  value: string;
  icon: React.ElementType;
  trend: string;
  trendUp: boolean;
}) {
  return (
    <Card className="bg-slate-900 border-slate-800">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-slate-400 text-sm">{title}</p>
            <p className="text-2xl font-bold text-white mt-1">{value}</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-purple-900/50 flex items-center justify-center">
            <Icon className="w-5 h-5 text-purple-400" />
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2">
          <Badge
            variant="outline"
            className={cn(
              'text-xs',
              trendUp
                ? 'border-green-600 text-green-400'
                : 'border-red-600 text-red-400'
            )}
          >
            {trend}
          </Badge>
          <span className="text-slate-500 text-xs">vs last week</span>
        </div>
      </CardContent>
    </Card>
  );
}
