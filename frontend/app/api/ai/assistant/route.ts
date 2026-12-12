import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import AiUsage from '@/models/AiUsage';

const RequestSchema = z.object({
  task: z.enum(['palette', 'lesson-help', 'drawing-feedback', 'coloring-page']),
  prompt: z.string().trim().min(3).max(1200),
  locale: z.enum(['bn', 'en']).default('bn'),
});
const escapeXml = (value: string) => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
function fallbackPalette(prompt: string) {
  const p = prompt.toLowerCase();
  if (/ocean|sea|সমুদ্র|নীল/.test(p)) return ['#315e78','#4e86b5','#9bc5c8','#d5a441','#f6f0e4'];
  if (/forest|nature|green|বন|প্রকৃতি|সবুজ/.test(p)) return ['#344d3b','#55725a','#9baf7b','#d5a441','#e8ddc6'];
  if (/sunset|warm|সন্ধ্যা|সূর্যাস্ত/.test(p)) return ['#8f3f46','#c85b3d','#e28a52','#d5a441','#44334b'];
  if (/night|space|রাত|মহাকাশ/.test(p)) return ['#14121a','#344d74','#6e7095','#c85b3d','#e6d8c1'];
  return ['#c85b3d','#d5a441','#55725a','#4f6c8b','#a66b82'];
}
function localColoringSvg(prompt: string) {
  const title = escapeXml(prompt.slice(0, 80));
  const regions = Array.from({ length: 12 }, (_, i) => {
    const angle = i * Math.PI / 6; const cx = 300 + Math.cos(angle) * 105; const cy = 235 + Math.sin(angle) * 90;
    const rx = 28 + (i % 3) * 5; const ry = 34 + (i % 4) * 4;
    return `<path data-region="r${i+1}" d="M ${cx} ${cy-ry} C ${cx+rx} ${cy-ry/2} ${cx+rx} ${cy+ry/2} ${cx} ${cy+ry} C ${cx-rx} ${cy+ry/2} ${cx-rx} ${cy-ry/2} ${cx} ${cy-ry} Z" fill="#fffdf8" stroke="#292720" stroke-width="5"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 480" role="img" aria-label="${title} coloring page"><rect x="28" y="28" width="544" height="424" rx="24" fill="#fffdf8" stroke="#292720" stroke-width="3"/>${regions}<circle cx="300" cy="235" r="35" fill="#fffdf8" stroke="#292720" stroke-width="5"/><path d="M 90 390 Q 300 425 510 390" fill="none" stroke="#292720" stroke-width="4"/></svg>`;
}
function extractHexes(text: string) { return [...new Set(text.match(/#[0-9a-fA-F]{6}\b/g) ?? [])].slice(0, 8); }
function sanitizeSvg(source: string) {
  const allowedTags = new Set(['svg','g','path','circle','ellipse','rect','line','polyline','polygon']);
  const allowedAttrs = new Set(['xmlns','viewBox','width','height','role','aria-label','d','cx','cy','r','rx','ry','x','y','x1','y1','x2','y2','points','fill','stroke','stroke-width','stroke-linecap','stroke-linejoin','data-region','data-number']);
  return source.replace(/<!--[\s\S]*?-->/g, '').replace(/<\/?([a-zA-Z][\w:-]*)([^>]*)>/g, (tagText, tagName: string, rawAttrs: string) => {
    const tag = tagName.toLowerCase();
    if (!allowedTags.has(tag)) return '';
    if (tagText.startsWith('</')) return `</${tag}>`;
    const attrs: string[] = [];
    rawAttrs.replace(/([a-zA-Z_:][\w:.-]*)\s*=\s*(["'])(.*?)\2/g, (_match: string, key: string, _quote: string, rawValue: string) => {
      if (!allowedAttrs.has(key)) return '';
      const value = rawValue.trim();
      if (key === 'xmlns' && value === 'http://www.w3.org/2000/svg') { attrs.push(`${key}=\"${value}\"`); return ''; }
      if (/javascript:|url\s*\(|data:|https?:|<|>/i.test(value)) return '';
      if (['fill','stroke'].includes(key) && !/^(none|currentColor|transparent|#[0-9a-f]{3,8}|[a-z]+)$/i.test(value)) return '';
      attrs.push(`${key}="${value.replaceAll('&','&amp;').replaceAll('"','&quot;')}"`);
      return '';
    });
    return `<${tag}${attrs.length ? ` ${attrs.join(' ')}` : ''}${/\/\s*>$/.test(tagText) ? '/>' : '>'}`;
  });
}


export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Sign in to use the AI art assistant.' }, { status: 401 });
  const parsed = RequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Please enter a valid prompt (3–1200 characters).' }, { status: 400 });
  try {
    await connectDB();
    const day = new Date().toISOString().slice(0, 10);
    let usage: any = null;
    try { usage = await AiUsage.findOneAndUpdate({ userId: session.id, day, requests: { $lt: 20 } }, { $inc: { requests: 1 } }, { new: true, upsert: true, setDefaultsOnInsert: true }); }
    catch { return NextResponse.json({ error: 'Daily AI limit reached. Try again tomorrow.' }, { status: 429 }); }
    if (!usage) return NextResponse.json({ error: 'Daily AI limit reached. Try again tomorrow.' }, { status: 429 });
    const { task, prompt, locale } = parsed.data;
    const fallback = task === 'palette' ? fallbackPalette(prompt) : null;
    const key = process.env.OPENAI_API_KEY;
    if (!key) {
      const text = task === 'palette'
        ? `A balanced studio palette for “${prompt}”: ${fallback!.join(', ')}. Start with the dominant pigment, use the second as a supporting colour, and reserve the final swatch for small accents.`
        : task === 'coloring-page'
          ? 'A simple printable line-art page has been generated locally because the AI service is not configured. Add OPENAI_API_KEY to enable prompt-driven AI variations.'
          : `Studio guidance for “${prompt}”: begin with one clear focal point, work from large shapes to small details, and compare values before adding texture. Try a limited palette and check the composition at thumbnail size. (Local fallback — connect OPENAI_API_KEY for AI-generated feedback.)`;
      return NextResponse.json({ ok: true, provider: 'local-fallback', text, palette: fallback, svg: task === 'coloring-page' ? localColoringSvg(prompt) : undefined, remaining: Math.max(0, 20 - usage.requests) });
    }
    const taskInstruction: Record<typeof task, string> = {
      palette: 'Return practical colour theory advice and 5 to 7 HEX colours. Include HEX values clearly.',
      'lesson-help': 'Explain the art concept simply with a short example and one practice exercise.',
      'drawing-feedback': 'Give constructive, specific art feedback focused on composition, value, proportion and technique. Be kind and actionable.',
      'coloring-page': 'Create a simple clean SVG coloring page. Output only SVG markup with closed fillable paths and no scripts, external URLs, CSS, text or event handlers.',
    };
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL || 'gpt-4o-mini', temperature: 0.65, messages: [
        { role: 'system', content: `You are the AM ArtAcademia art tutor. Reply in ${locale === 'bn' ? 'Bangla' : 'English'}. ${taskInstruction[task]} Keep advice age-appropriate and safe.` },
        { role: 'user', content: prompt },
      ] }),
    });
    if (!response.ok) throw new Error('AI provider is unavailable.');
    const payload = await response.json();
    const output = String(payload.choices?.[0]?.message?.content ?? '').trim();
    if (!output) throw new Error('AI provider returned an empty response.');
    if (task === 'coloring-page') {
      const svgMatch = output.match(/<svg[\s\S]*?<\/svg>/i);
      if (!svgMatch) return NextResponse.json({ ok: true, provider: 'local-fallback', text: 'The AI response was not a safe SVG. A printable fallback page is ready.', svg: localColoringSvg(prompt), remaining: Math.max(0,20-usage.requests) });
      const safe = sanitizeSvg(svgMatch[0]);
      if (!/^<svg\b/i.test(safe) || !safe.includes('</svg>') || !safe.includes('viewBox=')) return NextResponse.json({ ok: true, provider: 'local-fallback', text: 'The AI drawing was filtered for safety. A printable fallback page is ready.', svg: localColoringSvg(prompt), remaining: Math.max(0,20-usage.requests) });
      return NextResponse.json({ ok: true, provider: 'openai', text: 'Your prompt-driven line-art page is ready.', svg: safe, remaining: Math.max(0,20-usage.requests) });
    }
    return NextResponse.json({ ok: true, provider: 'openai', text: output, palette: task === 'palette' ? extractHexes(output) : undefined, remaining: Math.max(0, 20 - usage.requests) });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'The art assistant is unavailable.' }, { status: 503 });
  }
}
