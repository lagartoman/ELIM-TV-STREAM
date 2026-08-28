import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlayCircle, Clock } from 'lucide-react';

export default function ScheduleWidget() {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    // In a real app, this would be synced from Google Sheets via a Cloud Function
    // For now, we read from the 'grid' collection which simulates the sheet data
    const q = query(collection(db, 'grid'), orderBy('startTime', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setItems(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsubscribe;
  }, []);

  // Simulating current time logic
  // In a real scenario, you'd filter by actual current time.
  // Here we just take the first 3 items for demonstration.
  const current = items[0];
  const next1 = items[1];
  const next2 = items[2];

  return (
    <Card className="bg-white dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 backdrop-blur-xl h-full shadow-xl">
      <CardHeader className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80">
        <CardTitle className="text-lg flex items-center gap-2 text-slate-900 dark:text-slate-100">
          <PlayCircle className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          Programación
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {current && (
            <div className="p-5 bg-teal-50 dark:bg-teal-500/10">
              <p className="text-xs text-teal-700 dark:text-teal-400 font-bold uppercase tracking-wider mb-1 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
                Estás viendo
              </p>
              <p className="font-bold text-lg text-slate-900 dark:text-slate-100 leading-tight">{current.title}</p>
              <p className="text-xs text-teal-600 dark:text-teal-500/80 mt-2 flex items-center gap-1.5 font-medium">
                <Clock className="w-3.5 h-3.5" />
                {current.startTime?.toDate().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {current.endTime?.toDate().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </p>
            </div>
          )}
          {next1 && (
            <div className="p-5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Después</p>
              <p className="font-semibold text-slate-800 dark:text-slate-300">{next1.title}</p>
              <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1.5">
                <Clock className="w-3 h-3" />
                {next1.startTime?.toDate().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </p>
            </div>
          )}
          {next2 && (
            <div className="p-5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Luego</p>
              <p className="font-semibold text-slate-800 dark:text-slate-300">{next2.title}</p>
              <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1.5">
                <Clock className="w-3 h-3" />
                {next2.startTime?.toDate().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </p>
            </div>
          )}
          {!current && !next1 && !next2 && (
            <div className="p-12 text-center text-slate-500 flex flex-col items-center justify-center">
              <Clock className="w-8 h-8 mb-3 opacity-20" />
              <p>No hay programación disponible</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
