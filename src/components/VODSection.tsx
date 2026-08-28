import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { PlaySquare, Calendar } from 'lucide-react';

interface VODItem {
  id: string;
  title: string;
  youtubeId: string;
  date: any;
  description: string;
}

export default function VODSection() {
  const [videos, setVideos] = useState<VODItem[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'vod'), orderBy('date', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setVideos(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as VODItem[]);
    });
    return unsubscribe;
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 bg-red-500/10 rounded-lg border border-red-500/20">
          <PlaySquare className="w-6 h-6 text-red-500" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Archivo de Prédicas</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Vuelve a ver nuestros mensajes anteriores</p>
        </div>
      </div>

      {videos.length === 0 ? (
        <div className="text-center py-16 text-slate-500 bg-white dark:bg-slate-900/30 rounded-2xl border border-slate-200 dark:border-slate-800 border-dashed">
          <PlaySquare className="w-12 h-12 mx-auto mb-4 opacity-20" />
          <p>No hay videos disponibles en este momento.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video) => (
            <Card key={video.id} className="overflow-hidden bg-white dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 hover:shadow-xl transition-all duration-300 group">
              <div className="relative aspect-video bg-slate-100 dark:bg-slate-950">
                <iframe
                  src={`https://www.youtube.com/embed/${video.youtubeId}`}
                  title={video.title}
                  className="w-full h-full absolute top-0 left-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
              <CardContent className="p-5">
                <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 line-clamp-2 mb-2 group-hover:text-red-500 transition-colors">{video.title}</h3>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
                  <Calendar className="w-3.5 h-3.5" />
                  {video.date?.toDate().toLocaleDateString()}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3">{video.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
