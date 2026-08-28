import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar, Clock } from 'lucide-react';

interface GridItem {
  id: string;
  title: string;
  startTime: any;
  endTime: any;
  description: string;
}

export default function Grid() {
  const [items, setItems] = useState<GridItem[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'grid'), orderBy('startTime', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as GridItem[];
      setItems(data);
    });
    return unsubscribe;
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 bg-teal-500/10 rounded-lg border border-teal-500/20">
          <Calendar className="w-5 h-5 text-teal-400" />
        </div>
        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">Programación</h2>
      </div>

      <div className="grid gap-4">
        {items.length > 0 ? (
          items.map((item) => (
            <Card key={item.id} className="overflow-hidden border-l-4 border-l-teal-500 bg-slate-900/50 border-slate-800 text-slate-200 backdrop-blur-sm hover:bg-slate-800/50 transition-colors">
              <CardContent className="p-4 flex gap-5 items-center">
                <div className="flex flex-col items-center justify-center bg-slate-950/50 rounded-xl p-3 min-w-[90px] border border-slate-800">
                  <Clock className="w-4 h-4 text-teal-500 mb-1" />
                  <span className="text-sm font-bold text-slate-100">
                    {item.startTime?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-100">{item.title}</h3>
                  <p className="text-sm text-slate-400 mt-1">{item.description}</p>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-16 text-slate-500 bg-slate-900/30 rounded-2xl border border-slate-800 border-dashed">
            <Calendar className="w-8 h-8 mx-auto mb-3 opacity-20" />
            <p>No hay eventos programados para hoy</p>
          </div>
        )}
      </div>
    </div>
  );
}
