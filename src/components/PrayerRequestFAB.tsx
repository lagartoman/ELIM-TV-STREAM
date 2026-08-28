import React, { useState } from 'react';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { HeartHandshake } from 'lucide-react';
import { toast } from 'sonner';

export default function PrayerRequestFAB() {
  const { user, signIn } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [request, setRequest] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!user) {
      signIn();
      return;
    }
    if (!request.trim()) {
      toast.error("Por favor escribe tu petición");
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'prayers'), {
        userId: user.uid,
        userName: user.displayName || 'Anónimo',
        userEmail: user.email,
        request: request.trim(),
        timestamp: serverTimestamp(),
        status: 'pending' // pending, praying, answered
      });
      toast.success("Tu petición ha sido enviada al equipo pastoral.");
      setIsOpen(false);
      setRequest('');
    } catch (error) {
      console.error(error);
      toast.error("Hubo un error al enviar tu petición.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-2xl bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white border-0 z-40 flex items-center justify-center hover:scale-105 transition-transform"
      >
        <HeartHandshake className="w-6 h-6" />
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <HeartHandshake className="w-5 h-5 text-purple-500" />
              Petición de Oración
            </DialogTitle>
            <DialogDescription className="text-slate-500 dark:text-slate-400">
              Envía tu petición de oración. Nuestro equipo pastoral estará orando por ti de manera confidencial.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            {!user ? (
              <div className="text-center py-6 space-y-4">
                <p className="text-sm text-slate-600 dark:text-slate-400">Debes iniciar sesión para enviar una petición.</p>
                <Button onClick={signIn} className="bg-purple-600 hover:bg-purple-700 text-white">
                  Iniciar Sesión
                </Button>
              </div>
            ) : (
              <Textarea
                placeholder="Escribe tu petición aquí..."
                value={request}
                onChange={(e) => setRequest(e.target.value)}
                className="min-h-[120px] bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 resize-none focus-visible:ring-purple-500"
              />
            )}
          </div>

          {user && (
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsOpen(false)} className="border-slate-200 dark:border-slate-800">
                Cancelar
              </Button>
              <Button onClick={handleSubmit} disabled={isSubmitting} className="bg-purple-600 hover:bg-purple-700 text-white">
                {isSubmitting ? "Enviando..." : "Enviar Petición"}
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
