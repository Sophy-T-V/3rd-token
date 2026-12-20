// Small line icons used across the UI (inherit currentColor)
const _i = (d) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONS = {
  sun: _i('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  moon: _i('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>'),
  copy: _i('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>'),
  link: _i('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  crown: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor" stroke="#2a2119" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/></svg>',
  lock: _i('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  unlock: _i('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>'),
  arrow: _i('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  check: _i('<path d="M5 12.5l4.5 4.5L19 7"/>'),
  x: _i('<path d="M6 6l12 12M18 6L6 18"/>'),
  warn: _i('<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17.5v.01"/>'),
  redo: _i('<path d="M20 11a8 8 0 1 0-2.3 6.3M20 4v7h-7"/>'),
  door: _i('<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9"/>'),
};
