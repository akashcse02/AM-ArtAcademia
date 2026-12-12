'use client';

import { useState } from 'react';
import { Download, Palette, Sparkles, WandSparkles } from 'lucide-react';
import { useI18n } from '@/components/Providers';

type Task = 'palette' | 'lesson-help' | 'drawing-feedback' | 'coloring-page';
type Result = { ok: boolean; provider: string; text: string; palette?: string[]; svg?: string; remaining?: number; error?: string };
const taskLabels: Array<{ id: Task; en: string; bn: string; prompt: string }> = [
  { id: 'palette', en: 'Palette maker', bn: 'রঙের প্যালেট', prompt: 'A calm coastal morning with a warm accent' },
  { id: 'lesson-help', en: 'Lesson helper', bn: 'লেসন সহায়ক', prompt: 'Explain how light and shadow make a sphere look three-dimensional' },
  { id: 'drawing-feedback', en: 'Drawing feedback', bn: 'আঁকার পরামর্শ', prompt: 'I made a landscape with a small house on the left and a large tree on the right. How can I improve the composition?' },
  { id: 'coloring-page', en: 'Text to coloring page', bn: 'লেখা থেকে কালারিং পেজ', prompt: 'A friendly Bengal tiger sitting beside a lotus pond' },
];

export default function ArtAssistant() {
  const { locale } = useI18n(); const isBn = locale === 'bn';
  const [task, setTask] = useState<Task>('palette');
  const [prompt, setPrompt] = useState(taskLabels[0].prompt);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async () => {
    setBusy(true); setError(''); setResult(null);
    try {
      const response = await fetch('/api/ai/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ task, prompt, locale }) });
      const data = await response.json() as Result;
      if (!response.ok) throw new Error(data.error || 'The assistant could not complete this request.');
      setResult(data);
    } catch (err) { setError(err instanceof Error ? err.message : 'The assistant is unavailable.'); }
    finally { setBusy(false); }
  };
  const downloadSvg = () => {
    if (!result?.svg) return;
    const blob = new Blob([result.svg], { type: 'image/svg+xml;charset=utf-8' }); const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = 'am-artacademia-ai-coloring-page.svg'; link.click(); URL.revokeObjectURL(url);
  };
  const activeTask = taskLabels.find((item) => item.id === task)!;

  return <section className="page-wrap art-assistant-page">
    <header className="assistant-heading"><div><div className="eyebrow">PHASE 5 · AI ART ASSISTANT</div><h1>{isBn ? 'তোমার আর্ট সহকারী' : 'Your art assistant'}</h1><p>{isBn ? 'রঙ, টেকনিক ও কম্পোজিশন নিয়ে ভাবনা গুছিয়ে নিতে সাহায্য নাও।' : 'Explore palettes, learn techniques and get thoughtful creative feedback.'}</p></div><span><WandSparkles size={28}/></span></header>
    <div className="assistant-workspace"><section className="assistant-input-panel"><div className="eyebrow">CHOOSE A CREATIVE TASK</div><div className="assistant-task-list">{taskLabels.map((item) => <button key={item.id} className={task === item.id ? 'active' : ''} onClick={() => { setTask(item.id); setPrompt(item.prompt); setResult(null); setError(''); }}><span>{item.id === 'palette' ? <Palette size={17}/> : <Sparkles size={17}/>}</span><b>{isBn ? item.bn : item.en}</b></button>)}</div><label className="assistant-prompt-label">{isBn ? 'তোমার ভাবনা লিখো' : 'Describe your idea'}<textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} rows={6} maxLength={1200} placeholder={activeTask.prompt}/></label><div className="assistant-prompt-foot"><small>{prompt.length}/1200</small><button className="button-primary" disabled={busy || prompt.trim().length < 3} onClick={() => void submit()}>{busy ? (isBn ? 'ভাবছে…' : 'Thinking…') : (isBn ? 'তৈরি করো' : 'Create')} <Sparkles size={15}/></button></div><p className="assistant-privacy-note">{isBn ? 'AI ব্যবহার করতে সাইন ইন করতে হবে। দৈনিক ২০টি অনুরোধের সীমা রয়েছে।' : 'Sign in is required. Each account has a limit of 20 AI requests per day.'}</p></section>
      <section className="assistant-result-panel"><div className="assistant-result-top"><div><span className="eyebrow">STUDIO NOTES</span><h2>{isBn ? 'তোমার ফলাফল' : 'Your result'}</h2></div>{result && <span className="assistant-provider-chip">{result.provider === 'openai' ? 'AI' : 'Local fallback'}</span>}</div>
        {busy && <div className="assistant-empty"><span className="assistant-loading-mark"><Sparkles size={24}/></span><b>{isBn ? 'ভাবনাগুলো সাজানো হচ্ছে…' : 'Gathering the ideas…'}</b><p>{isBn ? 'একটু সময় দাও।' : 'Give it a moment.'}</p></div>}
        {!busy && !result && !error && <div className="assistant-empty"><span className="assistant-loading-mark"><WandSparkles size={24}/></span><b>{isBn ? 'এখানে তোমার সৃজনশীল ফলাফল আসবে।' : 'Your creative result will appear here.'}</b><p>{isBn ? 'একটি কাজ বেছে নিয়ে তোমার ভাবনা লিখে শুরু করো।' : 'Choose a task and describe what you have in mind.'}</p></div>}
        {error && <div className="assistant-error" role="alert">{error}</div>}
        {result && <div className="assistant-result-content"><p>{result.text}</p>{result.palette && <div className="assistant-palette">{result.palette.map((color) => <button key={color} style={{ background: color }} title={color} onClick={() => navigator.clipboard?.writeText(color)}><small>{color}</small></button>)}</div>}{result.svg && <div className="assistant-svg-preview"><img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(result.svg)}`} alt="AI generated coloring page"/><button className="button-secondary" onClick={downloadSvg}><Download size={15}/> Download SVG</button></div>}{typeof result.remaining === 'number' && <small className="assistant-remaining">{result.remaining} {isBn ? 'টি AI অনুরোধ বাকি আছে।' : 'AI requests remaining today.'}</small>}</div>}
      </section></div>
  </section>;
}
