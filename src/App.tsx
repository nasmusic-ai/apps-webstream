import { useState } from 'react';
import { Headphones, Mic, BarChart3, Menu, X, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PublicPage } from '@/pages/PublicPage';
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { BroadcastPanel } from '@/pages/dj/BroadcastPanel';
import SchedulePage from '@/pages/SchedulePage';
import { cn } from '@/lib/utils';

type AppView = 'public' | 'schedule' | 'admin' | 'dj';

interface DevNavProps {
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  showDevNav: boolean;
  setShowDevNav: (show: boolean) => void;
}

const DevNav = ({ currentView, setCurrentView, showDevNav, setShowDevNav }: DevNavProps) => (
  <div className="fixed bottom-4 left-4 z-50">
    <div className={cn(
      "bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden transition-all",
      showDevNav ? "w-64" : "w-12"
    )}>
      <div className="flex items-center justify-between p-3 border-b border-slate-800">
        {showDevNav && <span className="text-white text-sm font-medium">Dev Navigation</span>}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowDevNav(!showDevNav)}
          className="w-6 h-6 text-slate-400 hover:text-white"
        >
          {showDevNav ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </Button>
      </div>
      {showDevNav && (
        <div className="p-2 space-y-1">
          <button
            onClick={() => setCurrentView('public')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all",
              currentView === 'public'
                ? "bg-purple-600 text-white"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            )}
          >
            <Headphones className="w-4 h-4" />
            Public Page
          </button>
          <button
            onClick={() => setCurrentView('schedule')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all",
              currentView === 'schedule'
                ? "bg-purple-600 text-white"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            )}
          >
            <Calendar className="w-4 h-4" />
            Weekly Schedule
          </button>
          <button
            onClick={() => setCurrentView('admin')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all",
              currentView === 'admin'
                ? "bg-purple-600 text-white"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            )}
          >
            <BarChart3 className="w-4 h-4" />
            Admin Dashboard
          </button>
          <button
            onClick={() => setCurrentView('dj')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all",
              currentView === 'dj'
                ? "bg-purple-600 text-white"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            )}
          >
            <Mic className="w-4 h-4" />
            DJ Broadcast
          </button>
        </div>
      )}
    </div>
  </div>
);

function App() {
  const [currentView, setCurrentView] = useState<AppView>('public');
  const [showDevNav, setShowDevNav] = useState(true);

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Development Navigation */}
      <DevNav
        currentView={currentView}
        setCurrentView={setCurrentView}
        showDevNav={showDevNav}
        setShowDevNav={setShowDevNav}
      />

      {/* Main Content */}
      {currentView === 'public' && <PublicPage />}
      {currentView === 'schedule' && <SchedulePage />}
      {currentView === 'admin' && <AdminDashboard />}
      {currentView === 'dj' && <BroadcastPanel />}
    </div>
  );
}

export default App;
