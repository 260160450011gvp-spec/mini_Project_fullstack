// Decorative SVG: a bus travelling along a route line between two stops
export default function BusIllustration() {
  return (
    <svg className="hero-art" viewBox="0 0 640 260" role="img" aria-label="Illustration of a bus travelling between two cities">
      <path d="M20 200 C 160 120, 300 240, 440 150 S 600 90, 620 60" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="3" strokeDasharray="4 10" strokeLinecap="round" />
      <circle cx="20" cy="200" r="9" fill="#fff" />
      <circle cx="620" cy="60" r="9" fill="#D7263D" stroke="#fff" strokeWidth="3" />
      <g transform="translate(230 92)">
        <rect x="0" y="0" width="190" height="86" rx="16" fill="#D7263D" />
        <rect x="0" y="52" width="190" height="10" fill="#B01E31" />
        <rect x="14" y="14" width="30" height="26" rx="5" fill="#fff" />
        <rect x="52" y="14" width="30" height="26" rx="5" fill="#fff" />
        <rect x="90" y="14" width="30" height="26" rx="5" fill="#fff" />
        <rect x="128" y="14" width="50" height="38" rx="6" fill="#CFE3FF" />
        <rect x="178" y="58" width="12" height="10" rx="3" fill="#F7B500" />
        <circle cx="44" cy="88" r="15" fill="#0B1B3A" stroke="#fff" strokeWidth="4" />
        <circle cx="146" cy="88" r="15" fill="#0B1B3A" stroke="#fff" strokeWidth="4" />
      </g>
    </svg>
  );
}
