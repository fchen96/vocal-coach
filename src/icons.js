const drawings = {
  studio: '<path d="M3 12c2.3 0 2.4-5.8 4.5-5.8S9 18 11.6 18s2.7-12 5-12 1.8 6 4.4 6"/>',
  route: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6.5a3 3 0 0 0 0-6h-5a3 3 0 0 1 0-6H16"/>',
  settings: '<path d="M4 6h8m4 0h4M4 12h3m4 0h9M4 18h10m4 0h2"/><circle cx="14" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',
  ear: '<path d="M3.5 12v-1a8.5 8.5 0 0 1 17 0v1M7 12H5a1.5 1.5 0 0 0-1.5 1.5v3A1.5 1.5 0 0 0 5 18h2zm10 0h2a1.5 1.5 0 0 1 1.5 1.5v3A1.5 1.5 0 0 1 19 18h-2z"/>',
  play: '<path d="M9 5.3 19 12 9 18.7z"/>',
  pause: '<path d="M9 6v12m6-12v12"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5v.7a6.5 6.5 0 0 0 13 0v-.7M12 19v3m-3 0h6"/>',
  up: '<path d="M12 19V5m-5 5 5-5 5 5"/>',
  down: '<path d="M12 5v14m-5-5 5 5 5-5"/>',
  check: '<path d="m5 12 4 4 10-9"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5m0 4h.01"/>',
  replay: '<path d="M4.5 7.5V12H9m-4.5 0a7.5 7.5 0 1 1 2.2 5.3"/>',
  micOff: '<path d="M4 4l16 16M9 9v2a3 3 0 0 0 4.6 2.5M9 6a3 3 0 0 1 6 0v5M5.5 11.5v.7a6.5 6.5 0 0 0 11.2 4.5M12 19v3m-3 0h6"/>',
  next: '<path d="M4.5 12h14m-5-5 5 5-5 5"/>',
};

export function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawings[name]}</svg>`;
}
