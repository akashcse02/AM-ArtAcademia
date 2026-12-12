export function playUiTone(enabled: boolean, kind: 'tap' | 'match' | 'win' | 'wrong' = 'tap') {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioContextClass = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const notes = kind === 'win' ? [660, 880, 1100] : kind === 'match' ? [520, 720] : kind === 'wrong' ? [190] : [420];
    oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(notes[0], context.currentTime);
    if (notes.length > 1) oscillator.frequency.setValueAtTime(notes[1], context.currentTime + .08);
    if (notes.length > 2) oscillator.frequency.setValueAtTime(notes[2], context.currentTime + .16);
    gain.gain.setValueAtTime(.0001, context.currentTime); gain.gain.exponentialRampToValueAtTime(.055, context.currentTime + .015); gain.gain.exponentialRampToValueAtTime(.0001, context.currentTime + .24);
    oscillator.connect(gain); gain.connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + .25);
    oscillator.onended = () => { void context.close(); };
  } catch { /* sound is an optional enhancement */ }
}
