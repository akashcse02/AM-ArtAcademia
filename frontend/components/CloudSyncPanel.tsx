'use client';

import { useEffect, useState } from 'react';
import { Cloud, CloudOff, Download, RefreshCw, Upload } from 'lucide-react';
import { queueCloudSync } from '@/lib/offline-queue';

type CloudProject = { id: string; title: string; updatedAt: string };
type Conflict = { id: string; title: string; data: unknown; updatedAt: string };

async function readLocalDrawing() {
  const db = await new Promise<IDBDatabase>((resolve, reject) => { const req = indexedDB.open('am-art-academia-studio', 1); req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('documents')) req.result.createObjectStore('documents'); }; req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); });
  return new Promise<any>((resolve, reject) => { const req = db.transaction('documents', 'readonly').objectStore('documents').get('drawing-studio'); req.onsuccess = () => { db.close(); resolve(req.result ?? null); }; req.onerror = () => { db.close(); reject(req.error); }; });
}
async function writeLocalDrawing(data: any) {
  const db = await new Promise<IDBDatabase>((resolve, reject) => { const req = indexedDB.open('am-art-academia-studio', 1); req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('documents')) req.result.createObjectStore('documents'); }; req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); });
  return new Promise<void>((resolve, reject) => { const tx = db.transaction('documents', 'readwrite'); tx.objectStore('documents').put(data, 'drawing-studio'); tx.oncomplete = () => { db.close(); resolve(); }; tx.onerror = () => { db.close(); reject(tx.error); }; });
}

export default function CloudSyncPanel() {
  const [projects, setProjects] = useState<CloudProject[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [localDoc, setLocalDoc] = useState<any>(null);
  const [conflict, setConflict] = useState<Conflict | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [online, setOnline] = useState(true);
  const load = async () => {
    setBusy(true);
    try {
      setOnline(navigator.onLine);
      const local = await readLocalDrawing().catch(() => null); setLocalDoc(local);
      const response = await fetch('/api/cloud-sync', { cache: 'no-store' }); const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Sign in to view cloud work.');
      setProjects(data.projects ?? []); if (!selectedId && data.projects?.[0]) setSelectedId(data.projects[0].id);
      setMessage(local ? 'A local Drawing Studio document is ready to sync.' : 'No local Drawing Studio document was found yet. Open Drawing Studio and save a sketch first.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not load cloud library.'); }
    finally { setBusy(false); }
  };
  useEffect(() => { void load(); const update = () => setOnline(navigator.onLine); window.addEventListener('online', update); window.addEventListener('offline', update); return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update); }; }, []);

  const syncLocal = async (force = false, keepBoth = false) => {
    if (!localDoc) { setMessage('No local artwork is available.'); return; }
    setBusy(true); setConflict(null);
    const selected = projects.find((item) => item.id === selectedId);
    const title = 'My Drawing Studio artwork';
    try {
      if (!navigator.onLine) {
        await queueCloudSync({ id: crypto.randomUUID(), title, data: localDoc, createdAt: Date.now() });
        setMessage('Offline: your artwork was added to the sync queue. It will upload when you reconnect.'); return;
      }
      const response = await fetch('/api/cloud-sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...(selected && !keepBoth ? { projectId: selected.id, baseUpdatedAt: selected.updatedAt } : {}), title, data: localDoc, force }) });
      const data = await response.json();
      if (response.status === 409 && data.server) { setConflict(data.server as Conflict); setMessage(data.error || 'A cloud version changed. Choose how to resolve it.'); return; }
      if (!response.ok) throw new Error(data.error || 'Sync failed.');
      setMessage('Artwork synced to your cloud library.'); await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Sync failed.'); }
    finally { setBusy(false); }
  };
  const useCloudCopy = async () => { if (!conflict) return; try { await writeLocalDrawing(conflict.data); setLocalDoc(conflict.data); setConflict(null); setMessage('Cloud version restored to this browser.'); } catch { setMessage('Could not restore the cloud version.'); } };

  return <section className="page-wrap cloud-sync-page"><header className="cloud-sync-heading"><div><div className="eyebrow">PHASE 5 · OFFLINE & CLOUD</div><h1>Cloud studio library</h1><p>Keep a cloud copy of your Drawing Studio work and resolve edits made on another device.</p></div><span>{online ? <Cloud size={27}/> : <CloudOff size={27}/>}</span></header>
    <div className="cloud-sync-grid"><section className="cloud-sync-card"><div className="eyebrow">THIS BROWSER</div><h2>Local artwork</h2><div className="cloud-sync-file"><span className="cloud-file-icon"><Download size={18}/></span><div><b>{localDoc ? 'Drawing Studio document' : 'No local document'}</b><small>{localDoc ? `Last saved ${new Date(localDoc.savedAt || Date.now()).toLocaleString()}` : 'Open /studio and save a drawing first.'}</small></div></div><label className="cloud-sync-label">Cloud destination<select value={selectedId} onChange={(event) => setSelectedId(event.target.value)}><option value="">Create a new cloud copy</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.title} · {new Date(project.updatedAt).toLocaleDateString()}</option>)}</select></label><div className="cloud-sync-actions"><button className="button-primary" disabled={busy || !localDoc} onClick={() => void syncLocal()}><Upload size={15}/> {busy ? 'Working…' : 'Sync local artwork'}</button><button className="button-secondary" onClick={() => void load()} disabled={busy}><RefreshCw size={15}/> Refresh</button></div></section>
      <section className="cloud-sync-card"><div className="eyebrow">YOUR CLOUD LIBRARY</div><h2>{projects.length} saved documents</h2>{projects.length ? <div className="cloud-project-list">{projects.map((project) => <button key={project.id} className={selectedId === project.id ? 'active' : ''} onClick={() => setSelectedId(project.id)}><Cloud size={16}/><span><b>{project.title}</b><small>{new Date(project.updatedAt).toLocaleString()}</small></span></button>)}</div> : <p className="cloud-sync-empty">Your cloud library is waiting for its first artwork.</p>}</section></div>
    {conflict && <section className="cloud-conflict-card"><div className="eyebrow">SYNC CONFLICT</div><h2>A newer cloud copy exists</h2><p>Another device saved this artwork after the version you selected. Keep the cloud version, overwrite it with your local copy, or create a separate copy.</p><div className="cloud-sync-actions"><button className="button-secondary" onClick={() => void useCloudCopy()}>Use cloud version</button><button className="button-primary" onClick={() => void syncLocal(true)}>Overwrite with local</button><button className="button-secondary" onClick={() => void syncLocal(false, true)}>Keep both copies</button></div></section>}
    <p className="cloud-sync-message" role="status">{message}</p>
  </section>;
}
