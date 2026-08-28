import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '../hooks/useAuth';
import { Mail, Lock, LogIn, AlertCircle } from 'lucide-react';
import { auth } from '../firebase';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { toast } from 'sonner';

export default function AuthModal() {
  const { isAuthModalOpen, setAuthModalOpen } = useAuth();
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isForgotPassword) {
        await sendPasswordResetEmail(auth, email);
        toast.success('Si el correo está registrado, recibirás un enlace de recuperación.');
        setIsForgotPassword(false);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        setAuthModalOpen(false);
        toast.success('Inicio de sesión exitoso');
      }
    } catch (err: any) {
      console.error(err);
      let errorMessage = 'Ocurrió un error. Intenta nuevamente.';
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
         errorMessage = 'Correo o contraseña incorrectos.';
      } else if (err.code === 'auth/email-already-in-use') {
         errorMessage = 'Este correo ya está registrado.';
      } else if (err.code === 'auth/weak-password') {
         errorMessage = 'La contraseña debe tener al menos 6 caracteres.';
      } else if (err.code === 'auth/invalid-email') {
         errorMessage = 'El correo electrónico no es válido.';
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const resetState = () => {
    setEmail('');
    setPassword('');
    setError('');
    setIsForgotPassword(false);
  }

  return (
    <Dialog open={isAuthModalOpen} onOpenChange={(open) => {
      setAuthModalOpen(open);
      if (!open) resetState();
    }}>
      <DialogContent className="sm:max-w-md bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
        <DialogHeader>
          <DialogTitle className="text-xl text-center">
            {isForgotPassword ? 'Recuperar Contraseña' : 'Iniciar Sesión'}
          </DialogTitle>
          <DialogDescription className="text-center text-slate-500 dark:text-slate-400">
            {isForgotPassword 
              ? 'Ingresa tu correo para recibir un enlace de recuperación.'
              : 'Accede a tu cuenta de Elim TV Stream'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-4">
          <form onSubmit={handleEmailAuth} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}
            
            <div className="space-y-2">
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  type="email"
                  placeholder="Correo electrónico"
                  className="pl-9"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {!isForgotPassword && (
              <div className="space-y-2">
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    type="password"
                    placeholder="Contraseña"
                    className="pl-9"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            <Button type="submit" className="w-full bg-teal-600 hover:bg-teal-700 text-white" disabled={loading}>
              {loading ? 'Procesando...' : (isForgotPassword ? 'Enviar enlace' : 'Iniciar Sesión')}
            </Button>
          </form>
        </div>

        <div className="flex flex-col gap-2 text-center text-sm text-slate-500 mt-2">
          {!isForgotPassword && (
            <button 
              type="button" 
              onClick={() => {
                setIsForgotPassword(true);
                setError('');
              }}
              className="hover:text-teal-600 dark:hover:text-teal-400 mt-1"
            >
              ¿Olvidaste tu contraseña?
            </button>
          )}
          
          {isForgotPassword && (
            <button 
              type="button" 
              onClick={() => {
                setIsForgotPassword(false);
                setError('');
              }}
              className="text-teal-600 dark:text-teal-400 font-medium hover:underline"
            >
              Volver al inicio de sesión
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
