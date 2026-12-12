'use client';
import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { flushCloudQueue } from '@/lib/offline-queue';

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };
export default function OfflineSupport() {
  const [online, setOnline] = useState(true);
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt | null>(null);
  useEffect(() => {
    setOnline(navigator.onLine);
    if ('serviceWorker' in navigator) void navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    if (navigator.onLine) void flushCloudQueue().catch(() => undefined);
    const update = () => { setOnline(navigator.onLine); if (navigator.onLine) void flushCloudQueue().catch(() => undefined); };
    const onInstall = (event: Event) => { event.preventDefault(); setInstallPrompt(event as InstallPrompt); };
    window.addEventListener('online', update); window.addEventListener('offline', update); window.addEventListener('focus', update); window.addEventListener('am-auth-updated', update); window.addEventListener('beforeinstallprompt', onInstall);
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update); window.removeEventListener('focus', update); window.removeEventListener('am-auth-updated', update); window.removeEventListener('beforeinstallprompt', onInstall); };
  }, []);
  const install = async () => { if (!installPrompt) return; await installPrompt.prompt(); await installPrompt.userChoice; setInstallPrompt(null); };
  return <div className="offline-controls"><span className={`offline-status ${online ? 'online' : 'offline'}`} aria-live="polite">{online ? 'Online' : 'Offline · local work is safe'}</span>{installPrompt && <button className="offline-install-button" onClick={() => void install()}><Download size={13}/> Install app</button>}</div>;
}
