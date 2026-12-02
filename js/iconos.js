// Íconos propios (SVG de trazo, 24×24) que reemplazan a los emojis en toda la pantalla.
// Funciona sobre lo que ya está escrito: no hace falta tocar los textos ni las traducciones.
// Para apagarlo: ?iconos=0 en la dirección.

const ICON = {
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  phone: '<path d="M5 4h3.2l1.6 4-2 1.3a11 11 0 0 0 5.9 5.9l1.3-2 4 1.6V18a2 2 0 0 1-2 2A14 14 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  'sound-on': '<path d="M4 10v4h3.5L12 18V6L7.5 10z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  'sound-off': '<path d="M4 10v4h3.5L12 18V6L7.5 10z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>',
  alert: '<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.2v.1"/>',
  siren: '<path d="M7 18v-6a5 5 0 0 1 10 0v6M5 18h14v3H5zM12 3v2M4.5 6.5L6 8M19.5 6.5L18 8"/>',
  ban: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
  'dot-green': '<circle cx="12" cy="12" r="5.5" fill="#2e9d4f" stroke="none"/>',
  'dot-amber': '<circle cx="12" cy="12" r="5.5" fill="#e0a800" stroke="none"/>',
  'dot-red': '<circle cx="12" cy="12" r="5.5" fill="#d93025" stroke="none"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  wind: '<path d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3M3 12h7"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  sparkle: '<path d="M11 3l1.8 5.2L18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8zM19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z"/>',
  utensils: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 21V3c-2.5 1.5-3.5 4-3.5 8H17"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9L3.5 9.7l5.9-.8z"/>',
  'star-fill': '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9L3.5 9.7l5.9-.8z" fill="currentColor"/>',
  store: '<path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9a2.7 2.7 0 0 0 5.3 1 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9M9.5 20v-5h5v5"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4 4 0 0 0 7 0M9 9.5v.1M15 9.5v.1"/>',
  rain: '<path d="M7 15.5a4.5 4.5 0 1 1 1-8.9A5.5 5.5 0 0 1 18.5 8.5 3.5 3.5 0 0 1 17.5 15.5z"/><path d="M9 18.5l-1 2M13 18.5l-1 2M17 18.5l-1 2"/>',
  storm: '<path d="M7 15.5a4.5 4.5 0 1 1 1-8.9A5.5 5.5 0 0 1 18.5 8.5 3.5 3.5 0 0 1 17.5 15.5z"/><path d="M12.5 13.5l-2.5 4h3.5l-2 3.5"/>',
  snow: '<path d="M7 15.5a4.5 4.5 0 1 1 1-8.9A5.5 5.5 0 0 1 18.5 8.5 3.5 3.5 0 0 1 17.5 15.5z"/><path d="M9 19h.1M13 20.5h.1M17 19h.1"/>',
  cloud: '<path d="M7 18a4.5 4.5 0 1 1 1-8.9A5.5 5.5 0 0 1 18.5 11 3.5 3.5 0 0 1 17.5 18z"/>',
  'cloud-sun': '<path d="M8 19a4 4 0 1 1 .7-7.9A5 5 0 0 1 18 13.5 2.8 2.8 0 0 1 17 19z"/><path d="M9 3.5v1.5M3.5 6.5l1.1 1.1M14.5 6.5l-1.1 1.1M2 11.5h1.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  sunrise: '<path d="M3 19h18M7 19a5 5 0 0 1 10 0M12 7v3M5.2 11.2l1.6 1.6M18.8 11.2l-1.6 1.6M9 5l3-2.5L15 5"/>',
  sunset: '<path d="M3 19h18M7 19a5 5 0 0 1 10 0M12 4v4M5.2 11.2l1.6 1.6M18.8 11.2l-1.6 1.6M9 6.5l3 2.5 3-2.5"/>',
  fog: '<path d="M4 8h16M3 12h18M6 16h12M9 20h6"/>',
  droplet: '<path d="M12 3.5s6 6.2 6 10.5a6 6 0 0 1-12 0c0-4.3 6-10.5 6-10.5z"/>',
  'thermo-hot': '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 9v7"/>',
  snowflake: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5L12 6.5l2.5-2M9.5 19.5l2.5-2 2.5 2"/>',
  flame: '<path d="M12 21a6 6 0 0 0 6-6c0-3-2-5-3-7-1 1.5-2 2-3 2 0-3-1.5-5-3-6.5C8 6 6 9.5 6 15a6 6 0 0 0 6 6z"/>',
  download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
  'heart-fill': '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z" fill="#d93025" stroke="#d93025"/>',
  cross: '<path d="M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6z"/>',
  landmark: '<path d="M3 9.5L12 4l9 5.5M5 10.5v7M9.5 10.5v7M14.5 10.5v7M19 10.5v7M3 20h18"/>',
  church: '<path d="M12 2.5v4M10.2 4.3h3.6M6 21V11l6-4.5 6 4.5v10M4 21h16M10 21v-5a2 2 0 0 1 4 0v5"/>',
  shield: '<path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/>',
  printer: '<path d="M7 9V3.5h10V9M7 17H4.5v-7.5h15V17H17M7 14h10v6.5H7z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  pencil: '<path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8 18.5zM14.5 6l3 3"/>',
  file: '<path d="M6 3.5h8l4 4V20.5H6zM14 3.5v4h4M9 12h6M9 15.5h6"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0 4.9 4.9L9.5 21.3a2.1 2.1 0 0 1-3-3z"/>',
  luggage: '<rect x="6" y="7" width="12" height="13" rx="2"/><path d="M9 7V4h6v3M10 11v6M14 11v6"/>',
  bed: '<path d="M3 19V6M3 15h18v4M21 15v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11.5" r="1.7"/>',
  leaf: '<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15M5 19l8-8"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  'check-circle': '<circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.8 2.8L16 9.5"/>',
  gift: '<rect x="3.5" y="9" width="17" height="4"/><path d="M5 13v7.5h14V13M12 9v11.5M12 9c-2-4-6-3.5-5 0M12 9c2-4 6-3.5 5 0"/>',
  access: '<circle cx="12" cy="4.5" r="1.8"/><path d="M12 8v6h4.5l2.5 5M12 11.5h5M9 11a5 5 0 1 0 6 7.5"/>',
  person: '<circle cx="12" cy="7.5" r="3.5"/><path d="M5 20.5a7 7 0 0 1 14 0"/>',
  camera: '<path d="M3.5 8h4l1.5-2.5h6L16.5 8h4v11.5h-17z"/><circle cx="12" cy="13.5" r="3.5"/>',
  restroom: '<circle cx="7.5" cy="5" r="1.8"/><circle cx="16.5" cy="5" r="1.8"/><path d="M7.5 8.5v12M4.5 21h6M4.5 12.5V10a1.5 1.5 0 0 1 3-1.5M16.5 8.5l-3.5 8h7z M16.5 16.5V21"/>',
  flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
  'arrow-up': '<path d="M12 20V5M6 11l6-6 6 6"/>',
  'arrow-left': '<path d="M20 12H5M11 6l-6 6 6 6"/>',
  'arrow-right': '<path d="M4 12h15M13 6l6 6-6 6"/>',
  'turn-left': '<path d="M18 20v-8a4 4 0 0 0-4-4H6M10 3.5L5.5 8 10 12.5"/>',
  'turn-right': '<path d="M6 20v-8a4 4 0 0 1 4-4h8M14 3.5L18.5 8 14 12.5"/>',
  uturn: '<path d="M7 20V9a4.5 4.5 0 0 1 9 0v8M12.5 13.5l3.5 4 3.5-4"/>',
  car: '<path d="M4 16v-4l2-5h12l2 5v4zM4 16v2.5M20 16v2.5M4 12h16"/><circle cx="7.5" cy="14.2" r=".9"/><circle cx="16.5" cy="14.2" r=".9"/>',
  play: '<path d="M7 5l12 7-12 7z"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="1.5"/>',
  coffee: '<path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 9h2.5a2.5 2.5 0 0 1 0 5H16M8 3.5v2M11.5 3.5v2"/>',
  fish: '<path d="M3 12c3-5 9-6 13-3l5-3v12l-5-3c-4 3-10 2-13-3z"/><circle cx="8" cy="11" r=".8"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  bus: '<rect x="4.5" y="4" width="15" height="13" rx="2.5"/><path d="M4.5 11h15M7 17v3M17 17v3"/><circle cx="8" cy="14" r=".9"/><circle cx="16" cy="14" r=".9"/>',
  hospital: '<path d="M4 21V6h16v15M2.5 21h19M12 9.5v6M9 12.5h6"/>',
  firetruck: '<path d="M3 17V9h11v8M14 11h4l3 3.5V17M3 17h1M7 17h7M18 17h3M5 6.5h8"/><circle cx="6" cy="18" r="1.8"/><circle cx="16.5" cy="18" r="1.8"/>',
  ambulance: '<path d="M3 17V8h12v9M15 11h3.5l2.5 3.5V17M3 17h1M7 17h8M19 17h2"/><path d="M9 10.5v4M7 12.5h4"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  bread: '<path d="M5 11a4 4 0 0 1 3-6h8a4 4 0 0 1 3 6v8H5z"/>',
  icecream: '<path d="M7 11a5 5 0 0 1 10 0zM8 11l4 10 4-10"/>',
  walk: '<circle cx="13.5" cy="4.5" r="1.8"/><path d="M12 8.5l-2 4.5 3 2.5v5M10 13l-3 2.5M12 8.5l3 2 3 .5M13 15.5l3 5"/>',
  offline: '<path d="M3 3l18 18M5 10a10 10 0 0 1 4-2.5M19 10a10 10 0 0 0-3-2M8 13.5a6 6 0 0 1 3-1.3M16 13.5a6 6 0 0 0-2-1.3M12 18v.1"/>',
  party: '<path d="M4 20l4.5-12 7.5 7.5zM13 5l.8 2M18 9l2-.8M17 4l-1 2"/>',
  road: '<path d="M8 3L5 21M16 3l3 18M12 4v3M12 10.5v3M12 17v3"/>',
  paw: '<circle cx="7" cy="9" r="1.7"/><circle cx="11" cy="6.5" r="1.7"/><circle cx="15.5" cy="7" r="1.7"/><circle cx="18.5" cy="11" r="1.7"/><path d="M8 17c0-3 3-5 5.5-4s3.5 3.5 2 5.5-6 2-7.5-1.5z"/>',
  backpack: '<path d="M8 6a4 4 0 0 1 8 0M6 8h12v12.5H6zM9.5 14h5"/>',
  mail: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M4 7.5l8 6 8-6"/>',
  barrier: '<path d="M4 20V10h16v10M4 14h16M7 10V7h10v3"/>',
  bag: '<path d="M5 8h14l-1 12.5H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".6"/>',
  tree: '<path d="M12 21v-6M7 15a4.5 4.5 0 0 1-1-8.5 5 5 0 0 1 9.5-1A4.5 4.5 0 0 1 17 15z"/>',
  swim: '<circle cx="16" cy="6" r="1.8"/><path d="M3 17c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0M3 12.5c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/>',
  xmas: '<path d="M12 3l-5 7h3l-4 6h12l-4-6h3zM12 16v5"/>',
  mate: '<path d="M8 9h8l-1 9a3 3 0 0 1-3 2.5 3 3 0 0 1-3-2.5zM12 9V3.5l3-1"/>',
  flower: '<circle cx="12" cy="12" r="2"/><path d="M12 10c-3-3-3-6 0-7 3 1 3 4 0 7zM14 12c3-3 6-3 7 0-1 3-4 3-7 0zM12 14c3 3 3 6 0 7-3-1-3-4 0-7zM10 12c-3 3-6 3-7 0 1-3 4-3 7 0z"/>',
  'thermo-cold': '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 12v4"/>',
};

// emoji → ícono
const MAP = {
  '📍': 'pin', '📞': 'phone', '☎': 'phone', '📲': 'phone', '🔊': 'sound-on', '🔇': 'sound-off', '🎤': 'mic',
  '⚠': 'alert', '🚨': 'siren', '🆘': 'siren', '🚫': 'ban', '🟢': 'dot-green', '🟡': 'dot-amber', '🔴': 'dot-red',
  '🌐': 'globe', '💬': 'chat', '💨': 'wind', '🌬': 'wind', '📅': 'calendar', '🧭': 'compass', '✨': 'sparkle', '🍽': 'utensils',
  '🔗': 'link', '★': 'star-fill', '⭐': 'star-fill', '☆': 'star', '🏪': 'store',
  '😎': 'smile', '🙌': 'smile', '🙂': 'smile', '👋': 'smile', '🕶': 'smile',
  '☔': 'rain', '🌧': 'rain', '🌦': 'rain', '⛈': 'storm', '🌨': 'snow', '☁': 'cloud', '⛅': 'cloud-sun', '🌤': 'cloud-sun', '🌫': 'fog',
  '☀': 'sun', '🌙': 'moon', '🌑': 'moon', '🌒': 'moon', '🌓': 'moon', '🌔': 'moon', '🌕': 'moon', '🌖': 'moon', '🌗': 'moon', '🌘': 'moon',
  '🌅': 'sunrise', '🌇': 'sunset', '💧': 'droplet', '🥵': 'thermo-hot', '🌡': 'thermo-hot', '🥶': 'thermo-cold', '🧣': 'snowflake', '❄': 'snowflake', '🔥': 'flame',
  '⬇': 'download', '❤': 'heart-fill', '🤍': 'heart', '💊': 'cross', '🏛': 'landmark', '🙏': 'church', '🚓': 'shield', '🖨': 'printer',
  '🕒': 'clock', '✏': 'pencil', '📜': 'file', '🛠': 'wrench', '🧳': 'luggage', '🛏': 'bed', '🌿': 'leaf', '➕': 'plus', '🔎': 'search',
  '✅': 'check-circle', '🎁': 'gift', '♿': 'access', '🧓': 'person', '📷': 'camera', '🚻': 'restroom', '🏁': 'flag', '⬆': 'arrow-up',
  '⬅': 'arrow-left', '➡': 'arrow-right', '↰': 'turn-left', '↱': 'turn-right', '↩': 'uturn', '🚗': 'car', '🚕': 'car', '▶': 'play', '⏹': 'stop',
  '☕': 'coffee', '🎣': 'fish', '✕': 'x', '🚌': 'bus', '🏥': 'hospital', '🚒': 'firetruck', '🚑': 'ambulance', '🥐': 'bread', '🍦': 'icecream',
  '🚶': 'walk', '📴': 'offline', '🎉': 'party', '🛣': 'road', '🐾': 'paw', '🎒': 'backpack', '📮': 'mail', '🚧': 'barrier', '🛍': 'bag',
  '🎯': 'target', '🌳': 'tree', '🏊': 'swim', '🎄': 'xmas', '🧉': 'mate', '🌸': 'flower', '💐': 'flower',
};

const claves = Object.keys(MAP).sort((a, b) => b.length - a.length);
const RE = new RegExp(`(${claves.map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\uFE0F?\\u20E3?`, 'gu');
const SALTAR = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'OPTION', 'TITLE', 'SVG', 'CANVAS', 'NOSCRIPT', 'CODE', 'PRE']);

export function svgDe(nombre) {
  return `<svg class="ic ic--${nombre}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICON[nombre] || ''}</svg>`;
}

function reemplazarEn(nodo) {
  const t = nodo.nodeValue;
  RE.lastIndex = 0;
  if (!RE.test(t)) return;
  RE.lastIndex = 0;
  const frag = document.createDocumentFragment();
  let ultimo = 0, m;
  while ((m = RE.exec(t))) {
    if (m.index > ultimo) frag.appendChild(document.createTextNode(t.slice(ultimo, m.index)));
    const span = document.createElement('span');
    span.className = 'ic-wrap';
    span.innerHTML = svgDe(MAP[m[1]]);
    frag.appendChild(span);
    ultimo = m.index + m[0].length;
  }
  if (ultimo < t.length) frag.appendChild(document.createTextNode(t.slice(ultimo)));
  nodo.parentNode?.replaceChild(frag, nodo);
}

function recorrer(raiz) {
  if (!raiz) return;
  if (raiz.nodeType === 3) { if (!SALTAR.has(raiz.parentNode?.nodeName?.toUpperCase())) reemplazarEn(raiz); return; }
  if (raiz.nodeType !== 1 || SALTAR.has(raiz.nodeName.toUpperCase()) || raiz.closest?.('[data-no-icons]')) return;
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (SALTAR.has(n.parentNode?.nodeName?.toUpperCase()) || n.parentNode?.closest?.('[data-no-icons]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const lista = [];
  while (w.nextNode()) lista.push(w.currentNode);
  lista.forEach(reemplazarEn);
}

export function iniciarIconos() {
  try { if (new URLSearchParams(location.search).get('iconos') === '0') return; } catch { /* sin location */ }
  let pendiente = new Set(), prog = false;
  const vaciar = () => { prog = false; const l = [...pendiente]; pendiente = new Set(); for (const n of l) if (n.isConnected) recorrer(n); };
  const obs = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'characterData') pendiente.add(m.target);
      else m.addedNodes.forEach((n) => pendiente.add(n));
    }
    if (!prog) { prog = true; requestAnimationFrame(vaciar); }
  });
  obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  recorrer(document.body);
}
