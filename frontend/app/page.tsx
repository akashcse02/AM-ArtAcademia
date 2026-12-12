import Link from 'next/link';
import ThreeShowcaseClient from '@/components/ThreeShowcaseClient';
import { StudioIcon } from '@/components/StudioIcon';
import { StudioEmblem } from '@/components/StudioEmblem';
import { HomePageCopy } from '@/components/HomePageCopy';

export default function HomePage() {
  return (
    <div className="home-page">
      <section className="home-hero paper-grain">
        <div className="hero-copy">
          <div className="eyebrow hero-eyebrow"><span className="eyebrow-mark" /> <HomePageCopy field="eyebrow" /></div>
          <h1><HomePageCopy field="heroTitle" /></h1>
          <p className="hero-lead"><HomePageCopy field="heroLead" /></p>
          <div className="hero-actions">
            <Link href="/studio" className="button-primary"><HomePageCopy field="heroPrimary" /><StudioIcon name="arrow-up-right" size={18} /></Link>
            <Link href="/account" className="button-secondary"><HomePageCopy field="heroSecondary" /><StudioIcon name="arrow-right" size={17} /></Link>
          </div>
          <div className="hero-note"><span className="note-rule" /><HomePageCopy field="heroNote" /></div>
        </div>
        <div className="hero-art-wrap">
          <div className="hero-paper-card">
            <div className="paper-card-top"><span>STUDY NO. 01</span><span>AM / STUDIO</span></div>
            <div className="paper-sketch" aria-hidden="true">
              <svg viewBox="0 0 390 250" role="img" aria-label="A hand-drawn flower sketch">
                <path d="M196 219 C193 176 205 144 191 109 C180 80 153 62 131 59" />
                <path d="M196 173 C222 155 243 148 267 154 C252 177 229 191 196 188" />
                <path d="M191 142 C165 124 147 124 123 135 C138 156 162 163 195 159" />
                <path d="M190 109 C166 91 165 69 180 47 C203 60 212 81 198 110" />
                <path d="M190 108 C212 83 235 83 251 98 C238 121 216 127 193 116" />
                <path d="M190 110 C161 104 146 83 151 61 C178 61 194 77 198 106" />
                <path d="M190 110 C190 83 207 67 228 68 C230 92 218 108 196 117" />
                <circle cx="192" cy="111" r="12" />
                <path d="M190 218 C179 224 169 229 159 231 M195 218 C207 226 217 229 229 230" />
              </svg>
            </div>
            <div className="paper-card-bottom"><span>FIELD NOTES</span><span>01 — 05</span></div>
            <div className="paint-swatch swatch-vermilion" />
            <div className="paint-swatch swatch-saffron" />
            <div className="paint-swatch swatch-moss" />
            <div className="paint-swatch swatch-indigo" />
          </div>
          <div className="floating-note note-top">A place to make a mess.</div>
          <div className="floating-note note-bottom">Ideas welcome here ↗</div>
          <ThreeShowcaseClient />
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
        </div>
      </section>

      <section className="studio-spaces">
        <div className="section-heading studio-section-heading">
          <div>
            <div className="eyebrow"><span className="eyebrow-mark" /><HomePageCopy field="spacesEyebrow" /></div>
            <h2><HomePageCopy field="spacesTitle" /></h2>
          </div>
          <span className="section-aside"><HomePageCopy field="spacesNote" /> <span aria-hidden="true">↗</span></span>
        </div>
        <div className="studio-grid">
          <Link href="/studio" className="studio-card card-drawing">
            <span className="studio-card-number">01</span><span className="studio-card-icon"><StudioEmblem name="drawing-studio" size={34} /></span>
            <span className="studio-card-copy"><strong><HomePageCopy field="drawingTitle" /></strong><small><HomePageCopy field="drawingDesc" /></small></span>
            <span className="studio-card-arrow"><StudioIcon name="arrow-up-right" size={20} /></span>
          </Link>
          <Link href="/coloring" className="studio-card card-coloring">
            <span className="studio-card-number">02</span><span className="studio-card-icon"><StudioEmblem name="coloring-book" size={34} /></span>
            <span className="studio-card-copy"><strong><HomePageCopy field="coloringTitle" /></strong><small><HomePageCopy field="coloringDesc" /></small></span>
            <span className="studio-card-arrow"><StudioIcon name="arrow-up-right" size={20} /></span>
          </Link>
          <Link href="/games" className="studio-card card-games">
            <span className="studio-card-number">03</span><span className="studio-card-icon"><StudioEmblem name="gaming-zone" size={34} /></span>
            <span className="studio-card-copy"><strong><HomePageCopy field="gamesTitle" /></strong><small><HomePageCopy field="gamesDesc" /></small></span>
            <span className="studio-card-arrow"><StudioIcon name="arrow-up-right" size={20} /></span>
          </Link>
          <Link href="/academy" className="studio-card card-academy">
            <span className="studio-card-number">04</span><span className="studio-card-icon"><StudioEmblem name="art-academy" size={34} /></span>
            <span className="studio-card-copy"><strong><HomePageCopy field="academyTitle" /></strong><small><HomePageCopy field="academyDesc" /></small></span>
            <span className="studio-card-arrow"><StudioIcon name="arrow-up-right" size={20} /></span>
          </Link>
          <Link href="/mini-studios" className="studio-card card-3d">
            <span className="studio-card-number">05</span><span className="studio-card-icon"><StudioEmblem name="mini-studios" size={34} /></span>
            <span className="studio-card-copy"><strong><HomePageCopy field="threeTitle" /></strong><small><HomePageCopy field="threeDesc" /></small></span>
            <span className="studio-card-arrow"><StudioIcon name="arrow-up-right" size={20} /></span>
          </Link>
        </div>
      </section>

      <section className="closing-note paper-grain">
        <div className="closing-mark"><StudioIcon name="sparkles" size={25} /></div>
        <div><div className="eyebrow">A SMALL REMINDER</div><h2><HomePageCopy field="madeFor" /></h2><p><HomePageCopy field="footerLine" /></p></div>
        <Link href="/account" className="closing-link"><HomePageCopy field="signIn" /> <StudioIcon name="arrow-up-right" size={17} /></Link>
      </section>
    </div>
  );
}
