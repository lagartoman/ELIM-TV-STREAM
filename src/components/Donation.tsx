import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Heart, DollarSign } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';

export default function Donation() {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDonate = async () => {
    if (!amount || isNaN(Number(amount))) {
      toast.error("Por favor ingresa un monto válido");
      return;
    }

    setLoading(true);
    // Simulating Stripe Checkout
    setTimeout(async () => {
      setLoading(false);
      try {
        await addDoc(collection(db, 'donations'), { amount: Number(amount), timestamp: new Date() });
      } catch (e) {
        console.error(e);
      }
      toast.success("¡Gracias por tu generosidad! Redirigiendo a pasarela de pago...");
      // In a real app, you'd call your backend to create a Stripe Session
      // window.location.href = session.url;
    }, 1500);
  };

  const quickAmounts = [10, 20, 50, 100];

  return (
    <Card className="w-full max-w-md mx-auto bg-slate-900/50 border-slate-800 text-slate-200 backdrop-blur-xl shadow-2xl">
      <CardHeader className="text-center pt-8">
        <div className="mx-auto w-16 h-16 bg-gradient-to-br from-red-500/20 to-pink-500/20 rounded-full flex items-center justify-center mb-6 border border-red-500/20">
          <Heart className="w-8 h-8 text-red-500 fill-red-500" />
        </div>
        <CardTitle className="text-2xl text-slate-100">Donaciones Voluntarias</CardTitle>
        <CardDescription className="text-slate-400 mt-2">
          Tu apoyo nos ayuda a seguir compartiendo el mensaje de esperanza.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-4 gap-3">
          {quickAmounts.map((a) => (
            <Button
              key={a}
              variant="outline"
              onClick={() => setAmount(a.toString())}
              className={`w-full border-slate-700 hover:bg-slate-800 hover:text-white transition-all ${Number(amount) === a ? 'bg-teal-500/20 border-teal-500/50 text-teal-400' : 'bg-slate-950/50 text-slate-300'}`}
            >
              ${a}
            </Button>
          ))}
        </div>

        <div className="relative">
          <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            type="number"
            placeholder="Otro monto"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="pl-11 bg-slate-950/50 border-slate-700 text-slate-100 h-12 text-lg focus-visible:ring-teal-500"
          />
        </div>
      </CardContent>
      <CardFooter className="pb-8">
        <Button 
          className="w-full bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-400 hover:to-blue-500 text-white border-0 h-12 text-lg font-medium shadow-lg shadow-teal-500/20" 
          onClick={handleDonate}
          disabled={loading}
        >
          {loading ? "Procesando..." : "Donar Ahora"}
        </Button>
      </CardFooter>
    </Card>
  );
}
