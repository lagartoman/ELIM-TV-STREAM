import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { ThemeProvider } from './components/theme-provider';
import { ThemeToggle } from './components/ThemeToggle';
import VideoPlayer from './components/VideoPlayer';
import ScheduleWidget from './components/ScheduleWidget';
import Grid from './components/Grid';
import Donation from './components/Donation';
import AdminPanel from './components/AdminPanel';
import Stats from './components/Stats';
import VODSection from './components/VODSection';
import PrayerRequestFAB from './components/PrayerRequestFAB';
import AuthModal from './components/AuthModal';
import { Button } from '@/components/ui/button';
import { Toaster } from '@/components/ui/sonner';
import { db } from './firebase';
import { collection, onSnapshot, query, doc, addDoc } from 'firebase/firestore';
import { 
  Tv, 
  Calendar, 
  Heart, 
  Settings, 
  BarChart3, 
  LogOut, 
  User as UserIcon,
  Menu,
  X,
  PlayCircle,
  PlaySquare,
  Radio
} from 'lucide-react';

function AppContent() {
  const { user, profile, signIn, logout, isAdmin, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('live');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeChannel, setActiveChannel] = useState<any>(null);
  const [allChannels, setAllChannels] = useState<any[]>([]);
  const [appSettings, setAppSettings] = useState({ title: 'Elim TV Stream', logoUrl: '' });
  const [hasStripe, setHasStripe] = useState(false);
  const [hasSchedule, setHasSchedule] = useState(true);

  // Check if we are in embed mode
  const isEmbed = window.location.pathname.startsWith('/embed');

  useEffect(() => {
    // Record view when channel changes
    const recordView = async () => {
      try {
        if (!isEmbed && activeChannel) {
          let ipInfo = { ip: 'Desconocida', country: 'Desconocido' };
          try {
            // Obtenemos la IP y el país de forma gratuita y sin keys usando ipwho.is o similar
            const res = await fetch('https://ipwho.is/');
            if (res.ok) {
              const data = await res.json();
              if (data.success) {
                ipInfo = { ip: data.ip, country: data.country };
              }
            }
          } catch (err) {
            console.error("No se pudo obtener la IP:", err);
          }
          
          addDoc(collection(db, 'views'), { 
            timestamp: new Date(),
            channelId: activeChannel.id,
            channelName: activeChannel.name,
            ip: ipInfo.ip,
            country: ipInfo.country
          });
        }
      } catch (e) {
        console.error(e);
      }
    };
    recordView();
  }, [activeChannel?.id]);

  useEffect(() => {
    // Request notification permission on load
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Fetch channels
    const q = query(collection(db, 'channels'));
    const unsubscribeChannels = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const channelsData = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        channelsData.sort((a: any, b: any) => {
          const orderA = a.order !== undefined ? a.order : (a.createdAt || 0);
          const orderB = b.order !== undefined ? b.order : (b.createdAt || 0);
          return orderA - orderB;
        });
        setAllChannels(channelsData);
        
        // Default to the first channel if none is selected
        setActiveChannel((currentActive: any) => {
          if (!currentActive || !channelsData.find(c => c.id === currentActive.id)) {
            return channelsData[0];
          }
          // Update active channel if its data changed (e.g. went live)
          const updatedActive = channelsData.find(c => c.id === currentActive.id) as any;
          if (updatedActive) {
            // Notification logic
            if (!currentActive.isLive && updatedActive.isLive) {
              if ('Notification' in window && Notification.permission === 'granted') {
                new Notification('¡Estamos en Vivo!', {
                  body: `La transmisión de ${updatedActive.name} ha comenzado.`,
                  icon: '/favicon.ico'
                });
              }
            }
            return updatedActive;
          }
          return currentActive;
        });
      } else {
        const demoChannel = {
          id: 'demo',
          name: 'Señal Principal',
          url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
          isLive: true,
          description: 'Transmisión de prueba. Ve al panel de administración para configurar tu propia URL.'
        };
        setAllChannels([demoChannel]);
        setActiveChannel(demoChannel);
      }
    });

    // Fetch global settings
    const unsubscribeSettings = onSnapshot(doc(db, 'settings', 'general'), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setAppSettings({
          title: data.title || 'Elim TV Stream',
          logoUrl: data.logoUrl || ''
        });
        document.title = data.title || 'Elim TV Stream';
      }
    });

    
    const unsubscribeGrid = onSnapshot(collection(db, 'grid'), (snapshot) => {
      setHasSchedule(!snapshot.empty);
    });

    const unsubscribeIntegrations = onSnapshot(doc(db, 'settings', 'integrations'), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setHasStripe(!!data.stripeKey);
      }
    });

    return () => {
      unsubscribeChannels();
      unsubscribeSettings();
      unsubscribeIntegrations();
      unsubscribeGrid();
    };
  }, []);

  useEffect(() => {
    if (!hasStripe && activeTab === 'donations') {
      setActiveTab('live');
    }
  }, [hasStripe, activeTab]);

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-white dark:bg-[#0B0F19]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  // If it's an embed, render ONLY the video player
  if (isEmbed) {
    if (!activeChannel) return null;
    return (
      <div className="w-screen h-screen bg-black overflow-hidden">
        <VideoPlayer url={activeChannel.url} isLive={activeChannel.isLive} />
      </div>
    );
  }

    const navItems = [
    { id: 'live', label: 'En Vivo', icon: PlayCircle },
    { id: 'vod', label: 'Prédicas', icon: PlaySquare },
  ];
  if (hasSchedule) {
    navItems.push({ id: 'grid', label: 'Programación', icon: Calendar });
  }

  if (hasStripe) {
    navItems.push({ id: 'donations', label: 'Donaciones', icon: Heart });
  }

  if (isAdmin) {
    navItems.push(
      { id: 'stats', label: 'Estadísticas', icon: BarChart3 },
      { id: 'admin', label: 'Administración', icon: Settings }
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 flex flex-col md:flex-row font-sans selection:bg-teal-500/30 transition-colors duration-300">
      {/* Mobile Header */}
      <div className="md:hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-2">
          {appSettings.logoUrl ? (
            <img src={appSettings.logoUrl} alt="Logo" className="w-8 h-8 object-contain" />
          ) : (
            <div className="w-8 h-8 bg-gradient-to-br from-teal-400 to-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-teal-500/20">
              <Tv className="w-4 h-4 text-white" />
            </div>
          )}
          <span className="font-bold text-lg tracking-tight">{appSettings.title}</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-slate-600 dark:text-slate-300">
            {isSidebarOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border-r border-slate-200 dark:border-slate-800 w-72 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 md:bg-slate-50/50 dark:md:bg-slate-900/50
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-full flex flex-col p-6 pt-24 md:pt-6">
          <div className="hidden md:flex items-center justify-between mb-12 mt-2 px-2">
            <div className="flex items-center gap-3">
              {appSettings.logoUrl ? (
                <img src={appSettings.logoUrl} alt="Logo" className="w-10 h-10 object-contain" />
              ) : (
                <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/20">
                  <Tv className="w-5 h-5 text-white" />
                </div>
              )}
              <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400">
                {appSettings.title}
              </span>
            </div>
            <ThemeToggle />
          </div>

          <nav className="flex-1 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200
                  ${activeTab === item.id 
                    ? 'bg-teal-50 dark:bg-gradient-to-r dark:from-teal-500/10 dark:to-blue-600/10 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-500/20 shadow-sm dark:shadow-lg dark:shadow-teal-900/20' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'}
                `}
              >
                <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400 dark:text-slate-500'}`} />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-6 border-t border-slate-200 dark:border-slate-800">
            {user ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 px-2 p-3 bg-slate-100 dark:bg-slate-800/30 rounded-xl border border-slate-200 dark:border-slate-800/50">
                  <img src={profile?.photoURL || user.photoURL || undefined} className="w-10 h-10 rounded-full border-2 border-white dark:border-slate-700 shadow-sm bg-slate-200 dark:bg-slate-800 object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate text-slate-900 dark:text-slate-200">{profile?.displayName || user.displayName}</p>
                    <p className="text-[10px] text-teal-600 dark:text-teal-400 uppercase tracking-wider font-bold">{profile?.role}</p>
                  </div>
                </div>
                <Button variant="outline" className="w-full justify-start gap-2 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30 border-slate-200 dark:border-slate-800 bg-transparent" onClick={logout}>
                  <LogOut className="w-4 h-4" /> Cerrar Sesión
                </Button>
              </div>
            ) : (
              <Button className="w-full gap-2 bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-400 hover:to-blue-500 text-white border-0 shadow-lg shadow-teal-500/20" onClick={signIn}>
                <UserIcon className="w-4 h-4" /> Iniciar Sesión
              </Button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto relative">
        {/* Decorative background glow (only visible in dark mode) */}
        <div className="hidden dark:block absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-teal-500/10 blur-[120px] rounded-full pointer-events-none"></div>
        
        <div className="p-4 md:p-8 relative z-10">
          {activeTab === 'live' && activeChannel && (
            <div className={`grid grid-cols-1 ${hasSchedule ? "lg:grid-cols-3" : ""} gap-8 max-w-7xl mx-auto`}>
              <div className={`${hasSchedule ? "lg:col-span-2" : ""} space-y-6`}>
                <div className="ring-1 ring-slate-200 dark:ring-slate-800 rounded-xl shadow-2xl shadow-black/10 dark:shadow-black/50 bg-black">
                  <VideoPlayer url={activeChannel.url} isLive={activeChannel.isLive} />
                </div>
                
                <div className="bg-white dark:bg-slate-900/50 backdrop-blur-md border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-sm">
                  <h1 className="text-2xl font-bold mb-2 text-slate-900 dark:text-slate-100 flex items-center gap-3">
                    {activeChannel.name}
                    {activeChannel.isLive && (
                      <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-500 text-[10px] uppercase tracking-widest border border-red-200 dark:border-red-500/30 animate-pulse">Live</span>
                    )}
                  </h1>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">
                    {activeChannel.description || "Bienvenidos a nuestra transmisión oficial. Únete a nosotros en oración y palabra."}
                  </p>
                </div>

                {allChannels.length > 1 && (
                  <div className="bg-white dark:bg-slate-900/50 backdrop-blur-md border border-slate-200 dark:border-slate-800 p-6 rounded-xl shadow-sm">
                    <h3 className="text-lg font-bold mb-4 text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <Radio className="w-5 h-5 text-teal-500" /> Otros Canales Disponibles
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {allChannels.map((channel) => (
                        <button
                          key={channel.id}
                          onClick={() => setActiveChannel(channel)}
                          className={`
                            text-left p-3 rounded-lg border transition-all duration-200 flex flex-col gap-1
                            ${activeChannel.id === channel.id 
                              ? 'bg-teal-50 dark:bg-teal-500/10 border-teal-200 dark:border-teal-500/30 shadow-sm' 
                              : 'bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 hover:border-teal-300 dark:hover:border-teal-700 hover:bg-slate-100 dark:hover:bg-slate-900'}
                          `}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm">{channel.name}</span>
                            {channel.isLive && (
                              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" title="En Vivo"></span>
                            )}
                          </div>
                          {channel.description && (
                            <span className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                              {channel.description}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              {hasSchedule && (
                <div className="h-[600px] lg:h-auto">
                  <ScheduleWidget />
                </div>
              )}
            </div>
          )}

          {activeTab === 'vod' && (
            <div className="max-w-7xl mx-auto">
              <VODSection />
            </div>
          )}

          {activeTab === 'grid' && (
            <div className="max-w-4xl mx-auto">
              <Grid />
            </div>
          )}

          {activeTab === 'donations' && hasStripe && (
            <div className="max-w-4xl mx-auto py-12">
              <Donation />
            </div>
          )}

          {activeTab === 'admin' && isAdmin && <AdminPanel />}
          
          {activeTab === 'stats' && isAdmin && (
            <div className="max-w-6xl mx-auto">
              <Stats />
            </div>
          )}
        </div>
      </main>
      
      {/* Floating Action Button for Prayer Requests */}
      <PrayerRequestFAB />
      
      <AuthModal />
      <Toaster position="top-center" />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
