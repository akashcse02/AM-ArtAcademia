'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowUpRight, Heart, MessageCircle, Search, Share2, Sparkles, Trophy, Upload, Users } from 'lucide-react';
import { useAuth, useI18n } from '@/components/Providers';

type Artwork = { id: string; authorId: string; authorName: string; title: string; description: string; imageUrl: string; imageData: string; tags: string[]; likesCount: number; commentsCount: number; likedByMe: boolean; shareSlug: string; createdAt: string };
type ContestEntry = { id: string; title: string; authorName: string; imageUrl: string; imageData: string; shareSlug: string; votes: number; votedByMe: boolean };
type Contest = { id: string; title: string; theme: string; startsAt: string; endsAt: string; status: string; hasVoted: boolean; entries: ContestEntry[] };
type SavedProject = { _id: string; title: string; imageUrl?: string; data?: { canvas?: string } };
type MineArtwork = { id: string; title: string; imageUrl: string; imageData: string; tags: string[]; shareSlug: string; createdAt: string };

export default function GalleryClient() {
  const { user } = useAuth();
  const { locale } = useI18n();
  const isBn = locale === 'bn';
  const [items, setItems] = useState<Artwork[]>([]);
  const [contests, setContests] = useState<Contest[]>([]);
  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [mine, setMine] = useState<MineArtwork[]>([]);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'recent' | 'popular'>('recent');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [publishOpen, setPublishOpen] = useState(false);
  const [projectId, setProjectId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [busy, setBusy] = useState(false);
  const [entryArtwork, setEntryArtwork] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [galleryResponse, contestResponse] = await Promise.all([
        fetch(`/api/gallery?q=${encodeURIComponent(query)}&sort=${sort}`, { cache: 'no-store' }),
        fetch('/api/contests', { cache: 'no-store' }),
      ]);
      const galleryData = await galleryResponse.json();
      const contestData = await contestResponse.json();
      if (!galleryResponse.ok) throw new Error(galleryData.error || 'Gallery could not load.');
      setItems(galleryData.items || []);
      setContests(contestResponse.ok ? contestData.contests || [] : []);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Gallery could not load.'); }
    finally { setLoading(false); }
  }, [query, sort]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!user) { setProjects([]); setMine([]); return; }
    fetch('/api/gallery/mine', { cache: 'no-store' }).then((response) => response.ok ? response.json() : { items: [] }).then((data) => setMine(data.items || [])).catch(() => setMine([]));
    fetch('/api/projects', { cache: 'no-store' }).then((response) => response.ok ? response.json() : { projects: [] }).then((data) => setProjects(data.projects || [])).catch(() => setProjects([]));
  }, [user]);

  const publish = async (event: FormEvent) => {
    event.preventDefault();
    if (!projectId) { setMessage(isBn ? 'প্রথমে একটি সংরক্ষিত ছবি বেছে নাও।' : 'Choose a saved artwork first.'); return; }
    setBusy(true); setMessage('');
    try {
      const response = await fetch('/api/gallery/publish', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ projectId, title, description, tags: tags.split(',') }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not publish artwork.');
      setPublishOpen(false); setTitle(''); setDescription(''); setTags(''); setProjectId('');
      setMessage(isBn ? 'তোমার কাজ গ্যালারিতে প্রকাশিত হয়েছে।' : 'Your artwork is now in the public gallery.');
      await load();
      const mineResponse = await fetch('/api/gallery/mine', { cache: 'no-store' });
      const mineData = mineResponse.ok ? await mineResponse.json() : { items: [] };
      setMine(mineData.items || []);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not publish artwork.'); }
    finally { setBusy(false); }
  };

  const toggleLike = async (item: Artwork) => {
    try {
      const response = await fetch(`/api/gallery/${item.id}/like`, { method: 'POST' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Sign in to like artwork.');
      setItems((old) => old.map((entry) => entry.id === item.id ? { ...entry, likedByMe: data.liked, likesCount: data.likesCount } : entry));
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not update like.'); }
  };

  const share = async (item: Artwork) => {
    const url = `${window.location.origin}/gallery/${item.shareSlug}`;
    try {
      if (navigator.share) await navigator.share({ title: item.title, text: item.description, url });
      else { await navigator.clipboard.writeText(url); setMessage(isBn ? 'শেয়ার লিংক কপি হয়েছে।' : 'Share link copied.'); }
    } catch { /* user cancelled the native share sheet */ }
  };

  const toggleFollow = async (authorId: string) => {
    try {
      const response = await fetch(`/api/users/${authorId}/follow`, { method: 'POST' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Sign in to follow artists.');
      setMessage(data.following ? (isBn ? 'শিল্পীকে ফলো করা হয়েছে।' : 'Artist followed.') : (isBn ? 'ফলো সরানো হয়েছে।' : 'Artist unfollowed.'));
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not follow artist.'); }
  };

  const joinContest = async (contestId: string) => {
    const selectedArtwork = entryArtwork[contestId];
    if (!selectedArtwork) { setMessage(isBn ? 'প্রতিযোগিতায় জমা দেওয়ার জন্য নিজের প্রকাশিত কাজ বেছে নাও।' : 'Choose one of your public artworks to enter.'); return; }
    try {
      const response = await fetch(`/api/contests/${contestId}/entries`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ artworkId: selectedArtwork }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not enter contest.');
      setMessage(isBn ? 'তোমার কাজ প্রতিযোগিতায় জমা হয়েছে।' : 'Your artwork has entered the contest.');
      await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not enter contest.'); }
  };

  const vote = async (contestId: string, artworkId: string) => {
    try {
      const response = await fetch(`/api/contests/${contestId}/vote`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ artworkId }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not vote.');
      setMessage(isBn ? 'তোমার ভোট গ্রহণ করা হয়েছে।' : 'Your vote has been recorded.');
      await load();
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not vote.'); }
  };

  return <div className="page-wrap gallery-page">
    <header className="gallery-hero"><div><div className="eyebrow">AM ARTACADEMIA · COMMUNITY WALL</div><h1>{isBn ? 'শিল্পীদের খোলা গ্যালারি' : 'The open art gallery'}</h1><p>{isBn ? 'নিজের কাজ প্রকাশ করো, অন্যদের সৃষ্টি দেখো, প্রশংসা ও মতামত ভাগ করে নাও।' : 'Share what you make, discover other artists and leave thoughtful notes.'}</p><div className="gallery-hero-meta"><span><Users size={15}/>{items.length} {isBn ? 'টি প্রকাশিত কাজ' : 'public artworks'}</span><span><Sparkles size={15}/>{isBn ? 'কমিউনিটি তৈরি করছে' : 'Made by the community'}</span></div></div><div className="gallery-hero-stamp"><span>AM</span><b>MAKE<br/>SOMETHING<br/>THAT MATTERS.</b></div></header>
    <div className="gallery-toolbar"><label className="gallery-search"><Search size={17}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={isBn ? 'কাজ, শিল্পী বা ট্যাগ খুঁজুন…' : 'Search art, artists or tags…'}/></label><div className="gallery-sort"><button className={sort === 'recent' ? 'active' : ''} onClick={() => setSort('recent')}>{isBn ? 'সাম্প্রতিক' : 'Recent'}</button><button className={sort === 'popular' ? 'active' : ''} onClick={() => setSort('popular')}>{isBn ? 'জনপ্রিয়' : 'Popular'}</button></div><button className="button-primary gallery-publish-button" onClick={() => setPublishOpen(true)} disabled={!user}><Upload size={16}/>{isBn ? 'কাজ প্রকাশ করো' : 'Publish artwork'}</button></div>
    {message && <div className="gallery-message" role="status">{message}<button onClick={() => setMessage('')} aria-label="Dismiss">×</button></div>}
    {publishOpen && <div className="gallery-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPublishOpen(false); }}><form className="gallery-publish-modal" onSubmit={publish}><div className="gallery-modal-heading"><div><div className="eyebrow">SHARE YOUR CANVAS</div><h2>{isBn ? 'তোমার কাজ প্রকাশ করো' : 'Publish your artwork'}</h2></div><button type="button" onClick={() => setPublishOpen(false)} aria-label="Close">×</button></div><label>{isBn ? 'সংরক্ষিত Drawing Studio কাজ' : 'Saved Drawing Studio artwork'}<select value={projectId} onChange={(event) => { setProjectId(event.target.value); const chosen = projects.find((item) => item._id === event.target.value); if (chosen && !title) setTitle(chosen.title || 'My artwork'); }} required><option value="">{isBn ? 'একটি কাজ বেছে নাও' : 'Choose a saved artwork'}</option>{projects.map((project) => <option key={project._id} value={project._id}>{project.title || 'Untitled artwork'}</option>)}</select></label><label>{isBn ? 'শিরোনাম' : 'Title'}<input value={title} onChange={(event) => setTitle(event.target.value)} minLength={2} maxLength={100} required placeholder="A quiet afternoon"/></label><label>{isBn ? 'বর্ণনা' : 'Description'}<textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={600} rows={3} placeholder={isBn ? 'তোমার কাজ সম্পর্কে কিছু বলো…' : 'A few words about your artwork…'}/></label><label>{isBn ? 'ট্যাগ (কমা দিয়ে আলাদা করো)' : 'Tags (comma separated)'}<input value={tags} onChange={(event) => setTags(event.target.value)} placeholder="watercolour, nature, study"/></label><p className="gallery-modal-note">{isBn ? 'শুধু নিজের তৈরি কাজ প্রকাশ করো। প্রকাশিত কাজ সবার জন্য দৃশ্যমান হবে।' : 'Only publish work you created or have permission to share. Published art is public.'}</p><button className="button-primary" disabled={busy || !projects.length}>{busy ? (isBn ? 'প্রকাশ হচ্ছে…' : 'Publishing…') : (isBn ? 'গ্যালারিতে প্রকাশ করো' : 'Publish to gallery')}</button>{!projects.length && <small>{isBn ? 'প্রথমে Drawing Studio থেকে Account-এ কাজ সংরক্ষণ করো।' : 'Save an artwork to your account from Drawing Studio first.'}</small>}</form></div>}
    {contests.length > 0 && <section className="gallery-contests"><div className="gallery-section-heading"><div><div className="eyebrow">WEEKLY ART PROMPT</div><h2>{isBn ? 'সাপ্তাহিক আর্ট প্রতিযোগিতা' : 'Weekly art contest'}</h2></div><Trophy size={24}/></div><div className="contest-grid">{contests.map((contest) => <article className="contest-card" key={contest.id}><div className="contest-card-heading"><span className="contest-status">{contest.status === 'open' ? (isBn ? 'চলছে' : 'OPEN') : (isBn ? 'শিগগিরই' : 'UPCOMING')}</span><b>{contest.title}</b><p>{contest.theme}</p><small>{isBn ? 'শেষ:' : 'Ends'} {new Date(contest.endsAt).toLocaleDateString()}</small></div>{contest.entries.length > 0 ? <div className="contest-entry-grid">{contest.entries.map((entry) => <div className="contest-entry" key={entry.id}><Link href={`/gallery/${entry.shareSlug}`}><img src={entry.imageUrl || entry.imageData} alt={entry.title}/></Link><b>{entry.title}</b><small>{entry.authorName} · {entry.votes} votes</small><button disabled={contest.hasVoted || contest.status !== 'open'} onClick={() => void vote(contest.id, entry.id)}>{contest.hasVoted ? (isBn ? 'ভোট দিয়েছ' : 'Voted') : (isBn ? 'ভোট দাও' : 'Vote')}</button></div>)}</div> : <p className="contest-empty">{isBn ? 'এখনো কোনো কাজ জমা পড়েনি।' : 'No entries yet. Be the first to submit.'}</p>}{contest.status === 'open' && mine.length > 0 && <div className="contest-join-row"><select value={entryArtwork[contest.id] || ''} onChange={(event) => setEntryArtwork((old) => ({ ...old, [contest.id]: event.target.value }))}><option value="">{isBn ? 'নিজের প্রকাশিত কাজ বেছে নাও' : 'Choose your public artwork'}</option>{mine.map((item) => <option value={item.id} key={item.id}>{item.title}</option>)}</select><button onClick={() => void joinContest(contest.id)}>{isBn ? 'জমা দাও' : 'Enter'}</button></div>}</article>)}</div></section>}
    <div className="gallery-section-heading gallery-wall-heading"><div><div className="eyebrow">A WALL FULL OF IDEAS</div><h2>{isBn ? 'কমিউনিটির সৃষ্টি' : 'Community creations'}</h2></div><span>{items.length} {isBn ? 'কাজ' : 'artworks'}</span></div>
    {loading ? <div className="gallery-loading">{isBn ? 'গ্যালারির দেয়ালে ছবি সাজানো হচ্ছে…' : 'Hanging fresh artwork on the wall…'}</div> : items.length ? <div className="gallery-art-grid">{items.map((item, index) => <article className={`gallery-art-card gallery-art-${index % 4}`} key={item.id}><Link className="gallery-art-image" href={`/gallery/${item.shareSlug}`}><img src={item.imageUrl || item.imageData} alt={item.title} loading="lazy"/><span>VIEW ART <ArrowUpRight size={14}/></span></Link><div className="gallery-art-copy"><div className="gallery-art-author"><span className="gallery-avatar">{item.authorName.slice(0, 1).toUpperCase()}</span><span><b>{item.authorName}</b><small>{new Date(item.createdAt).toLocaleDateString()}</small></span>{user && user.id !== item.authorId && <button onClick={() => void toggleFollow(item.authorId)} title="Follow artist"><Users size={14}/></button>}</div><Link href={`/gallery/${item.shareSlug}`} className="gallery-art-title">{item.title}</Link>{item.description && <p>{item.description}</p>}<div className="gallery-art-tags">{item.tags.map((tag) => <span key={tag}>#{tag}</span>)}</div><div className="gallery-art-actions"><button className={item.likedByMe ? 'liked' : ''} onClick={() => void toggleLike(item)}><Heart size={16} fill={item.likedByMe ? 'currentColor' : 'none'}/>{item.likesCount}</button><Link href={`/gallery/${item.shareSlug}#comments`}><MessageCircle size={16}/>{item.commentsCount}</Link><button onClick={() => void share(item)}><Share2 size={16}/>{isBn ? 'শেয়ার' : 'Share'}</button></div></div></article>)}</div> : <div className="gallery-empty"><Sparkles size={30}/><h3>{isBn ? 'গ্যালারির দেয়াল এখনো খালি' : 'A fresh wall, waiting for art'}</h3><p>{isBn ? 'প্রথমে Drawing Studio-তে ছবি তৈরি করে Account-এ সংরক্ষণ করো, তারপর এখানে প্রকাশ করো।' : 'Create something in Drawing Studio, save it to your account, then publish it here.'}</p><Link className="button-primary" href="/studio">{isBn ? 'Drawing Studio খোলো' : 'Open Drawing Studio'}</Link></div>}
    {!user && <p className="gallery-signin-note">{isBn ? 'লাইক, কমেন্ট, ফলো বা নিজের কাজ প্রকাশ করতে সাইন ইন করো।' : 'Sign in to like, comment, follow artists or publish your own work.'} <Link href="/account">{isBn ? 'সাইন ইন' : 'Sign in'} ↗</Link></p>}
  </div>;
}
