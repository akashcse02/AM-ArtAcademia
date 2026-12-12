'use client';
import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { BarChart3, BookOpen, Flag, Image, ShieldCheck, Trophy, Users } from 'lucide-react';

type Tab = 'overview' | 'users' | 'content' | 'moderation' | 'contests';
type AdminData = { stats: { users: number; projects: number; artworks: number; openReports: number; contests: number }; users: { id: string; name: string; email: string; role: string; createdAt: string }[]; artworks: { id: string; title: string; authorName: string; moderationStatus: string; createdAt: string; openReports: number }[] };
type ContentItem = { id: string; title: string; category?: string; enabled: boolean };
const roleOptions = ['user', 'admin', 'moderator', 'instructor'];
export default function AdminDashboard({ canManageRoles }: { canManageRoles: boolean }) {
  const [tab, setTab] = useState<Tab>('overview');
  const [data, setData] = useState<AdminData | null>(null);
  const [templates, setTemplates] = useState<ContentItem[]>([]);
  const [lessons, setLessons] = useState<ContentItem[]>([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState('');
  const [contestTitle, setContestTitle] = useState('');
  const [contestTheme, setContestTheme] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [contentType, setContentType] = useState<'template' | 'lesson'>('template');
  const [contentSearch, setContentSearch] = useState('');

  const load = useCallback(async () => {
    try {
      const [overview, content] = await Promise.all([fetch('/api/admin/overview', { cache: 'no-store' }), fetch('/api/admin/content', { cache: 'no-store' })]);
      const overviewData = await overview.json(); const contentData = await content.json();
      if (!overview.ok) throw new Error(overviewData.error || 'Could not load admin data.');
      setData(overviewData);
      if (content.ok) { setTemplates(contentData.templates || []); setLessons(contentData.lessons || []); }
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Admin data unavailable.'); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const updateRole = async (id: string, role: string) => {
    setBusy(id); try { const response = await fetch(`/api/admin/users/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role }) }); const result = await response.json(); if (!response.ok) throw new Error(result.error); setMessage('User role updated.'); await load(); } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not update role.'); } finally { setBusy(''); }
  };
  const moderate = async (id: string, moderationStatus: string) => {
    setBusy(id); try { const response = await fetch(`/api/admin/artworks/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ moderationStatus }) }); const result = await response.json(); if (!response.ok) throw new Error(result.error); setMessage('Artwork moderation updated.'); await load(); } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not moderate artwork.'); } finally { setBusy(''); }
  };
  const updateContent = async (type: 'template' | 'lesson', item: ContentItem) => {
    setBusy(`${type}:${item.id}`); try { const response = await fetch('/api/admin/content', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contentType: type, contentId: item.id, enabled: !item.enabled }) }); const result = await response.json(); if (!response.ok) throw new Error(result.error); const updater = (old: ContentItem[]) => old.map((entry) => entry.id === item.id ? { ...entry, enabled: !entry.enabled } : entry); if (type === 'template') setTemplates(updater); else setLessons(updater); setMessage(`${item.title} ${!item.enabled ? 'enabled' : 'hidden'}.`); } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not update content.'); } finally { setBusy(''); }
  };
  const createContest = async (event: FormEvent) => {
    event.preventDefault(); setBusy('contest'); try { const response = await fetch('/api/contests', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: contestTitle, theme: contestTheme, startsAt: new Date(startsAt).toISOString(), endsAt: new Date(endsAt).toISOString() }) }); const result = await response.json(); if (!response.ok) throw new Error(result.error); setContestTitle(''); setContestTheme(''); setStartsAt(''); setEndsAt(''); setMessage('Weekly art contest created.'); await load(); } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not create contest.'); } finally { setBusy(''); }
  };

  const filteredContent = (contentType === 'template' ? templates : lessons).filter((item) => `${item.title} ${item.id} ${item.category || ''}`.toLowerCase().includes(contentSearch.toLowerCase()));
  const tabs: { id: Tab; label: string; icon: typeof BarChart3 }[] = [{ id: 'overview', label: 'Overview', icon: BarChart3 }, { id: 'users', label: 'Users', icon: Users }, { id: 'content', label: 'Content', icon: BookOpen }, { id: 'moderation', label: 'Moderation', icon: Flag }, { id: 'contests', label: 'Contests', icon: Trophy }];
  return <div className="page-wrap admin-v4"><header className="admin-v4-header"><div><div className="eyebrow">AM ARTACADEMIA · STUDIO MANAGEMENT</div><h1>Admin workspace</h1><p>Keep the community thoughtful, safe and full of new work.</p></div><div className="admin-header-actions"><Link href="/admin/cms" className="button-secondary">Full CMS <BookOpen size={15}/></Link><span className="admin-secure-mark"><ShieldCheck size={18}/> Protected workspace</span></div></header>
    <nav className="admin-v4-tabs">{tabs.map((item) => <button key={item.id} className={tab === item.id ? 'active' : ''} onClick={() => setTab(item.id)}><item.icon size={16}/>{item.label}</button>)}</nav>
    {message && <div className="gallery-message" role="status">{message}<button onClick={() => setMessage('')} aria-label="Dismiss">×</button></div>}
    {!data ? <div className="gallery-loading">Loading the studio ledger…</div> : <>
      {tab === 'overview' && <><div className="admin-v4-stat-grid">{[{ label: 'Registered artists', value: data.stats.users, icon: Users }, { label: 'Saved projects', value: data.stats.projects, icon: Image }, { label: 'Public artworks', value: data.stats.artworks, icon: BarChart3 }, { label: 'Open reports', value: data.stats.openReports, icon: Flag }, { label: 'Art contests', value: data.stats.contests, icon: Trophy }].map((item) => <article key={item.label}><span><item.icon size={18}/></span><b>{item.value}</b><small>{item.label}</small></article>)}</div><div className="admin-v4-columns"><section className="admin-v4-panel"><h2>Recent artists</h2>{data.users.slice(0, 6).map((user) => <div className="admin-v4-row" key={user.id}><span className="gallery-avatar">{user.name.slice(0, 1)}</span><div><b>{user.name}</b><small>{user.email}</small></div><span className="admin-role-chip">{user.role}</span></div>)}</section><section className="admin-v4-panel"><h2>Recent artwork</h2>{data.artworks.slice(0, 6).map((artwork) => <div className="admin-v4-row" key={artwork.id}><span className="admin-artwork-dot"><Image size={15}/></span><div><b>{artwork.title}</b><small>{artwork.authorName} · {artwork.openReports} reports</small></div><span className={`admin-status-chip ${artwork.moderationStatus}`}>{artwork.moderationStatus}</span></div>)}</section></div></>}
      {tab === 'users' && <section className="admin-v4-panel"><div className="admin-panel-heading"><div><h2>User management</h2><p>Review accounts and assign platform roles.</p></div><span>{data.users.length} recent users</span></div><div className="admin-table-wrap"><table className="admin-v4-table"><thead><tr><th>Artist</th><th>Email</th><th>Joined</th><th>Role</th></tr></thead><tbody>{data.users.map((user) => <tr key={user.id}><td>{user.name}</td><td>{user.email}</td><td>{new Date(user.createdAt).toLocaleDateString()}</td><td><select value={user.role} disabled={!canManageRoles || busy === user.id} onChange={(event) => void updateRole(user.id, event.target.value)}>{roleOptions.map((role) => <option key={role}>{role}</option>)}</select></td></tr>)}</tbody></table></div><small>Only the latest 12 accounts are shown in this basic management view.</small></section>}
      {tab === 'content' && <section className="admin-v4-panel"><div className="admin-panel-heading"><div><h2>Content library</h2><p>Temporarily hide or restore coloring pages and lessons.</p></div><span>{templates.length} templates · {lessons.length} lessons</span></div><div className="admin-content-controls"><div className="gallery-search"><input value={contentSearch} onChange={(event) => setContentSearch(event.target.value)} placeholder="Search content…"/></div><div className="gallery-sort"><button className={contentType === 'template' ? 'active' : ''} onClick={() => setContentType('template')}>Coloring templates</button><button className={contentType === 'lesson' ? 'active' : ''} onClick={() => setContentType('lesson')}>Lessons</button></div></div><div className="admin-content-list">{filteredContent.map((item) => <div className="admin-v4-row" key={item.id}><span className="admin-artwork-dot">{contentType === 'template' ? <Image size={15}/> : <BookOpen size={15}/>}</span><div><b>{item.title}</b><small>{item.id}{item.category ? ` · ${item.category}` : ''}</small></div><span className={`admin-status-chip ${item.enabled ? 'active' : 'hidden'}`}>{item.enabled ? 'Visible' : 'Hidden'}</span><button className="button-ghost small-button" disabled={busy === `${contentType}:${item.id}`} onClick={() => void updateContent(contentType, item)}>{item.enabled ? 'Hide' : 'Restore'}</button></div>)}{filteredContent.length === 0 && <p className="gallery-comment-empty">No matching content.</p>}</div></section>}
      {tab === 'moderation' && <section className="admin-v4-panel"><div className="admin-panel-heading"><div><h2>Artwork moderation</h2><p>Hide content that needs review or restore a post.</p></div><span>{data.stats.openReports} open reports</span></div><div className="admin-content-list">{data.artworks.map((artwork) => <div className="admin-v4-row" key={artwork.id}><span className="admin-artwork-dot"><Flag size={15}/></span><div><b>{artwork.title}</b><small>{artwork.authorName} · {artwork.openReports} open reports · {new Date(artwork.createdAt).toLocaleDateString()}</small></div><span className={`admin-status-chip ${artwork.moderationStatus}`}>{artwork.moderationStatus}</span><select value={artwork.moderationStatus} disabled={busy === artwork.id} onChange={(event) => void moderate(artwork.id, event.target.value)}><option value="active">Active</option><option value="hidden">Hidden</option><option value="removed">Removed</option></select></div>)}{data.artworks.length === 0 && <p className="gallery-comment-empty">No public artwork yet.</p>}</div></section>}
      {tab === 'contests' && <section className="admin-v4-panel"><div className="admin-panel-heading"><div><h2>Weekly art contest</h2><p>Set a theme and voting window for the community.</p></div><Trophy size={23}/></div><form className="admin-contest-form" onSubmit={createContest}><label>Contest title<input value={contestTitle} onChange={(event) => setContestTitle(event.target.value)} required minLength={3} maxLength={100} placeholder="The colours of home"/></label><label>Creative theme<input value={contestTheme} onChange={(event) => setContestTheme(event.target.value)} required minLength={3} maxLength={240} placeholder="Create an artwork inspired by your hometown."/></label><div><label>Starts at<input type="datetime-local" value={startsAt} onChange={(event) => setStartsAt(event.target.value)} required/></label><label>Ends at<input type="datetime-local" value={endsAt} onChange={(event) => setEndsAt(event.target.value)} required/></label></div><button className="button-primary" disabled={busy === 'contest'}>{busy === 'contest' ? 'Creating…' : 'Create contest'}</button></form></section>}
    </>}
  </div>;
}
