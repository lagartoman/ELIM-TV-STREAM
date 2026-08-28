import React, { useState, useEffect, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Eye, Heart, Globe } from 'lucide-react';
import { db } from '../firebase';
import { collection, onSnapshot } from 'firebase/firestore';

type TimeFilter = 'day' | 'week' | 'month' | 'year';

export default function Stats() {
  const [views, setViews] = useState<any[]>([]);
  const [donations, setDonations] = useState<any[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('day');
  const [selectedChannel, setSelectedChannel] = useState<string>('all');

  useEffect(() => {
    const unsubViews = onSnapshot(collection(db, 'views'), (snapshot) => {
      setViews(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    const unsubDonations = onSnapshot(collection(db, 'donations'), (snapshot) => {
      setDonations(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    const unsubChannels = onSnapshot(collection(db, 'channels'), (snapshot) => {
      setChannels(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => {
      unsubViews();
      unsubDonations();
      unsubChannels();
    };
  }, []);

  const getFilteredData = () => {
    const now = new Date();
    let startTime = new Date();

    if (timeFilter === 'day') {
      startTime.setHours(0, 0, 0, 0); // Today
    } else if (timeFilter === 'week') {
      startTime.setDate(now.getDate() - now.getDay()); // Start of week (Sunday)
      startTime.setHours(0, 0, 0, 0);
    } else if (timeFilter === 'month') {
      startTime.setDate(1); // Start of month
      startTime.setHours(0, 0, 0, 0);
    } else if (timeFilter === 'year') {
      startTime.setMonth(0, 1); // Start of year
      startTime.setHours(0, 0, 0, 0);
    }

    const filteredViews = views.filter(v => {
      if (!v.timestamp) return false;
      if (selectedChannel !== 'all' && v.channelId !== selectedChannel) return false;
      const date = v.timestamp.toDate ? v.timestamp.toDate() : new Date(v.timestamp);
      return date >= startTime;
    });

    const filteredDonations = donations.filter(d => {
      if (!d.timestamp) return false;
      const date = d.timestamp.toDate ? d.timestamp.toDate() : new Date(d.timestamp);
      return date >= startTime;
    });

    // Grouping data for the chart
    // We group differently based on the filter
    const groupedData = new Map();

    const addToGroup = (date: Date, isView: boolean, amount?: number) => {
      let key = '';
      if (timeFilter === 'day') {
        key = `${date.getHours().toString().padStart(2, '0')}:00`;
      } else if (timeFilter === 'week') {
        const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
        key = days[date.getDay()];
      } else if (timeFilter === 'month') {
        key = `${date.getDate()} ${date.toLocaleString('es-ES', { month: 'short' })}`;
      } else if (timeFilter === 'year') {
        key = date.toLocaleString('es-ES', { month: 'short' });
      }

      if (!groupedData.has(key)) {
        groupedData.set(key, { name: key, vistas: 0, donaciones: 0 });
      }
      const existing = groupedData.get(key);
      if (isView) {
        existing.vistas += 1;
      } else {
        existing.donaciones += (amount || 0);
      }
    };

    filteredViews.forEach(v => {
      const date = v.timestamp.toDate ? v.timestamp.toDate() : new Date(v.timestamp);
      addToGroup(date, true);
    });

    filteredDonations.forEach(d => {
      const date = d.timestamp.toDate ? d.timestamp.toDate() : new Date(d.timestamp);
      addToGroup(date, false, d.amount);
    });

    // Generate ordered chart data based on filter
    let chartData = [];
    if (timeFilter === 'day') {
      for (let i = 0; i < 24; i++) {
        const key = `${i.toString().padStart(2, '0')}:00`;
        chartData.push(groupedData.get(key) || { name: key, vistas: 0, donaciones: 0 });
      }
    } else if (timeFilter === 'week') {
      const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
      days.forEach(key => {
        chartData.push(groupedData.get(key) || { name: key, vistas: 0, donaciones: 0 });
      });
    } else if (timeFilter === 'month') {
      const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      for (let i = 1; i <= daysInMonth; i++) {
        const d = new Date(now.getFullYear(), now.getMonth(), i);
        const key = `${i} ${d.toLocaleString('es-ES', { month: 'short' })}`;
        chartData.push(groupedData.get(key) || { name: key, vistas: 0, donaciones: 0 });
      }
    } else if (timeFilter === 'year') {
      for (let i = 0; i < 12; i++) {
        const d = new Date(now.getFullYear(), i, 1);
        const key = d.toLocaleString('es-ES', { month: 'short' });
        chartData.push(groupedData.get(key) || { name: key, vistas: 0, donaciones: 0 });
      }
    }

    const totalViews = filteredViews.length;
    const totalDonations = filteredDonations.reduce((acc, curr) => acc + (curr.amount || 0), 0);

    
    const countryCounts = new Map();
    filteredViews.forEach(v => {
      const country = v.country && v.country !== 'Desconocido' ? v.country : 'Desconocido';
      countryCounts.set(country, (countryCounts.get(country) || 0) + 1);
    });
    const topCountries = Array.from(countryCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    return { totalViews, totalDonations, chartData, topCountries };

  };

  const { totalViews, totalDonations, chartData, topCountries } = useMemo(() => getFilteredData(), [views, donations, timeFilter, selectedChannel]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Estadísticas y Rendimiento</h2>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
            <select 
              value={selectedChannel}
              onChange={(e) => setSelectedChannel(e.target.value)}
              className="px-4 py-1.5 rounded-md text-sm font-medium bg-transparent text-slate-700 dark:text-slate-300 border-none outline-none focus:ring-0 cursor-pointer"
            >
              <option value="all">Todos los canales</option>
              {channels.map(ch => (
                <option key={ch.id} value={ch.id}>{ch.name}</option>
              ))}
            </select>
          </div>
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
            {(['day', 'week', 'month', 'year'] as TimeFilter[]).map((filter) => (
              <button
                key={filter}
                onClick={() => setTimeFilter(filter)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  timeFilter === filter 
                    ? 'bg-white dark:bg-slate-600 shadow-sm text-slate-900 dark:text-slate-100' 
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                {filter === 'day' ? 'Hoy' : filter === 'week' ? 'Semana' : filter === 'month' ? 'Mes' : 'Año'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StatCard 
          icon={<Eye className="text-blue-500 dark:text-blue-400" />} 
          label={`Vistas (${timeFilter === 'day' ? 'Hoy' : timeFilter === 'week' ? 'Esta Semana' : timeFilter === 'month' ? 'Este Mes' : 'Este Año'})`} 
          value={totalViews.toString()} 
        />
        <StatCard 
          icon={<Heart className="text-red-500 dark:text-red-400" />} 
          label={`Donaciones (${timeFilter === 'day' ? 'Hoy' : timeFilter === 'week' ? 'Esta Semana' : timeFilter === 'month' ? 'Este Mes' : 'Este Año'})`} 
          value={`$${totalDonations.toLocaleString()}`} 
        />
      </div>

      <Card className="bg-white dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 backdrop-blur-xl shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-medium text-slate-800 dark:text-slate-100">Rendimiento en el tiempo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorDonations" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                  itemStyle={{ color: '#0f172a' }}
                />
                <Area yAxisId="left" type="monotone" dataKey="vistas" name="Vistas" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorViews)" />
                <Area yAxisId="right" type="monotone" dataKey="donaciones" name="Donaciones ($)" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorDonations)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-white dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 backdrop-blur-xl shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-medium text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Globe className="w-5 h-5 text-teal-500" />
              Top Países de Origen
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topCountries && topCountries.length > 0 ? (
                topCountries.map((c, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{c.name}</span>
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{c.count} vistas</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500 text-center py-4">No hay datos de ubicación disponibles</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <Card className="bg-white dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 backdrop-blur-xl shadow-sm">
      <CardContent className="p-6 flex items-center gap-4">
        <div className="p-3 bg-slate-100 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/50">
          {icon}
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider">{label}</p>
          <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
