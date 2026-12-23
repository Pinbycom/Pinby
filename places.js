// Place search near the person. Data: lugares/ (made by scripts/build-places.py from Overture Maps, open data).
// Everything typed here is matched on the phone: it forgives typos ("shooping", "quivox"), understands
// kinds of place ("gimnasio", "farmacia") and town names ("... villa allende"), and prefers what is closer.
const Places = (() => {
  const MAX_ROWS = 30000, MAX_KM = 25;
  const STOP = new Set('de del la las el los y en a al con por un una the of in at and to near cerca'.split(' '));
  // What people type -> kinds of place in the data
  const KINDS = [
    ['gym gimnasio gimnacio fitness crossfit pilates', 'gym fitness_studio sport_or_fitness_facility'],
    ['shopping mall centro_comercial', 'shopping_mall'],
    ['farmacia pharmacy drugstore', 'pharmacy_and_drug_store'],
    ['super supermercado supermarket mercado grocery almacen kiosco despensa', 'food_and_beverage_store convenience_store warehouse_club_store grocery_store supermarket'],
    ['restaurante restaurant restaurantes resto parrilla comida', 'restaurant casual_eatery'],
    ['pizzeria pizza hamburgueseria', 'pizzaria fast_food_restaurant casual_eatery'],
    ['cafe cafeteria coffee', 'cafe coffee_shop'],
    ['bar cerveceria pub', 'bar'],
    ['banco bank cajero atm', 'bank_or_credit_union atm'],
    ['hospital clinica sanatorio clinic', 'hospital health_care outpatient_care_facility'],
    ['dentista odontologo dentist', 'dental_clinic'],
    ['medico doctor consultorio', 'health_care specialized_health_care outpatient_care_facility'],
    ['escuela colegio school jardin', 'elementary_school high_school preschool place_of_learning education'],
    ['universidad facultad university college', 'college_university'],
    ['nafta estacion_de_servicio combustible gas fuel', 'gas_station'],
    ['hotel hostel alojamiento', 'hotel lodging private_lodging'],
    ['ferreteria hardware corralon', 'hardware_home_and_garden_store'],
    ['veterinaria vet mascotas pets', 'animal_or_pet_service animal_and_pet_store'],
    ['peluqueria barberia hairdresser barber estetica', 'personal_or_beauty_service'],
    ['taller mecanico gomeria mechanic', 'automotive_service vehicle_parts_store'],
    ['ropa indumentaria zapateria clothes', 'fashion_and_apparel_store'],
    ['libreria bookstore', 'books_music_and_video_store arts_crafts_and_hobby_store'],
    ['iglesia church parroquia', 'christian_place_of_worship'],
    ['plaza parque park', 'park'],
    ['inmobiliaria', 'real_estate_service'],
    ['abogado estudio_juridico lawyer', 'attorney_or_law_firm legal_service'],
    ['imprenta', 'printing_service'], ['floreria regaleria', 'flowers_and_gifts_store'], ['jugueteria', 'toys_and_games_store']
  ];

  const plain = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’`´]/g, '');
  const words = s => plain(s).match(/[\p{L}\p{N}]+/gu) || [];
  // Same sound, same key: "qivox" = "quivox", "shooping" = "shopping", "goycochea" ~ "goicoechea"
  const fold = w => /^\d+$/.test(w) ? w : w.replace(/qu?(?=[ei])|[cq](?![eih])/g, 'k').replace(/c(?=[ei])|z/g, 's').replace(/ll/g, 'y')
    .replace(/v/g, 'b').replace(/(?<![cs])h/g, '').replace(/y(?![aeiou])/g, 'i').replace(/([^o])\1+/g, '$1');
  const kindOf = new Map();
  for (const [said, cats] of KINDS) for (const s of said.split(' ')) kindOf.set(fold(s.replace(/_/g, '')), new Set(cats.split(' ')));

  // Edits between two words (a swap of neighbours counts as one); stops at max
  function edits(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let p2 = null, p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const c = [i]; let low = i;
      for (let j = 1; j <= b.length; j++) {
        c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
        if (c[j] < low) low = c[j];
      }
      if (low > max) return max + 1;
      p2 = p; p = c;
    }
    return p[b.length];
  }
  // How well a typed word fits a word of the place, 0 to 1
  function fit(q, w) {
    if (q === w) return 1;
    if (/^\d/.test(q)) return 0;
    if (q.length > 1 && w.startsWith(q)) return Math.max(.8, .97 - (w.length - q.length) * .02);
    if (q.length < 4 || w.length < 4) return 0;
    const max = q.length < 7 ? 1 : 2, e = edits(q, w, max);
    if (e <= max) return (q[0] === w[0] ? .85 : .7) - (e - 1) * .12 - (q.length < 5 ? .1 : 0);
    // Typo in a word still being typed
    return q.length > 5 && w.length > q.length && edits(q, w.slice(0, q.length), 1) <= 1 ? .68 : 0;
  }

  const km = (a, b, c, d) => {
    const r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(x));
  };

  // ---------- Data ----------
  let base = '', index = null;
  const zones = new Map(); // key -> promise of rows
  const getJson = async u => { const r = await fetch(base + 'lugares/' + u); if (!r.ok) throw new Error(u); return r.json(); };
  function loadIndex() {
    return index || (index = getJson('index.json').then(ix => {
      ix.list = Object.keys(ix.zones).map(k => {
        let [s, w, z] = ix.root;
        for (const c of k) { z /= 2; if (c & 2) s += z; if (c & 1) w += z; }
        return { k, s, w, z, n: ix.zones[k] };
      });
      return ix;
    }).catch(e => { index = null; throw e; }));
  }
  const row = (name, addr, town, cat, lat, lng, conf) => ({ name, addr, town, cat, lat, lng, conf,
    n: words(name).map(fold), a: words(addr).map(fold), t: words(town).map(fold) });
  function loadZone(k) {
    if (!zones.has(k)) zones.set(k, getJson(k + '.json').then(z => z.p.map(p => row(p[0], p[2], z.l[p[3]], z.c[p[1]], p[4], p[5], p[6])))
      .catch(e => { zones.delete(k); throw e; }));
    return zones.get(k);
  }
  async function around(lat, lng) {
    const ix = await loadIndex(), clamp = (v, a, b) => Math.min(Math.max(v, a), b);
    const near = ix.list.map(z => ({ ...z, d: km(lat, lng, clamp(lat, z.s, z.s + z.z), clamp(lng, z.w, z.w + z.z)) }))
      .filter(z => z.d <= MAX_KM).sort((a, b) => a.d - b.d);
    const pick = []; let n = 0;
    for (const z of near) { if (n && n + z.n > MAX_ROWS) break; pick.push(z.k); n += z.n; }
    const got = await Promise.allSettled(pick.map(loadZone));
    if (got.length && got.every(g => g.status === 'rejected')) throw got[0].reason;
    return got.flatMap(g => g.value || []);
  }

  // ---------- Matching ----------
  // Town named in the search ("zoom villa allende"): it says where to look, it is not part of the place's name
  function findTown(ws, towns) {
    for (let len = Math.min(4, ws.length - 1); len > 0; len--) for (let i = ws.length - len; i >= 0; i--) {
      const key = ws.slice(i, i + len).join(' ');
      if (!Object.hasOwn(towns, key)) continue;
      const rest = ws.filter((w, j) => (j < i || j >= i + len) && !STOP.has(w));
      if (rest.some(w => w.length > 2 && !/^\d/.test(w))) return { rest, words: ws.slice(i, i + len), at: towns[key] };
    }
    return null;
  }
  function parse(q, towns) {
    const ws = words(q), town = findTown(ws, towns || {});
    let core = town ? town.rest : ws.filter(w => !STOP.has(w));
    if (!core.length) core = ws;
    return { core: core.map(fold).filter(Boolean), hint: town ? town.words.map(fold) : [], at: town ? town.at : [], full: core.map(fold).join('') };
  }
  // Returns 0 (no match) to about 1.2
  function score(p, x, memo, hintWeight = .12) {
    const cached = (q, w) => { const m = memo.get(q) || memo.set(q, new Map()).get(q); let v = m.get(w); if (v === undefined) m.set(w, v = fit(q, w)); return v; };
    const best = (q, list) => { let b = 0; for (const w of list) { const f = cached(q, w); if (f > b) b = f; } return b; };
    let sum = 0, all = 0, inName = 0;
    for (const q of x.core) {
      const kinds = kindOf.get(q), name = best(q, p.n), len = Math.max(2, q.length);
      const f = Math.max(name, kinds && kinds.has(p.cat) ? .92 : 0, best(q, p.a) * .75, best(q, p.t) * .5);
      all += len; sum += f * len; if (name > .6) inName += len;
    }
    let s = sum / all;
    // Written together or apart: "mc donalds" = "McDonald's"
    const joined = p.n.join('');
    if (x.full.length > 3 && joined.startsWith(x.full)) { s = Math.max(s, .97); inName = all; }
    if (s < .6) return 0;
    if (x.hint.length) s += hintWeight * x.hint.filter(h => p.n.includes(h) || p.a.includes(h) || p.t.includes(h)).length / x.hint.length;
    if (inName) s += .08 * Math.min(1, inName / Math.max(1, joined.length)); // closer to the whole name
    return s;
  }
  const rank = (s, d, conf) => s * 100 - 12 * Math.log10(1 + d) + (conf || 5) * .4;

  function same(a, b) {
    const d = km(a.lat, a.lng, b.lat, b.lng);
    if (d > 3) return false;
    // Same street and number, and a name in common: one source has it on the wrong spot
    const num = l => l.filter(w => /^\d{2,}$/.test(w)), long = l => l.filter(w => w.length > 3 && !/^\d/.test(w));
    if (num(a.a).some(w => num(b.a).includes(w)) && long(a.a).some(w => long(b.a).includes(w))
      && long(a.n).filter(w => b.n.includes(w)).length >= Math.min(2, long(a.n).length, long(b.n).length) && long(a.n).length && long(b.n).length) return true;
    if (d > 1) return false;
    const x = a.n.join(''), y = b.n.join('');
    return x === y || (d < .15 && x.length > 3 && y.length > 3 && (x.includes(y) || y.includes(x)));
  }
  function top(list, limit) {
    const out = [];
    // Online services also send loose guesses: leave them out once something really matches
    if (list.some(p => p.s >= .9)) list = list.filter(p => p.s !== 0);
    for (const p of list.sort((a, b) => b.r - a.r)) {
      const i = out.findIndex(o => same(o, p));
      if (i < 0) { if (out.length < limit) out.push(p); }
      // The alert rings at this point, so keep the position of the most trusted copy
      else if ((p.conf || 0) > (out[i].conf || 0)) out[i] = { ...out[i], lat: p.lat, lng: p.lng, conf: p.conf };
    }
    return out;
  }

  // Search the downloaded data. from = where the person is
  async function local(q, from) {
    const ix = await loadIndex(), x = parse(q, ix.towns);
    let rows = await around(from.lat, from.lng);
    // A town that is not close by: look there too
    const there = x.at.map(([lat, lng]) => ({ lat, lng, d: km(from.lat, from.lng, lat, lng) })).sort((a, b) => a.d - b.d)[0];
    const away = there && there.d > MAX_KM / 2 ? there : null;
    if (away) rows = rows.concat(await around(away.lat, away.lng).catch(() => []));
    const memo = new Map(), out = [];
    for (const p of new Set(rows)) {
      const s = score(p, x, memo, away ? .3 : .12); if (!s) continue;
      const d = km(from.lat, from.lng, p.lat, p.lng), there = away ? km(away.lat, away.lng, p.lat, p.lng) : d;
      // In a far town, count from its centre, but a street of the same name close by still wins
      const r = there < d ? rank(s, there, p.conf) - 6 * Math.log10(1 + d) : rank(s, d, p.conf);
      out.push({ ...p, s, r });
    }
    // With good matches around, drop the ones that only look alike
    const good = Math.max(0, ...out.map(p => p.s)) - .17;
    return top(out.filter(p => p.s >= good), 20).map(p => {
      // A more trusted copy of the same place may have another name ("VAS" / "Villa Allende Shopping")
      let best = p;
      for (const o of rows) if ((o.conf || 0) > (best.conf || 0) && Math.abs(o.lat - p.lat) < .03 && same(p, o)) best = o;
      return best === p ? p : { ...p, lat: best.lat, lng: best.lng, conf: best.conf };
    });
  }
  // Results of an online search service, put on the same scale
  async function online(q, from, items) {
    const x = parse(q, (await loadIndex().catch(() => ({}))).towns), memo = new Map();
    return items.map(i => {
      const p = row(i.name, i.addr, i.town, '', i.lat, i.lng);
      const s = score(p, x, memo);
      return { ...p, s, r: rank(Math.max(.6, s), km(from.lat, from.lng, i.lat, i.lng)) };
    });
  }
  async function nearby(from, limit = 6) {
    const rows = await around(from.lat, from.lng);
    return top(rows.filter(p => p.conf >= 8).map(p => ({ ...p, r: -km(from.lat, from.lng, p.lat, p.lng) })).filter(p => p.r > -1), limit);
  }
  return { local, online, nearby, top, setBase: b => { base = b; }, _: { fold, fit, parse } };
})();
if (typeof module !== 'undefined') module.exports = Places;
