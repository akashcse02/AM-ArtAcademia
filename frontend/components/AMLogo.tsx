'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

type AMLogoProps = {
  variant?: 'horizontal' | 'stacked' | 'icon';
  animated?: boolean;
  className?: string;
};

export function AMLogo({ variant = 'horizontal', animated = true, className = '' }: AMLogoProps) {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!animated) return;
    const alreadyDrawn = window.sessionStorage.getItem('am-logo-drawn') === 'yes';
    if (!alreadyDrawn) setPlaying(true);
  }, [animated]);

  const finish = () => {
    window.sessionStorage.setItem('am-logo-drawn', 'yes');
    setPlaying(false);
  };

  return (
    <span className="am-brand-wrap">
      <Link href="/" className={`am-brand am-brand-${variant} ${className}`} aria-label="AM ArtAcademia home">
        <span className={`am-mark ${playing ? 'am-mark-drawing' : ''}`}>
          <svg viewBox="0 0 112 76" role="img" aria-label="AM brushstroke monogram" onAnimationEnd={finish}>
            <path className="am-mark-shadow" d="M10 60 C17 43 27 14 35 13 C43 12 39 48 45 50 C52 53 59 16 67 15 C75 14 69 53 77 54 C84 55 91 42 99 30" />
            <path className="am-mark-stroke" d="M10 60 C17 43 27 14 35 13 C43 12 39 48 45 50 C52 53 59 16 67 15 C75 14 69 53 77 54 C84 55 91 42 99 30" />
            <path className="am-pencil-tip" d="M96 30 L105 19 L103 35 Z" />
            <path className="am-drop" d="M17 8 C17 8 12 14 12 18 A5 5 0 0 0 22 18 C22 14 17 8 17 8Z" />
            <circle className="am-dot" cx="83" cy="12" r="2.3" />
          </svg>
          <span className="sr-only">AM ArtAcademia</span>
        </span>
        {variant !== 'icon' && (
          <span className="am-wordmark">
            <strong>AM</strong>
            <span>ArtAcademia</span>
            {variant === 'stacked' && <small>THE PAPER &amp; INK STUDIO</small>}
          </span>
        )}
      </Link>
      {playing && <button type="button" className="logo-skip" onClick={finish} aria-label="Skip logo animation">Skip</button>}
    </span>
  );
}
