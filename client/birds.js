// Block-print style birds for the tokens: flat fills, one ink outline
const _b = (body) => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#2a2119" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
const BIRDS = {
  parrot: _b(`<path d="M36 68L14 95l18-4 18-14z" fill="#c4472b"/>
    <ellipse cx="50" cy="56" rx="22" ry="27" fill="#6f9a4a" transform="rotate(-12 50 56)"/>
    <path d="M36 50Q30 74 50 80Q58 62 51 44z" fill="#3f6b2e"/>
    <path d="M41 62q5 8 12 10" stroke-width="2.5"/>
    <circle cx="60" cy="28" r="15" fill="#6f9a4a"/>
    <path d="M52 15q4-8 10-6" stroke="#c4472b" stroke-width="5"/>
    <path d="M71 21q19 1 15 19-6-6-13-4-5-6-2-15z" fill="#d9a032"/>
    <circle cx="62" cy="26" r="3" fill="#2a2119" stroke="none"/>
    <path d="M46 83v10M58 83v10"/>`),
  maina: _b(`<path d="M34 68L12 90l17-1 5 7 12-17z" fill="#5b3a26"/>
    <ellipse cx="50" cy="58" rx="22" ry="26" fill="#8b5a3c" transform="rotate(-12 50 58)"/>
    <ellipse cx="56" cy="67" rx="11" ry="15" fill="#e7cfa8" transform="rotate(-12 56 67)" stroke-width="2.5"/>
    <path d="M32 52Q28 76 48 82Q55 64 49 46z" fill="#5b3a26"/>
    <path d="M34 66q0 6 6 10" stroke="#f3ead7" stroke-width="5"/>
    <circle cx="60" cy="30" r="15" fill="#2d2a2a"/>
    <path d="M62 24q10-2 12 6-6 3-12 0z" fill="#e9b93a" stroke-width="2"/>
    <circle cx="65" cy="28" r="2.8" fill="#2a2119" stroke="none"/>
    <path d="M73 30l20 5-20 8z" fill="#d9822b"/>
    <path d="M46 84v10M58 84v10"/>`),
  dove: _b(`<path d="M30 68L8 80l4 10 24-8z" fill="#dfe6ea"/>
    <ellipse cx="49" cy="60" rx="25" ry="24" fill="#f7f4ec"/>
    <path d="M24 52Q16 80 49 82Q58 62 47 43z" fill="#d3dce2"/>
    <path d="M28 62q8 7 17 9M27 70q8 6 16 8" stroke-width="2.2"/>
    <circle cx="63" cy="34" r="14" fill="#f7f4ec"/>
    <circle cx="67" cy="31" r="3" fill="#2a2119" stroke="none"/>
    <path d="M76 34l14 4-14 5z" fill="#d9822b"/>
    <path d="M60 90q16-9 34-1" stroke="#4f7a3b"/>
    <ellipse cx="72" cy="83" rx="6" ry="3" fill="#8cb35a" transform="rotate(-25 72 83)" stroke-width="2"/>
    <ellipse cx="84" cy="83" rx="6" ry="3" fill="#8cb35a" transform="rotate(25 84 83)" stroke-width="2"/>`),
};
if (typeof module !== 'undefined') module.exports = BIRDS;
