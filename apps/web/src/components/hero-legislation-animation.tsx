"use client";

// Bowl path: M65 270 C65 465 455 465 455 270
// Wraps around the building — sides are high, base dips below. Dots at t = 0, 0.25, 0.5, 0.75, 1:
//   (65,  270) 1st Reading  — upper-left beside building
//   (126, 380) 2nd Reading  — descending left
//   (260, 416) Committee    — bottom centre below building
//   (394, 380) 3rd Reading  — ascending right
//   (455, 270) Assent       — upper-right beside building
export function HeroLegislationAnimation() {
  return (
    <div className="hero-visual" aria-hidden="true">
      <svg className="legis-hero-svg" viewBox="0 0 520 480" role="img" focusable="false">
        <defs>
          <linearGradient id="heroGold" x1="0%" x2="100%" y1="0%" y2="0%">
            <stop offset="0%" stopColor="#B68418"/>
            <stop offset="45%" stopColor="#F4C713"/>
            <stop offset="100%" stopColor="#8D6411"/>
          </linearGradient>
          <filter id="heroGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="6" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Assembly building — dome centered above Committee stage (x=260) */}
        <g className="legis-assembly">
          <path d="M148 303 H372" className="legis-building-glow"/>
          <path d="M148 303 H372 M158 294 H362 M170 284 H350" className="legis-line"/>
          <rect x="178" y="168" width="164" height="116" fill="none" className="legis-outline"/>
          <path d="M178 192 H342 M178 213 H342" className="legis-line soft"/>
          <path d="M209 284V192 M246 284V192 M274 284V192 M311 284V192" className="legis-line"/>
          <path d="M178 168 C178 124 216 98 260 96 C304 98 342 124 342 168" className="legis-outline"/>
          <path d="M212 168 C212 143 233 127 260 126" className="legis-line soft"/>
          <path d="M308 168 C308 143 287 127 260 126" className="legis-line soft"/>
          <path d="M260 96 V64" className="legis-line gold"/>
          <path d="M260 64 L284 70 L260 76" className="legis-line gold"/>
        </g>

        {/* Ceremonial mace */}
        <g className="legis-mace">
          <path d="M284 64 C320 72 354 96 380 128" className="mace-shaft"/>
          <ellipse cx="374" cy="122" rx="18" ry="11" className="mace-head" transform="rotate(38 374 122)"/>
          <path d="M284 64 C320 72 354 96 380 128" className="mace-glint"/>
        </g>

        {/* Bill lifecycle bowl — wraps around the building */}
        <path className="legis-path" d="M65 270 C65 465 455 465 455 270"/>

        {/* Stage 1: First Reading — upper-left */}
        <g className="lifecycle-dot dot-one" transform="translate(65 270)">
          <circle r="22" className="dot-halo"/>
          <circle r="8" className="dot-core"/>
          <text className="dot-label" y="38">1st Reading</text>
        </g>

        {/* Stage 2: Second Reading — descending left */}
        <g className="lifecycle-dot dot-two" transform="translate(126 380)">
          <circle r="22" className="dot-halo"/>
          <circle r="8" className="dot-core"/>
          <text className="dot-label" y="38">2nd Reading</text>
        </g>

        {/* Stage 3: Committee — bottom centre below building */}
        <g className="lifecycle-dot dot-three" transform="translate(260 416)">
          <circle r="22" className="dot-halo"/>
          <circle r="8" className="dot-core"/>
          <text className="dot-label" y="38">Committee</text>
        </g>

        {/* Stage 4: Third Reading — ascending right */}
        <g className="lifecycle-dot dot-four" transform="translate(394 380)">
          <circle r="22" className="dot-halo"/>
          <circle r="8" className="dot-core"/>
          <text className="dot-label" y="38">3rd Reading</text>
        </g>

        {/* Stage 5: Assent — bill becomes law, upper-right */}
        <g className="lifecycle-dot dot-five" transform="translate(455 270)">
          <circle r="22" className="dot-halo gold"/>
          <circle r="8" className="dot-core gold"/>
          <path d="m-8 0 6 6 12-14" className="dot-check"/>
          <text className="dot-label gold" y="38">Assent</text>
        </g>

        {/* Confetti burst — fires when bill arrives at Assent (84% into 10s loop) */}
        <g className="confetti-burst" transform="translate(455 270)">
          <rect width="4" height="12" rx="1" x="-2" y="-6"     className="confetti-piece cp-1"/>
          <rect width="13" height="4" rx="1" x="-6.5" y="-2"   className="confetti-piece cp-2"/>
          <rect width="4" height="11" rx="1" x="-2" y="-5.5"   className="confetti-piece cp-3"/>
          <circle r="4"                                          className="confetti-piece cp-4"/>
          <rect width="5" height="12" rx="1" x="-2.5" y="-6"   className="confetti-piece cp-5"/>
          <rect width="12" height="4" rx="1" x="-6" y="-2"     className="confetti-piece cp-6"/>
          <rect width="6" height="6"  rx="1" x="-3" y="-3"     className="confetti-piece cp-7"/>
          <circle r="3"                                          className="confetti-piece cp-8"/>
          <rect width="4" height="13" rx="1" x="-2" y="-6.5"   className="confetti-piece cp-9"/>
          <rect width="11" height="4" rx="1" x="-5.5" y="-2"   className="confetti-piece cp-10"/>
        </g>

        {/* Bill card — travels the arch from 1st Reading to Assent */}
        <g className="bill-card">
          <rect x="-38" y="-50" width="76" height="98" rx="10" className="bill-card-bg"/>
          <path d="M12-50v22h22" className="bill-fold"/>
          <path d="M-20-16h40M-20 7h30M-20 26h40" className="bill-lines"/>
          <path d="M-17 40h34" className="bill-stamp"/>
        </g>
      </svg>
    </div>
  );
}
