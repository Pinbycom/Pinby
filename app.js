{
// ---------- Texts (Spanish / English) ----------
const T = {
  es: {
    search: 'Buscar dirección', hint: 'Tocá el mapa donde querés el recordatorio', myPins: 'Mis lugares',
    wTitle: 'Te aviso al llegar', wText: 'Poné un pin en el mapa, anotá qué tenés que hacer ahí, y cuando llegues Pinby te muestra la lista.',
    wNote: 'Para avisarte necesito tu ubicación y permiso para notificaciones. Dejá Pinby abierto mientras andás.', wBtn: 'Empezar',
    newPin: 'Nuevo lugar', editPin: 'Editar lugar', placeName: 'Nombre del lugar', placeEx: 'Ej: Almacén de Rosa',
    tasks: 'Qué tenés que hacer', taskEx: 'Ej: Cobrar factura', radius: 'Avisarme a esta distancia',
    repeat: 'Repetir cada vez que vuelva (clientes)', delete: 'Borrar', cancel: 'Cancelar', save: 'Guardar',
    youArrived: 'Llegaste a', later: 'Después', ready: 'Listo',
    testTitle: '¿Te llegó el aviso de prueba?', testText: 'Te acabo de mandar una notificación. Fijate arriba en la barra del celular.',
    no: 'No me llegó', yes: 'Sí, me llegó', ok: 'Entendido',
    testHelp: 'No pasa nada: igual te voy a avisar con sonido, vibración y esta pantalla mientras Pinby esté abierto. Para activar las notificaciones: tocá el candado al lado de la dirección, entrá a Permisos y activá Notificaciones.',
    empty: 'Todavía no hay lugares. Tocá el mapa para poner el primero.',
    pending: n => n === 1 ? '1 cosa pendiente' : n + ' cosas pendientes', allDone: 'Todo hecho',
    away: m => m < 1000 ? 'a ' + Math.round(m) + ' m' : 'a ' + (m / 1000).toFixed(1) + ' km',
    edit: 'Editar', tryIt: 'Probar',
    watching: n => 'Vigilando ' + n + (n === 1 ? ' lugar' : ' lugares'),
    screenOn: 'pantalla encendida', noGps: 'Sin ubicación: activá el GPS y el permiso', gpsWait: 'Buscando tu ubicación…',
    activate: 'Activar', needTask: 'Agregá al menos una cosa para hacer', saved: 'Guardado',
    notFound: 'No encontré esa dirección', testNotif: 'Prueba de Pinby', testBody: 'Si ves esto, los avisos funcionan.',
    arrivedNotif: name => 'Llegaste a ' + name, deleted: 'Lugar borrado', allDoneToast: '¡Todo hecho en este lugar!',
    deleteAsk: '¿Borrar este lugar?'
  },
  en: {
    search: 'Search address', hint: 'Tap the map where you want the reminder', myPins: 'My places',
    wTitle: "I'll remind you when you arrive", wText: "Drop a pin on the map, write what you need to do there, and when you arrive Pinby shows you the list.",
    wNote: 'To remind you I need your location and notification permission. Keep Pinby open while you move around.', wBtn: 'Start',
    newPin: 'New place', editPin: 'Edit place', placeName: 'Place name', placeEx: "E.g. Rosa's store",
    tasks: 'What you need to do', taskEx: 'E.g. Collect payment', radius: 'Remind me at this distance',
    repeat: 'Repeat every time I come back (clients)', delete: 'Delete', cancel: 'Cancel', save: 'Save',
    youArrived: 'You arrived at', later: 'Later', ready: 'Done',
    testTitle: 'Did you get the test notification?', testText: 'I just sent you a notification. Check the top bar of your phone.',
    no: "I didn't", yes: 'Yes, I got it', ok: 'Got it',
    testHelp: "No problem: I'll still remind you with sound, vibration and this screen while Pinby is open. To turn notifications on: tap the lock next to the address, open Permissions and turn on Notifications.",
    empty: 'No places yet. Tap the map to add the first one.',
    pending: n => n === 1 ? '1 thing to do' : n + ' things to do', allDone: 'All done',
    away: m => m < 1000 ? Math.round(m) + ' m away' : (m / 1000).toFixed(1) + ' km away',
    edit: 'Edit', tryIt: 'Test',
    watching: n => 'Watching ' + n + (n === 1 ? ' place' : ' places'),
    screenOn: 'screen on', noGps: 'No location: turn on GPS and allow it', gpsWait: 'Finding your location…',
    activate: 'Turn on', needTask: 'Add at least one thing to do', saved: 'Saved',
    notFound: "Couldn't find that address", testNotif: 'Pinby test', testBody: 'If you see this, reminders work.',
    arrivedNotif: name => 'You arrived at ' + name, deleted: 'Place deleted', allDoneToast: 'All done here!',
    deleteAsk: 'Delete this place?'
  }
};
const lang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
const t = T[lang];
document.documentElement.lang = lang;
document.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = t[e.dataset.i18n]; });
document.querySelectorAll('[data-i18n-ph]').forEach(e => { e.placeholder = t[e.dataset.i18nPh]; });

// ---------- Helpers ----------
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'pinby.v1';
let state;
try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { state = {}; }
// Keep only well-formed pins, so damaged or tampered storage can't break the app
const num = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi;
state.pins = (Array.isArray(state.pins) ? state.pins : []).filter(p => p && typeof p === 'object'
  && typeof p.id === 'string' && /^[a-z0-9]{1,20}$/.test(p.id) && num(p.lat, -90, 90) && num(p.lng, -180, 180)
  && Array.isArray(p.tasks)).map(p => ({ ...p, name: String(p.name ?? '').slice(0, 60), r: num(p.r, 50, 1000) ? p.r : 200,
  tasks: p.tasks.filter(x => x && typeof x.t === 'string').map(x => ({ t: x.t.slice(0, 80), done: !!x.done })) }));
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };
const pending = p => p.tasks.filter(x => !x.done).length;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function dist(a, b, c, d) {
  const R = 6371000, r = Math.PI / 180;
  const x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
let toastTimer;
function toast(msg) {
  const el = $('toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
const open = id => $(id).classList.add('open');
const close = id => $(id).classList.remove('open');

// ---------- Map ----------
const map = L.map('map', { zoomControl: false, attributionControl: true }).setView([-34.6037, -58.3816], 13);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19, attribution: '© OpenStreetMap'
}).addTo(map);
const pinSvg = (fill) => `<svg class="pinby-marker" viewBox="0 0 34 44" xmlns="http://www.w3.org/2000/svg"><path d="M17 43C17 43 32 27 32 16.5A15 15 0 0 0 2 16.5C2 27 17 43 17 43Z" fill="${fill}" stroke="#fff" stroke-width="2.5"/><circle cx="17" cy="16" r="6" fill="#FF6B5B" stroke="#fff" stroke-width="2"/></svg>`;
const iconOn = L.divIcon({ html: pinSvg('#1B2B6B'), className: '', iconSize: [34, 44], iconAnchor: [17, 43] });
const iconOff = L.divIcon({ html: pinSvg('#9aa3c0'), className: '', iconSize: [34, 44], iconAnchor: [17, 43] });
const meIcon = L.divIcon({ html: '<div class="me-dot"></div>', className: '', iconSize: [18, 18], iconAnchor: [9, 9] });
const layers = L.layerGroup().addTo(map);
let meMarker = null, me = null, followed = false;

function drawPins() {
  layers.clearLayers();
  for (const p of state.pins) {
    const on = pending(p) > 0;
    L.circle([p.lat, p.lng], { radius: p.r, color: on ? '#1B2B6B' : '#9aa3c0', weight: 1.5, fillOpacity: .08 }).addTo(layers);
    L.marker([p.lat, p.lng], { icon: on ? iconOn : iconOff }).addTo(layers).on('click', () => openEditor(p));
  }
}

// ---------- List ----------
function drawList() {
  const ul = $('list');
  if (!state.pins.length) { ul.innerHTML = `<li class="empty">${esc(t.empty)}</li>`; return; }
  const rows = state.pins.map(p => {
    const n = pending(p);
    const d = me ? dist(me.lat, me.lng, p.lat, p.lng) : null;
    return { p, n, d };
  }).sort((a, b) => (b.n > 0) - (a.n > 0) || (a.d ?? 0) - (b.d ?? 0));
  ul.innerHTML = rows.map(({ p, n, d }) => `
    <li>
      <div class="pinic ${n ? '' : 'done'}">${n || '✓'}</div>
      <div class="txt"><b>${esc(p.name)}</b><small>${esc(n ? t.pending(n) : t.allDone)}${d != null ? ' · ' + esc(t.away(d)) : ''}</small></div>
      <button data-try="${esc(p.id)}">${esc(t.tryIt)}</button>
      <button data-edit="${esc(p.id)}">${esc(t.edit)}</button>
    </li>`).join('');
}
$('list').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const p = state.pins.find(x => x.id === (b.dataset.edit || b.dataset.try)); if (!p) return;
  if (b.dataset.edit) openEditor(p);
  else { map.setView([p.lat, p.lng], 16); arrive(p, true); }
});
function refresh() { drawPins(); drawList(); drawStatus(); }

// ---------- Editor ----------
let editing = null, draftTasks = [], draftR = 200;
function drawDraft() {
  $('edTasks').innerHTML = draftTasks.map((x, i) => `<li><span>${esc(x.t)}</span><button type="button" data-rm="${i}" aria-label="Quitar">×</button></li>`).join('');
  document.querySelectorAll('#edRadius button').forEach(b => b.classList.toggle('on', +b.dataset.r === draftR));
}
function openEditor(p, latlng) {
  editing = p || { id: null, lat: latlng.lat, lng: latlng.lng };
  $('edTitle').textContent = p ? t.editPin : t.newPin;
  $('edName').value = p ? p.name : '';
  draftTasks = p ? p.tasks.map(x => ({ ...x })) : [];
  draftR = p ? p.r : 200;
  $('edRepeat').checked = p ? !!p.repeat : false;
  $('edDel').hidden = !p;
  $('edNew').value = '';
  drawDraft(); open('editor');
  setTimeout(() => (p ? $('edNew') : $('edName')).focus(), 50);
}
function addTask() {
  const v = $('edNew').value.trim(); if (!v) return;
  draftTasks.push({ t: v, done: false }); $('edNew').value = ''; drawDraft(); $('edNew').focus();
}
$('edAdd').addEventListener('click', addTask);
$('edNew').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addTask(); } });
$('edTasks').addEventListener('click', e => { const i = e.target.dataset.rm; if (i != null) { draftTasks.splice(+i, 1); drawDraft(); } });
$('edRadius').addEventListener('click', e => { const r = e.target.dataset.r; if (r) { draftR = +r; drawDraft(); } });
$('edCancel').addEventListener('click', () => close('editor'));
let delArmed = false;
$('edDel').addEventListener('click', () => {
  if (!delArmed) { delArmed = true; $('edDel').textContent = t.deleteAsk; setTimeout(() => { delArmed = false; $('edDel').textContent = t.delete; }, 3000); return; }
  delArmed = false; $('edDel').textContent = t.delete;
  state.pins = state.pins.filter(x => x.id !== editing.id); save(); close('editor'); refresh(); toast(t.deleted);
});
$('edForm').addEventListener('submit', e => {
  e.preventDefault();
  addTask();
  if (!draftTasks.length) { toast(t.needTask); $('edNew').focus(); return; }
  const isNew = !editing.id;
  const p = isNew ? { id: uid(), lat: editing.lat, lng: editing.lng, created: Date.now() } : state.pins.find(x => x.id === editing.id);
  Object.assign(p, { name: $('edName').value.trim(), tasks: draftTasks, r: draftR, repeat: $('edRepeat').checked, inside: false });
  if (isNew) state.pins.push(p);
  save(); close('editor'); refresh(); toast(t.saved);
  if (me) check(me);
  if (isNew && !state.testOk) runTest();
});
map.on('click', e => { if (!document.querySelector('.sheet.open')) openEditor(null, e.latlng); });

// ---------- Search ----------
$('search').addEventListener('submit', async e => {
  e.preventDefault();
  const q = $('q').value.trim(); if (!q) return;
  $('q').blur();
  try {
    // Only share a rough area (about 10 km) with the address search service, never the exact position
    const rl = Math.round(me?.lat * 10) / 10, rg = Math.round(me?.lng * 10) / 10;
    const near = me ? `&viewbox=${rg - .5},${rl + .5},${rg + .5},${rl - .5}` : '';
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=${lang}${near}&q=${encodeURIComponent(q)}`);
    const [hit] = await r.json();
    if (!hit) return toast(t.notFound);
    map.setView([+hit.lat, +hit.lon], 17);
    openEditor(null, { lat: +hit.lat, lng: +hit.lon });
    $('edName').value = q;
  } catch { toast(t.notFound); }
});

// ---------- Alerts: notification + sound + vibration + screen ----------
let audio;
function unlockAudio() {
  try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {}
}
document.addEventListener('pointerdown', unlockAudio, { once: true });
function chime() {
  if (!audio) return;
  const now = audio.currentTime;
  [880, 1175, 1568].forEach((f, i) => {
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = f; o.type = 'sine';
    g.gain.setValueAtTime(0.0001, now + i * .18);
    g.gain.exponentialRampToValueAtTime(.35, now + i * .18 + .02);
    g.gain.exponentialRampToValueAtTime(.0001, now + i * .18 + .5);
    o.connect(g).connect(audio.destination); o.start(now + i * .18); o.stop(now + i * .18 + .55);
  });
}
async function notify(title, body, pinId) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return false;
  const opts = { body, tag: pinId ? 'pin-' + pinId : 'pinby', renotify: true, requireInteraction: !!pinId,
    vibrate: [300, 120, 300, 120, 300], icon: 'pinby-icono-192.png', badge: 'pinby-icono-192.png', data: { pin: pinId } };
  try {
    const reg = await navigator.serviceWorker?.ready;
    if (reg) { await reg.showNotification(title, opts); return true; }
  } catch {}
  try { new Notification(title, opts); return true; } catch { return false; }
}
let current = null;
function arrive(p, manual, silent) {
  if (p.repeat && !manual && !pending(p)) p.tasks.forEach(x => (x.done = false));
  const list = p.tasks.filter(x => !x.done);
  if (!list.length && !manual) return;
  current = p;
  $('arName').textContent = p.name;
  $('arTasks').innerHTML = p.tasks.map((x, i) => `<li><label><input type="checkbox" data-i="${i}" ${x.done ? 'checked' : ''}><span>${esc(x.t)}</span></label></li>`).join('');
  open('arrive');
  if (silent) return;
  chime();
  try { navigator.vibrate?.([400, 150, 400, 150, 400]); } catch {}
  notify(t.arrivedNotif(p.name), list.map(x => '☐ ' + x.t).join('\n'), p.id);
  p.lastFired = Date.now(); save();
}
$('arTasks').addEventListener('change', e => {
  const i = e.target.dataset.i; if (i == null || !current) return;
  current.tasks[+i].done = e.target.checked; save(); refresh();
});
$('arLater').addEventListener('click', () => close('arrive'));
$('arDone').addEventListener('click', () => {
  close('arrive');
  if (current && !pending(current)) toast(t.allDoneToast);
});
function openPin(id) {
  const p = state.pins.find(x => x.id === id); if (!p) return;
  current = p; arrive(p, true, true);
}
navigator.serviceWorker?.addEventListener('message', e => { if (e.data?.type === 'open-pin') openPin(e.data.pin); });
if (location.hash.startsWith('#pin-')) setTimeout(() => openPin(location.hash.slice(5)), 300);

// ---------- Test "did you get it?" ----------
async function runTest() {
  if ('Notification' in window && Notification.permission === 'default') await Notification.requestPermission();
  const sent = await notify(t.testNotif, t.testBody);
  $('testHelp').hidden = sent;
  document.querySelector('#test .row').hidden = !sent;
  open('test');
}
$('testYes').addEventListener('click', () => { state.testOk = true; save(); close('test'); });
$('testNo').addEventListener('click', () => { $('testHelp').hidden = false; document.querySelector('#test .row').hidden = true; });
$('testOk').addEventListener('click', () => { close('test'); document.querySelector('#test .row').hidden = false; $('testHelp').hidden = true; });

// ---------- Location watching (geofence) ----------
let gpsOk = null;
function check(pos) {
  for (const p of state.pins) {
    const d = dist(pos.lat, pos.lng, p.lat, p.lng);
    const slack = Math.min(pos.acc || 0, 60);
    if (!p.inside && d <= p.r + slack) {
      p.inside = true; save();
      const recent = p.lastFired && Date.now() - p.lastFired < 5 * 60 * 1000;
      if (!recent && (pending(p) || p.repeat)) arrive(p, false);
    } else if (p.inside && d > p.r * 1.5 + slack + 30) {
      p.inside = false; save();
    }
  }
}
let lastListDraw = 0;
function onPos(g) {
  me = { lat: g.coords.latitude, lng: g.coords.longitude, acc: g.coords.accuracy };
  gpsOk = true;
  if (!meMarker) meMarker = L.marker([me.lat, me.lng], { icon: meIcon, interactive: false, zIndexOffset: 1000 }).addTo(map);
  else meMarker.setLatLng([me.lat, me.lng]);
  if (!followed) { followed = true; map.setView([me.lat, me.lng], 16); }
  check(me);
  if (Date.now() - lastListDraw > 5000) { lastListDraw = Date.now(); drawList(); }
  drawStatus();
}
function onErr() { gpsOk = false; drawStatus(); }
let watchId = null;
function startWatch() {
  if (!navigator.geolocation || watchId != null) return;
  gpsOk = gpsOk ?? null; drawStatus();
  watchId = navigator.geolocation.watchPosition(onPos, onErr, { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 });
}
$('me').addEventListener('click', () => { if (me) map.setView([me.lat, me.lng], 16); else startWatch(); });

// Keep screen on so the browser keeps reading the GPS
let lock = null;
async function keepAwake() {
  try { if ('wakeLock' in navigator && !lock && document.visibilityState === 'visible') { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; drawStatus(); }); } } catch {}
  drawStatus();
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { keepAwake(); if (me) check(me); }
});

function drawStatus() {
  const s = $('status');
  const active = state.pins.filter(p => pending(p) || p.repeat).length;
  if (gpsOk === false) {
    s.className = 'off';
    s.innerHTML = `<span class="dot"></span><span>${esc(t.noGps)}</span><button id="stAct">${esc(t.activate)}</button>`;
    $('stAct').onclick = () => { if (watchId != null) navigator.geolocation.clearWatch(watchId); watchId = null; startWatch(); };
  } else if (gpsOk === null) {
    s.className = 'off';
    s.innerHTML = `<span class="dot"></span><span>${esc(t.gpsWait)}</span>`;
  } else {
    s.className = '';
    s.innerHTML = `<span class="dot"></span><span>${esc(t.watching(active))}${lock ? ' · ' + esc(t.screenOn) : ''}</span>`;
  }
  $('hint').hidden = state.pins.length > 0;
}

// ---------- Start ----------
async function begin() {
  close('welcome');
  state.started = true; save();
  unlockAudio();
  startWatch();
  keepAwake();
  if ('Notification' in window && Notification.permission === 'default') { try { await Notification.requestPermission(); } catch {} }
}
$('start').addEventListener('click', begin);
if (state.started) { close('welcome'); startWatch(); keepAwake(); }
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
refresh();
}
