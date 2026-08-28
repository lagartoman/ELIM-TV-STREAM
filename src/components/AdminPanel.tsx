import React, { useState, useEffect } from 'react';
import { db, secondaryAuth } from '../firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, query, orderBy, setDoc, Timestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Plus, Trash2, Edit2, Users, Tv, Calendar as CalendarIcon, Link as LinkIcon, Settings, Database, Code, PlaySquare, HeartHandshake, ArrowUp, ArrowDown, Upload } from 'lucide-react';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';

export default function AdminPanel() {
  const [channels, setChannels] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [gridItems, setGridItems] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({ title: 'Elim TV Stream', logoUrl: '', playerColor: '#eab308', playerLogo: '', playerWatermark: true });
  const [integrations, setIntegrations] = useState<any>({ stripeKey: '', googleSheetsKey: '', spreadsheetId: '', smtpEmail: '', smtpPassword: '' });
  const [prayersEmail, setPrayersEmail] = useState<string>('');
  const [vods, setVods] = useState<any[]>([]);
  const [prayers, setPrayers] = useState<any[]>([]);
  
  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<'channel' | 'vod' | 'user' | 'grid'>('channel');
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState({ name: '', url: '', description: '', youtubeId: '', email: '', password: '', startTime: '', endTime: '' });

  useEffect(() => {
    const unsubChannels = onSnapshot(collection(db, 'channels'), (s) => {
      const data = s.docs.map(d => ({ id: d.id, ...d.data() as any }));
      data.sort((a, b) => {
        const orderA = a.order !== undefined ? a.order : (a.createdAt || 0);
        const orderB = b.order !== undefined ? b.order : (b.createdAt || 0);
        return orderA - orderB;
      });
      setChannels(data);
    });
    const unsubUsers = onSnapshot(collection(db, 'users'), (s) => {
      setUsers(s.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubGrid = onSnapshot(query(collection(db, 'grid'), orderBy('startTime', 'asc')), (s) => {
      setGridItems(s.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubSettings = onSnapshot(doc(db, 'settings', 'general'), (doc) => {
      if (doc.exists()) setSettings(doc.data());
    });
    const unsubIntegrations = onSnapshot(doc(db, 'settings', 'integrations'), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setIntegrations(data);
        if (data.prayerEmail) setPrayersEmail(data.prayerEmail);
      }
    });
    const unsubVods = onSnapshot(query(collection(db, 'vod'), orderBy('date', 'desc')), (s) => {
      setVods(s.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubPrayers = onSnapshot(query(collection(db, 'prayers'), orderBy('timestamp', 'desc')), (s) => {
      setPrayers(s.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    return () => {
      unsubChannels();
      unsubUsers();
      unsubGrid();
      unsubSettings();
      unsubIntegrations();
      unsubVods();
      unsubPrayers();
    };
  }, []);

  const toggleLive = async (channelId: string, currentStatus: boolean) => {
    await updateDoc(doc(db, 'channels', channelId), { isLive: !currentStatus });
    toast.success("Estado de transmisión actualizado");
  };

  const deleteItem = async (col: string, id: string) => {
    if (confirm("¿Estás seguro de eliminar este elemento?")) {
      await deleteDoc(doc(db, col, id));
      toast.success("Eliminado correctamente");
    }
  };

  const openEdit = (type: 'channel' | 'vod' | 'user' | 'grid', item?: any) => {
    setDialogType(type);
    if (item) {
      setEditingItem(item);
      if (type === 'channel') {
        setFormData({ name: item.name, url: item.url, description: item.description || '', youtubeId: '', email: '', password: '', startTime: '', endTime: '' });
      } else if (type === 'vod') {
        setFormData({ name: item.title, url: '', description: item.description || '', youtubeId: item.youtubeId, email: '', password: '', startTime: '', endTime: '' });
      } else if (type === 'grid') {
        const formatForInput = (timestamp: any) => {
          if (!timestamp) return '';
          const d = timestamp.toDate();
          return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0,16);
        };
        setFormData({ name: item.title, url: '', description: '', youtubeId: '', email: '', password: '', startTime: formatForInput(item.startTime), endTime: formatForInput(item.endTime) });
      } else {
        setFormData({ name: item.displayName || '', url: '', description: '', youtubeId: '', email: item.email || '', password: '', startTime: '', endTime: '' });
      }
    } else {
      setEditingItem(null);
      setFormData({ name: '', url: '', description: '', youtubeId: '', email: '', password: '', startTime: '', endTime: '' });
    }
    setIsDialogOpen(true);
  };

  const handleExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, raw: false }) as any[][];

      const days = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
      const today = new Date();
      const currentDayOfWeek = today.getDay() || 7; // 1-7
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - currentDayOfWeek + 1);
      startOfWeek.setHours(0,0,0,0);
      
      let added = 0;
      let dayCols: Record<number, number> = {};
      let headerRow = -1;
      let timeCol = -1;

      for (let r = 0; r < rows.length; r++) {
        if (!rows[r]) continue;
        for (let c = 0; c < rows[r].length; c++) {
          const cell = String(rows[r][c] || '').toLowerCase().trim();
          const dayIndex = days.findIndex(d => cell.includes(d) || cell.includes('miércoles') || cell.includes('sábado'));
          if (dayIndex !== -1) {
            dayCols[c] = dayIndex;
            headerRow = r;
          }
          if (cell.includes('hora') || /^(\d{1,2}):(\d{2})/.test(cell)) {
            if (timeCol === -1) timeCol = c;
          }
        }
        if (Object.keys(dayCols).length > 0) break;
      }

      if (Object.keys(dayCols).length === 0) {
        // Fallback: simple pairs of (Time, Title)
        for (let r = 0; r < rows.length; r++) {
           if (!rows[r]) continue;
           let time: any = null, title = null;
           for (let c = 0; c < rows[r].length; c++) {
             const cell = rows[r][c];
             if (!cell) continue;
             if (typeof cell === 'string' && /^(\d{1,2}):(\d{2})/.test(cell.trim()) || cell instanceof Date) {
                time = cell;
                if (rows[r][c+1]) title = String(rows[r][c+1]);
             }
           }
           if (time && title) {
              let parsedTime = new Date();
              if (time instanceof Date) parsedTime = time;
              else {
                const match = String(time).match(/^(\d{1,2}):(\d{2})/);
                if (match) parsedTime.setHours(parseInt(match[1]), parseInt(match[2]), 0, 0);
              }
              const endTime = new Date(parsedTime.getTime() + 60*60*1000); // 1 hr diff
              await addDoc(collection(db, 'grid'), {
                title: String(title).trim(),
                startTime: Timestamp.fromDate(parsedTime),
                endTime: Timestamp.fromDate(endTime)
              });
              added++;
           }
        }
      } else {
        if (timeCol === -1) timeCol = 0;
        for (let r = headerRow + 1; r < rows.length; r++) {
           if (!rows[r]) continue;
           const timeCell = rows[r][timeCol];
           if (!timeCell) continue;
           
           let parsedTime = new Date();
           if (timeCell instanceof Date) {
             parsedTime = timeCell;
           } else {
             const match = String(timeCell).match(/^(\d{1,2}):(\d{2})/);
             if (match) {
                parsedTime.setHours(parseInt(match[1]), parseInt(match[2]), 0, 0);
             } else continue;
           }
           
           for (const [colStr, dayIndex] of Object.entries(dayCols)) {
              const col = parseInt(colStr);
              const title = rows[r][col];
              if (title && String(title).trim() !== '') {
                 const progDate = new Date(startOfWeek);
                 progDate.setDate(progDate.getDate() + dayIndex);
                 progDate.setHours(parsedTime.getHours(), parsedTime.getMinutes(), 0, 0);
                 
                 const endTime = new Date(progDate.getTime() + 60*60*1000);
                 await addDoc(collection(db, 'grid'), {
                   title: String(title).trim(),
                   startTime: Timestamp.fromDate(progDate),
                   endTime: Timestamp.fromDate(endTime)
                 });
                 added++;
              }
           }
        }
      }
      toast.success(`${added} programas importados desde Excel`);
    } catch (error) {
      console.error(error);
      toast.error('Error al procesar el archivo Excel');
    }
    e.target.value = ''; // Reset input
  };

  const saveItem = async () => {
    if (dialogType !== 'user' && !formData.name) {
      toast.error("El título/nombre es obligatorio");
      return;
    }
    if (dialogType === 'user' && !formData.email) {
      toast.error("El email es obligatorio");
      return;
    }

    try {
      if (dialogType === 'channel') {
        if (!formData.url) return toast.error("La URL es obligatoria");
        const data = { name: formData.name, url: formData.url, description: formData.description };
        if (editingItem) {
          await updateDoc(doc(db, 'channels', editingItem.id), data);
        } else {
          await addDoc(collection(db, 'channels'), { ...data, isLive: false, createdAt: Date.now() });
        }
      } else if (dialogType === 'vod') {
        if (!formData.youtubeId) return toast.error("El ID de YouTube es obligatorio");
        const data = { title: formData.name, youtubeId: formData.youtubeId, description: formData.description };
        if (editingItem) {
          await updateDoc(doc(db, 'vod', editingItem.id), data);
        } else {
          await addDoc(collection(db, 'vod'), { ...data, date: new Date() });
        }
      } else if (dialogType === 'grid') {
        if (!formData.startTime || !formData.endTime) return toast.error("Las fechas son obligatorias");
        const data = { 
          title: formData.name, 
          startTime: Timestamp.fromDate(new Date(formData.startTime)),
          endTime: Timestamp.fromDate(new Date(formData.endTime))
        };
        if (editingItem) {
          await updateDoc(doc(db, 'grid', editingItem.id), data);
        } else {
          await addDoc(collection(db, 'grid'), data);
        }
      } else if (dialogType === 'user') {
        const data = { displayName: formData.name || formData.email.split('@')[0], email: formData.email.toLowerCase(), role: 'admin' };
        if (editingItem) {
          await updateDoc(doc(db, 'users', editingItem.id), data);
        } else {
          if (!formData.password || formData.password.length < 6) {
            toast.error("La contraseña debe tener al menos 6 caracteres");
            return;
          }
          // Crear usuario en Auth con el secondaryApp para no desloguear al admin
          const userCredential = await createUserWithEmailAndPassword(secondaryAuth, formData.email.toLowerCase(), formData.password);
          // Crear documento del usuario con el UID
          await setDoc(doc(db, 'users', userCredential.user.uid), {
            ...data,
            uid: userCredential.user.uid,
            createdAt: Date.now()
          });
          // Cerrar sesión en el secondary app
          await secondaryAuth.signOut();
        }
      }
      toast.success("Guardado correctamente");
      setIsDialogOpen(false);
    } catch (error) {
      toast.error("Error al guardar");
      console.error(error);
    }
  };

  const updatePrayerStatus = async (id: string, status: string) => {
    await updateDoc(doc(db, 'prayers', id), { status });
    toast.success("Estado actualizado");
  };

  const saveSettings = async () => {
    await setDoc(doc(db, 'settings', 'general'), settings);
    toast.success("Configuración general guardada");
  };

  const saveIntegrations = async () => {
    await setDoc(doc(db, 'settings', 'integrations'), { ...integrations, prayerEmail: prayersEmail });
    toast.success("Integraciones guardadas");
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      toast.info("Subiendo logo...");
      const storageRef = ref(storage, `logos/${Date.now()}_${file.name}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      setSettings({ ...settings, logoUrl: url });
      toast.success("Logo subido correctamente");
    } catch (error) {
      console.error(error);
      toast.error("Error al subir el logo");
    }
  };

  const testEmail = async () => {
    if (!integrations.smtpEmail || !integrations.smtpPassword) {
      toast.error("Falta el correo o la contraseña de aplicación.");
      return;
    }
    const testDest = prompt("Ingresa un correo de destino para la prueba:");
    if (!testDest) return;

    try {
      toast.info("Enviando correo de prueba...");
      const res = await fetch('/api/test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: integrations.smtpEmail,
          password: integrations.smtpPassword,
          to: testDest
        })
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message);
      } else {
        toast.error(data.error);
      }
    } catch (e: any) {
      toast.error("Error al conectar con el servidor.");
    }
  };

  const moveChannel = async (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === channels.length - 1)
    ) {
      return;
    }

    const newChannels = [...channels];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    
    // Swap the elements in the array
    const temp = newChannels[index];
    newChannels[index] = newChannels[swapIndex];
    newChannels[swapIndex] = temp;

    // Update the 'order' field in Firestore for all channels to ensure consistency
    try {
      await Promise.all(
        newChannels.map((ch, i) => updateDoc(doc(db, 'channels', ch.id), { order: i }))
      );
      toast.success("Orden actualizado");
    } catch (error) {
      console.error("Error updating order:", error);
      toast.error("Error al actualizar orden");
    }
  };

  const activeChannel = channels.find(c => c.isLive) || channels[0];
  const embedCode = activeChannel ? `<iframe src="${window.location.origin}/embed/${activeChannel.id}" width="100%" height="100%" style="border:none; aspect-ratio: 16/9;" allowfullscreen></iframe>` : 'No hay canales disponibles';

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8 text-slate-900 dark:text-slate-100">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-600 to-blue-600 dark:from-teal-400 dark:to-blue-500">
          Panel de Administración
        </h1>
      </div>

      <Accordion className="w-full space-y-4">
        
        {/* Programación (Grilla) */}
        <AccordionItem value="grid" className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-6 shadow-sm">
          <AccordionTrigger className="hover:no-underline py-6">
            <div className="flex items-center gap-3 text-lg font-semibold">
              <CalendarIcon className="w-5 h-5 text-green-500" /> Programación (Grilla)
            </div>
          </AccordionTrigger>
          <AccordionContent className="pb-6">
            <div className="flex justify-end mb-4 gap-2">
              <label className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white cursor-pointer px-3 py-1.5 rounded-md text-sm font-medium transition-colors">
                <Upload className="w-4 h-4" /> Importar Excel
                <input type="file" accept=".xlsx, .xls" className="hidden" onChange={handleExcelUpload} />
              </label>
              <Button size="sm" className="flex gap-2 bg-green-600 hover:bg-green-700 text-white" onClick={() => openEdit('grid')}>
                <Plus className="w-4 h-4" /> Nuevo Programa
              </Button>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-slate-200 dark:border-slate-800">
                  <TableHead>Programa</TableHead>
                  <TableHead>Inicio</TableHead>
                  <TableHead>Fin</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {gridItems.map((g) => (
                  <TableRow key={g.id} className="border-slate-200 dark:border-slate-800">
                    <TableCell className="font-medium">{g.title}</TableCell>
                    <TableCell className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                      {g.startTime?.toDate().toLocaleString()}
                    </TableCell>
                    <TableCell className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                      {g.endTime?.toDate().toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEdit('grid', g)} className="hover:text-green-500">
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => deleteItem('grid', g.id)} className="hover:text-red-500">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </AccordionContent>
        </AccordionItem>

        {/* Canales */}
        <AccordionItem value="channels" className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-6 shadow-sm">
          <AccordionTrigger className="hover:no-underline py-6">
            <div className="flex items-center gap-3 text-lg font-semibold">
              <Tv className="w-5 h-5 text-teal-500" /> Gestión de Canales
            </div>
          </AccordionTrigger>
          <AccordionContent className="pb-6">
            <div className="flex justify-end mb-4">
              <Button size="sm" className="flex gap-2 bg-teal-600 hover:bg-teal-700 text-white" onClick={() => openEdit('channel')}>
                <Plus className="w-4 h-4" /> Nuevo Canal
              </Button>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-slate-200 dark:border-slate-800">
                  <TableHead>Nombre</TableHead>
                  <TableHead>URL (.m3u8)</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {channels.map((ch, index) => (
                  <TableRow key={ch.id} className="border-slate-200 dark:border-slate-800">
                    <TableCell className="font-medium">{ch.name}</TableCell>
                    <TableCell className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[200px] font-mono">
                      <div className="flex items-center gap-2">
                        <LinkIcon className="w-3 h-3" />
                        {ch.url}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch 
                          checked={ch.isLive} 
                          onCheckedChange={() => toggleLive(ch.id, ch.isLive)} 
                        />
                        <span className={ch.isLive ? "text-red-500 font-bold text-xs animate-pulse" : "text-slate-500 text-xs"}>
                          {ch.isLive ? "EN VIVO" : "OFFLINE"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <div className="flex flex-col">
                          <Button variant="ghost" size="icon" onClick={() => moveChannel(index, 'up')} disabled={index === 0} className="h-4 w-4 mb-1 p-0 hover:text-teal-500">
                            <ArrowUp className="w-3 h-3" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => moveChannel(index, 'down')} disabled={index === channels.length - 1} className="h-4 w-4 p-0 hover:text-teal-500">
                            <ArrowDown className="w-3 h-3" />
                          </Button>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => openEdit('channel', ch)} className="hover:text-teal-500">
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => deleteItem('channels', ch.id)} className="hover:text-red-500">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </AccordionContent>
        </AccordionItem>

        
        {/* Configuración del Reproductor */}
        <AccordionItem value="player" className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-6 shadow-sm">
          <AccordionTrigger className="hover:no-underline py-6">
            <div className="flex items-center gap-3 text-lg font-semibold">
              <PlaySquare className="w-5 h-5 text-purple-500" /> Configuración del Reproductor
            </div>
          </AccordionTrigger>
          <AccordionContent className="pb-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Color Principal (Botones y Barra)</label>
                <div className="flex gap-2">
                  <Input 
                    type="color"
                    value={settings.playerColor || '#eab308'} 
                    onChange={(e) => setSettings({...settings, playerColor: e.target.value})}
                    className="w-16 h-10 p-1 cursor-pointer"
                  />
                  <Input 
                    value={settings.playerColor || '#eab308'} 
                    onChange={(e) => setSettings({...settings, playerColor: e.target.value})}
                    placeholder="#eab308"
                    className="flex-1 bg-slate-50 dark:bg-slate-950/50"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Logo / Marca de Agua en Video</label>
                <Input 
                  value={settings.playerLogo || ''} 
                  onChange={(e) => setSettings({...settings, playerLogo: e.target.value})}
                  placeholder="https://ejemplo.com/watermark.png"
                  className="bg-slate-50 dark:bg-slate-950/50"
                />
              </div>

              <div className="space-y-2 flex items-center justify-between p-4 border rounded-lg border-slate-200 dark:border-slate-800">
                <div>
                  <label className="text-sm font-medium">Mostrar Marca de Agua</label>
                  <p className="text-xs text-slate-500">Muestra el logo flotando sobre el video</p>
                </div>
                <Switch 
                  checked={settings.playerWatermark !== false}
                  onCheckedChange={(checked) => setSettings({...settings, playerWatermark: checked})}
                />
              </div>
            </div>
            <Button onClick={saveSettings} className="bg-purple-600 hover:bg-purple-700 text-white">Guardar Reproductor</Button>
          </AccordionContent>
        </AccordionItem>

        {/* Configuración General */}
        <AccordionItem value="settings" className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-6 shadow-sm">
          <AccordionTrigger className="hover:no-underline py-6">
            <div className="flex items-center gap-3 text-lg font-semibold">
              <Settings className="w-5 h-5 text-blue-500" /> Configuración General
            </div>
          </AccordionTrigger>
          <AccordionContent className="pb-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Título de la Aplicación</label>
                <Input 
                  value={settings.title} 
                  onChange={(e) => setSettings({...settings, title: e.target.value})}
                  className="bg-slate-50 dark:bg-slate-950/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">URL del Logo o Subir Archivo</label>
                <div className="flex gap-2">
                  <Input 
                    value={settings.logoUrl} 
                    onChange={(e) => setSettings({...settings, logoUrl: e.target.value})}
                    placeholder="https://ejemplo.com/logo.png"
                    className="bg-slate-50 dark:bg-slate-950/50 flex-1"
                  />
                  <div className="relative">
                    <Input 
                      type="file" 
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <Button type="button" variant="outline">Subir</Button>
                  </div>
                </div>
              </div>
            </div>
            <Button onClick={saveSettings} className="bg-blue-600 hover:bg-blue-700 text-white">Guardar Configuración</Button>
          </AccordionContent>
        </AccordionItem>

        {/* Integraciones */}
        <AccordionItem value="integrations" className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-6 shadow-sm">
          <AccordionTrigger className="hover:no-underline py-6">
            <div className="flex items-center gap-3 text-lg font-semibold">
              <Database className="w-5 h-5 text-purple-500" /> Integraciones (API Keys)
            </div>
          </AccordionTrigger>
          <AccordionContent className="pb-6 space-y-6">
            <div className="space-y-4">
              <h3 className="font-medium text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800 pb-2">Stripe (Donaciones)</h3>
              <div className="space-y-2">
                <label className="text-sm font-medium">Clave Pública de Stripe</label>
                <Input 
                  type="password"
                  value={integrations.stripeKey} 
                  onChange={(e) => setIntegrations({...integrations, stripeKey: e.target.value})}
                  className="bg-slate-50 dark:bg-slate-950/50 font-mono"
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-medium text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800 pb-2">Google Sheets (Programación)</h3>
              <p className="text-xs text-slate-500">Conecta un Google Sheet para sincronizar automáticamente la programación (Estás viendo, Después, Luego).</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Google Sheets API Key</label>
                  <Input 
                    type="password"
                    value={integrations.googleSheetsKey} 
                    onChange={(e) => setIntegrations({...integrations, googleSheetsKey: e.target.value})}
                    className="bg-slate-50 dark:bg-slate-950/50 font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Spreadsheet ID</label>
                  <Input 
                    value={integrations.spreadsheetId} 
                    onChange={(e) => setIntegrations({...integrations, spreadsheetId: e.target.value})}
                    className="bg-slate-50 dark:bg-slate-950/50 font-mono"
                  />
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <h3 className="font-medium text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800 pb-2">Envío de Correos (Google App Password)</h3>
              <p className="text-xs text-slate-500">Configura una contraseña de aplicación de Google para el envío de correos de 2FA y notificaciones del sistema.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Correo Remitente (Gmail)</label>
                  <Input 
                    type="email"
                    value={integrations.smtpEmail || ''} 
                    onChange={(e) => setIntegrations({...integrations, smtpEmail: e.target.value})}
                    className="bg-slate-50 dark:bg-slate-950/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Contraseña de Aplicación (16 letras)</label>
                  <div className="flex gap-2">
                    <Input 
                      type="password"
                      value={integrations.smtpPassword || ''} 
                      onChange={(e) => setIntegrations({...integrations, smtpPassword: e.target.value})}
                      className="bg-slate-50 dark:bg-slate-950/50 flex-1"
                    />
                    <Button onClick={testEmail} variant="outline" className="shrink-0">Probar Config</Button>
                  </div>
                </div>
              </div>
            </div>

            <Button onClick={saveIntegrations} className="bg-purple-600 hover:bg-purple-700 text-white">Guardar Integraciones</Button>
          </AccordionContent>
        </AccordionItem>

        {/* VOD (Prédicas) */}
        <AccordionItem value="vod" className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-6 shadow-sm">
          <AccordionTrigger className="hover:no-underline py-6">
            <div className="flex items-center gap-3 text-lg font-semibold">
              <PlaySquare className="w-5 h-5 text-red-500" /> Archivo de Prédicas (VOD)
            </div>
          </AccordionTrigger>
          <AccordionContent className="pb-6">
            <div className="flex justify-end mb-4">
              <Button size="sm" className="flex gap-2 bg-red-600 hover:bg-red-700 text-white" onClick={() => openEdit('vod')}>
                <Plus className="w-4 h-4" /> Nuevo Video
              </Button>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-slate-200 dark:border-slate-800">
                  <TableHead>Título</TableHead>
                  <TableHead>ID YouTube</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vods.map((v) => (
                  <TableRow key={v.id} className="border-slate-200 dark:border-slate-800">
                    <TableCell className="font-medium">{v.title}</TableCell>
                    <TableCell className="text-xs text-slate-500 dark:text-slate-400 font-mono">{v.youtubeId}</TableCell>
                    <TableCell className="text-xs text-slate-500 dark:text-slate-400">{v.date?.toDate().toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEdit('vod', v)} className="hover:text-red-500">
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => deleteItem('vod', v.id)} className="hover:text-red-500">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </AccordionContent>
        </AccordionItem>

        {/* Peticiones de Oración */}
        <AccordionItem value="prayers" className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-6 shadow-sm">
          <AccordionTrigger className="hover:no-underline py-6">
            <div className="flex items-center gap-3 text-lg font-semibold">
              <HeartHandshake className="w-5 h-5 text-purple-500" /> Peticiones de Oración
            </div>
          </AccordionTrigger>
          <AccordionContent className="pb-6">
            <div className="mb-6 p-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-900/30">
              <div className="flex items-end gap-4 max-w-md">
                <div className="space-y-2 flex-1">
                  <label className="text-sm font-medium">Correo receptor de peticiones</label>
                  <Input 
                    value={prayersEmail}
                    onChange={(e) => setPrayersEmail(e.target.value)}
                    placeholder="oraciones@iglesia.com"
                    type="email"
                  />
                </div>
                <Button onClick={saveIntegrations} size="sm" variant="outline">
                  Guardar Correo
                </Button>
              </div>
            </div>

            <div className="grid gap-4">
              {prayers.length === 0 ? (
                <p className="text-slate-500 text-center py-4">No hay peticiones pendientes.</p>
              ) : (
                prayers.map((p) => (
                  <div key={p.id} className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-bold text-slate-900 dark:text-slate-100">{p.userName}</p>
                        <p className="text-xs text-slate-500">{p.userEmail} • {p.timestamp?.toDate().toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select 
                          className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded p-1"
                          value={p.status}
                          onChange={(e) => updatePrayerStatus(p.id, e.target.value)}
                        >
                          <option value="pending">Pendiente</option>
                          <option value="praying">Orando</option>
                          <option value="answered">Contestada</option>
                        </select>
                        <Button variant="ghost" size="icon" onClick={() => deleteItem('prayers', p.id)} className="h-8 w-8 text-slate-400 hover:text-red-500">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{p.request}</p>
                  </div>
                ))
              )}
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Exportar Player */}
        <AccordionItem value="embed" className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-6 shadow-sm">
          <AccordionTrigger className="hover:no-underline py-6">
            <div className="flex items-center gap-3 text-lg font-semibold">
              <Code className="w-5 h-5 text-orange-500" /> Exportar Player (Iframe)
            </div>
          </AccordionTrigger>
          <AccordionContent className="pb-6 space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Copia este código para insertar el reproductor en vivo en cualquier sitio web. El reproductor se ajustará automáticamente al tamaño del contenedor.
            </p>
            <div className="relative">
              <textarea 
                readOnly 
                value={embedCode}
                className="w-full h-24 p-4 bg-slate-100 dark:bg-slate-950 rounded-lg font-mono text-xs text-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-800 resize-none focus:outline-none"
              />
              <Button 
                size="sm" 
                className="absolute bottom-2 right-2 bg-slate-800 hover:bg-slate-700 text-white"
                onClick={() => {
                  navigator.clipboard.writeText(embedCode);
                  toast.success("Código copiado al portapapeles");
                }}
              >
                Copiar
              </Button>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Usuarios */}
        <AccordionItem value="users" className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl px-6 shadow-sm">
          <AccordionTrigger className="hover:no-underline py-6">
            <div className="flex items-center gap-3 text-lg font-semibold">
              <Users className="w-5 h-5 text-pink-500" /> Usuarios y Permisos
            </div>
          </AccordionTrigger>
          <AccordionContent className="pb-6">
            <div className="flex justify-end mb-4">
              <Button size="sm" className="flex gap-2 bg-pink-600 hover:bg-pink-700 text-white" onClick={() => openEdit('user')}>
                <Plus className="w-4 h-4" /> Nuevo Administrador
              </Button>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-slate-200 dark:border-slate-800">
                  <TableHead>Usuario</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Rol</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id} className="border-slate-200 dark:border-slate-800">
                    <TableCell className="font-medium">{u.displayName}</TableCell>
                    <TableCell className="text-slate-500 dark:text-slate-400">{u.email}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${u.role === 'admin' ? 'bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-400' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'}`}>
                        {u.role.toUpperCase()}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEdit('user', u)} className="hover:text-teal-500">
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => deleteItem('users', u.id)} className="hover:text-red-500">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </AccordionContent>
        </AccordionItem>

      </Accordion>

      {/* Dialog for Editing/Creating */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100">
          <DialogHeader>
            <DialogTitle>
              {editingItem 
                ? (dialogType === 'channel' ? 'Editar Canal' : dialogType === 'vod' ? 'Editar Video' : dialogType === 'grid' ? 'Editar Programa' : 'Editar Administrador') 
                : (dialogType === 'channel' ? 'Nuevo Canal' : dialogType === 'vod' ? 'Nuevo Video' : dialogType === 'grid' ? 'Nuevo Programa' : 'Nuevo Administrador')}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {dialogType === 'channel' ? 'Nombre del Canal' : dialogType === 'vod' ? 'Título del Video' : dialogType === 'grid' ? 'Nombre del Programa' : 'Nombre del Usuario (Opcional)'}
              </label>
              <Input 
                value={formData.name} 
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder={dialogType === 'channel' ? "Ej: Señal Principal" : dialogType === 'vod' ? "Ej: Prédica Dominical" : dialogType === 'grid' ? "Ej: Culto Dominical" : "Ej: Juan Pérez"}
                className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
              />
            </div>

            {dialogType === 'grid' && (
              <>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Hora de Inicio</label>
                  <Input 
                    type="datetime-local"
                    value={formData.startTime} 
                    onChange={(e) => setFormData({...formData, startTime: e.target.value})}
                    className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Hora de Fin</label>
                  <Input 
                    type="datetime-local"
                    value={formData.endTime} 
                    onChange={(e) => setFormData({...formData, endTime: e.target.value})}
                    className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                  />
                </div>
              </>
            )}

            {dialogType === 'channel' ? (
              <div className="space-y-2">
                <label className="text-sm font-medium">URL del Video (.m3u8)</label>
                <Input 
                  value={formData.url} 
                  onChange={(e) => setFormData({...formData, url: e.target.value})}
                  placeholder="https://ejemplo.com/stream.m3u8"
                  className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 font-mono text-xs"
                />
              </div>
            ) : dialogType === 'vod' ? (
              <div className="space-y-2">
                <label className="text-sm font-medium">ID de YouTube</label>
                <Input 
                  value={formData.youtubeId} 
                  onChange={(e) => setFormData({...formData, youtubeId: e.target.value})}
                  placeholder="Ej: dQw4w9WgXcQ"
                  className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 font-mono text-xs"
                />
              </div>
            ) : dialogType === 'user' ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Correo Electrónico</label>
                  <Input 
                    value={formData.email} 
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    placeholder="ejemplo@correo.com"
                    type="email"
                    className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                    disabled={!!editingItem} // No dejar cambiar el email si estamos editando, ya que es el ID
                  />
                </div>
                
                {!editingItem && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Contraseña</label>
                    <Input 
                      value={formData.password} 
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      placeholder="Mínimo 6 caracteres"
                      type="password"
                      className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                    />
                  </div>
                )}
              </div>
            ) : null}

            {(dialogType === 'channel' || dialogType === 'vod') && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Descripción (Opcional)</label>
                <Textarea 
                  value={formData.description} 
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Descripción..."
                  className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 resize-none"
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="border-slate-200 dark:border-slate-700">
              Cancelar
            </Button>
            <Button onClick={saveItem} className="bg-teal-600 hover:bg-teal-700 text-white">
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
