// Hand-drawn SVG birds for the tokens
const BIRDS = {
  parrot: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <path d="M34 70 L12 96 L28 92 L26 99 L46 80Z" fill="#2563eb"/>
    <path d="M38 68 L22 90 L44 78Z" fill="#38bdf8"/>
    <ellipse cx="48" cy="58" rx="24" ry="29" fill="#16a34a" transform="rotate(-14 48 58)"/>
    <ellipse cx="55" cy="63" rx="13" ry="19" fill="#bef264" transform="rotate(-14 55 63)"/>
    <path d="M30 48 Q20 74 42 84 Q50 64 46 44Z" fill="#ef4444"/>
    <path d="M33 60 Q29 72 40 78" stroke="#facc15" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <circle cx="60" cy="27" r="18" fill="#ef4444"/>
    <circle cx="52" cy="14" r="5" fill="#f97316"/><circle cx="58" cy="11" r="5" fill="#facc15"/>
    <circle cx="64" cy="25" r="7.5" fill="#fff"/><circle cx="65.5" cy="25" r="4" fill="#111"/><circle cx="67" cy="23.5" r="1.4" fill="#fff"/>
    <path d="M72 22 Q95 22 90 44 Q86 36 76 37 Q69 32 72 22Z" fill="#facc15"/>
    <path d="M76 37 Q84 38 88 43" stroke="#d97706" stroke-width="1.6" fill="none"/>
    <path d="M45 86 v9 M45 95 l-4 2 M45 95 l4 2 M57 86 v9 M57 95 l-4 2 M57 95 l4 2" stroke="#f59e0b" stroke-width="3" stroke-linecap="round" fill="none"/>
  </svg>`,

  maina: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <path d="M30 70 L10 90 L26 88 L30 96 L44 78Z" fill="#4a2c1b"/>
    <ellipse cx="48" cy="60" rx="24" ry="27" fill="#8b5a3c" transform="rotate(-12 48 60)"/>
    <ellipse cx="55" cy="68" rx="13" ry="17" fill="#e7c9a5" transform="rotate(-12 55 68)"/>
    <path d="M28 50 Q20 76 42 85 Q50 66 46 46Z" fill="#5b3622"/>
    <path d="M30 66 Q29 73 36 78" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="60" cy="30" r="17" fill="#1f2937"/>
    <ellipse cx="65" cy="28" rx="9.5" ry="7" fill="#facc15"/>
    <circle cx="66" cy="28" r="4" fill="#111"/><circle cx="67.4" cy="26.6" r="1.4" fill="#fff"/>
    <path d="M73 30 L94 36 L73 44Z" fill="#f59e0b"/>
    <path d="M73 36 L90 37" stroke="#b45309" stroke-width="1.4"/>
    <path d="M46 87 v9 M46 96 l-4 2 M46 96 l4 2 M58 87 v9 M58 96 l-4 2 M58 96 l4 2" stroke="#f59e0b" stroke-width="3" stroke-linecap="round" fill="none"/>
  </svg>`,

  dove: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <path d="M28 68 L6 80 L10 90 L34 82Z" fill="#e2e8f0" stroke="#b6c3d6" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="48" cy="60" rx="26" ry="25" fill="#fff" stroke="#b6c3d6" stroke-width="2.5"/>
    <path d="M22 52 Q14 80 48 82 Q58 62 46 42Z" fill="#e8eef7" stroke="#b6c3d6" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M26 62 Q34 70 44 72 M25 70 Q33 77 43 79" stroke="#b6c3d6" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="63" cy="33" r="15" fill="#fff" stroke="#b6c3d6" stroke-width="2.5"/>
    <circle cx="67" cy="30" r="3.6" fill="#111"/><circle cx="68.2" cy="28.8" r="1.2" fill="#fff"/>
    <path d="M76 33 L91 37 L76 42Z" fill="#fb923c"/>
    <path d="M58 88 Q76 80 94 88" stroke="#65a30d" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="68" cy="82" rx="6" ry="3" fill="#84cc16" transform="rotate(-25 68 82)"/>
    <ellipse cx="80" cy="82" rx="6" ry="3" fill="#a3e635" transform="rotate(25 80 82)"/>
    <ellipse cx="88" cy="86" rx="5" ry="2.6" fill="#84cc16" transform="rotate(-20 88 86)"/>
  </svg>`,
};
if (typeof module !== 'undefined') module.exports = BIRDS;
