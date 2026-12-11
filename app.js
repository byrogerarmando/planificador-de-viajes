(() => {
  'use strict';

  /* =================================================================
     Configuración
     ================================================================= */
  const STORE_KEY = 'viajes2027:v2';
  const YEAR = Number(window.SEED.year) || new Date().getFullYear(); // el año que se planifica
  const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const MONTHS_LONG = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const CITY = { CUM: 'Cumaná', CCS: 'Caracas', BOG: 'Bogotá', ARP: 'Isla de Arapo', MRD: 'Mérida', MAR: 'Maracaibo', PMV: 'Margarita', BLA: 'Barcelona', VLN: 'Valencia', MDE: 'Medellín', CTG: 'Cartagena' };
  const CURRENCIES = { '': 'Solo dólares', VES: 'Bolívar (BCV, Binance, Zelle)', COP: 'Peso colombiano (COP)', EUR: 'Euro (EUR)', MXN: 'Peso mexicano (MXN)', PEN: 'Sol peruano (PEN)', BRL: 'Real brasileño (BRL)', CLP: 'Peso chileno (CLP)', ARS: 'Peso argentino (ARS)', DOP: 'Peso dominicano (DOP)', PAB: 'Balboa (PAB)' };
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const THEMES = {
    playa: { label: 'Playa', mode: 'light', icon: 'sun' },
    colombia: { label: 'Colombia', mode: 'light', icon: 'coffee' },
    concierto: { label: 'Concierto', mode: 'dark', icon: 'music' },
    gala: { label: 'Gala', mode: 'dark', icon: 'star' },
    ciudad: { label: 'Ciudad', mode: 'light', icon: 'building' },
    montana: { label: 'Montaña', mode: 'light', icon: 'mountain' },
    escapada: { label: 'Escapada', mode: 'light', icon: 'heart' },
    carretera: { label: 'Carretera', mode: 'light', icon: 'car' },
    clasico: { label: 'Clásico', mode: 'light', icon: 'plane' }
  };

  const CATS = {
    transporte: { label: 'Transporte', icon: 'bus' },
    vuelo: { label: 'Vuelo', icon: 'plane' },
    alojamiento: { label: 'Alojamiento', icon: 'bed' },
    comida: { label: 'Comida', icon: 'utensils' },
    entradas: { label: 'Entradas', icon: 'ticket' },
    actividades: { label: 'Paseos', icon: 'bag' },
    conectividad: { label: 'Internet', icon: 'wifi' },
    otros: { label: 'Otros', icon: 'sparkles' }
  };

  // Pendientes por fase: antes de salir, durante el viaje y al volver
  const PHASES = [['antes', 'Antes', 'plane'], ['durante', 'Durante', 'pin'], ['despues', 'Después', 'home']];
  const SUGGESTIONS = {
    antes: {
      base: ['Cédula', 'Cargadores y power bank', 'Medicinas básicas', 'Efectivo en dólares', 'Avisar en casa'],
      playa: ['Protector solar', 'Trajes de baño', 'Lentes de sol', 'Toallas', 'Cava con hielo y agua', 'Bolsa impermeable para el teléfono', 'Confirmar el peñero'],
      concierto: ['Comprar entradas', 'Entradas descargadas en el teléfono', 'Outfit del concierto', 'Dónde dormir en Caracas', 'Plan de regreso después del concierto'],
      gala: ['Comprar entradas', 'Entradas descargadas en el teléfono', 'Outfit elegante', 'Dónde dormir en Caracas', 'Plan de regreso después del concierto'],
      colombia: ['Pasaporte vigente (mínimo 6 meses)', 'Check-Mig de entrada · llenarlo 72 h antes del vuelo (gratis, en línea)', 'Seguro de viaje / asistencia médica', 'Avisar al banco y activar las tarjetas para el exterior', 'Cambiar dólares en efectivo', 'Confirmar el Airbnb', 'Comprar las eSIMs', 'Copias digitales de pasaporte y reservas en la nube', 'Mapas offline de Bogotá descargados', 'Botiquín básico y medicamentos personales', 'Chaqueta para el frío de Bogotá'],
      ciudad: ['Reservas confirmadas', 'Zapatos cómodos', 'Lista de sitios para comer'],
      montana: ['Abrigo', 'Zapatos de montaña', 'Repelente', 'Linterna'],
      escapada: ['Reserva confirmada', 'Una sorpresa', 'Playlist del viaje'],
      carretera: ['Revisar el carro', 'Gasolina', 'Playlist del viaje', 'Snacks para el camino'],
      clasico: ['Reservas confirmadas', 'Boletos descargados']
    },
    durante: {
      base: ['Anotar los gastos de cada día', 'Subir las fotos del día al álbum', 'Guardar los lugares que visitamos'],
      playa: ['Reaplicar protector solar', 'Volver antes del último peñero'],
      concierto: ['Cargar el teléfono antes de salir', 'Acordar un punto de encuentro por si nos separamos'],
      gala: ['Cargar el teléfono antes de salir', 'Acordar un punto de encuentro por si nos separamos'],
      colombia: ['Activar las eSIMs al aterrizar', 'Recargar la tarjeta de transporte (TuLlave)', 'Check-Mig de salida · 72 h antes del vuelo de regreso', 'Reconfirmar el vuelo de regreso y hacer el check-in online', 'Confirmar la hora de salida con el anfitrión']
    },
    despues: {
      base: ['Escribir el diario del viaje', 'Calificar el viaje', 'Respaldar fotos y videos', 'Revisar los cargos de las tarjetas'],
      colombia: ['Avisar al banco del regreso', 'Cambiar los pesos que sobraron', 'Cerrar el balance de lo que gastamos']
    }
  };
  // Ideas sacadas de nuestro plan de Colombia 2026 (costo aproximado por persona)
  const IDEAS = {
    colombia: [
      ['Monserrate', 'actividades', 23], ['Museo del Oro', 'entradas', 14], ['Plaza de Bolívar', 'actividades', 0], ['Catedral Primada', 'actividades', 0],
      ['El Chorro de Quevedo', 'actividades', 25], ['Museo de Bogotá', 'entradas', 0], ['Museo Botero', 'entradas', 0], ['Museo Miguel Urrutia', 'entradas', 0],
      ['Biblioteca Luis Ángel Arango', 'actividades', 0], ['Jardín Botánico José Celestino Mutis', 'entradas', 25], ['Parque Simón Bolívar', 'actividades', 0],
      ['Snack en la Zona G', 'comida', 20], ['Juan Valdez 1959', 'comida', 8], ['Teddy Café', 'comida', 15], ['Cena de despedida', 'comida', 22]
    ]
  };

  const TABS = [
    ['itinerario', 'Itinerario', 'route'],
    ['gastos', 'Gastos', 'wallet'],
    ['pendientes', 'Pendientes', 'list'],
    ['album', 'Recuerdos', 'image']
  ];

  /* =================================================================
     Iconos de línea
     ================================================================= */
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    map: '<path d="M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    calPlus: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    wallet: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 15h2"/><path d="M6 6V5a2 2 0 0 1 2-2h9"/>',
    piggy: '<path d="M19 11c0-3.3-3.1-6-7-6-1.5 0-2.9.4-4 1.1L5 5v3.3A5.6 5.6 0 0 0 4 11H2v3h2.3c.6 1.3 1.6 2.4 2.7 3.1V20h3v-2h4v2h3v-2.9c1.2-.9 2-2.3 2-3.1h1v-3z"/><circle cx="15" cy="10" r=".6"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    arrowR: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowU: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    arrowL: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    arrowUR: '<path d="M7 17 17 7M8 7h9v9"/>',
    swap: '<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
    chevR: '<path d="m9 6 6 6-6 6"/>',
    chevL: '<path d="m15 6-6 6 6 6"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
    heart: '<path d="M12 20s-7.5-4.6-9-9.5C2 7 4.3 4.5 7.2 4.5c2 0 3.6 1.2 4.8 3 1.2-1.8 2.8-3 4.8-3C19.7 4.5 22 7 21 10.5 19.5 15.4 12 20 12 20z"/>',
    plane: '<path d="M10.5 13.5 4 11l1.5-1.5 7 1L17 6c1-1 2.6-1.4 3.2-.8.6.6.2 2.2-.8 3.2l-4.5 4.5 1 7L14.5 21.5 12 15l-3 3v2.5L7.5 22l-1-3.5L3 17.5 4.5 16H7l3-3z"/>',
    bus: '<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M8 18v3M16 18v3"/><circle cx="8" cy="14.5" r=".6"/><circle cx="16" cy="14.5" r=".6"/>',
    bed: '<path d="M3 19V6M3 13h18v6M21 13a4 4 0 0 0-4-4h-6v4"/><circle cx="7" cy="10" r="2"/>',
    utensils: '<path d="M6 3v8a2 2 0 0 0 2 2v8M10 3v8a2 2 0 0 1-2 2M8 3v6"/><path d="M18 21V3c-2 1-3.5 4-3.5 7.5H18"/>',
    ticket: '<path d="M3 7.5h18V10a2 2 0 0 0 0 4v2.5H3V14a2 2 0 0 0 0-4z"/><path d="M14.5 7.5v9" stroke-dasharray="2 2.2"/>',
    sparkles: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r=".7"/>',
    bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    download: '<path d="M12 4v11M7 10.5l5 5 5-5M4 20h16"/>',
    upload: '<path d="M12 16V5M7 9.5l5-5 5 5M4 20h16"/>',
    share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
    route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H16"/>',
    list: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="m3.5 6 1.5 1.5L7.5 5M3.5 12l1.5 1.5 2.5-2.5M3.5 18l1.5 1.5 2.5-2.5"/>',
    note: '<path d="M5 3h10l4 4v14H5z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    play: '<path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    cloud: '<path d="M7 18a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8z"/>',
    cloudSun: '<path d="M12 2v2M4.9 4.9l1.4 1.4M2 12h2M19.1 4.9l-1.4 1.4"/><path d="M15.5 9.5a4 4 0 0 0-7.3 1.6"/><path d="M9 21a4 4 0 1 1 .8-7.9A5 5 0 0 1 19 15a3 3 0 0 1-1 6z"/>',
    rain: '<path d="M7 15a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 7a4 4 0 0 1-1 8z"/><path d="M8 19l-1 2M12 19l-1 2M16 19l-1 2"/>',
    storm: '<path d="M7 15a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 7a4 4 0 0 1-1 8"/><path d="m13 12-3 5h4l-3 5"/>',
    coffee: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3"/>',
    building: '<path d="M4 21V5l8-2v18M12 8h8v13M2 21h20M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2"/>',
    mountain: '<path d="m3 20 6.5-11 4 6 2.5-3.5L21 20z"/><path d="m8 11.5 1.5 1.5 1.5-1.5"/>',
    car: '<path d="M5 17h14v-4l-2-5H7l-2 5z"/><circle cx="8" cy="17" r="2"/><circle cx="16" cy="17" r="2"/><path d="M5 13h14"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    coins: '<ellipse cx="9" cy="7" rx="6" ry="3"/><path d="M3 7v4c0 1.7 2.7 3 6 3s6-1.3 6-3V7"/><path d="M9 14v3c0 1.7 2.7 3 6 3s6-1.3 6-3v-4c0-1.6-2.4-2.9-5.5-3"/>'
  };
  const icon = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS.sparkles}</svg>`;

  /* =================================================================
     Estado (localStorage) — las fotos viven aparte en IndexedDB
     ================================================================= */
  const $app = document.getElementById('app');
  const $nav = document.getElementById('nav');
  const $modal = document.getElementById('modal');
  const $toast = document.getElementById('toast');
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const OLD_COVER = /^assets\/img\/(arapo|bogota|caracas-noche|caracas-atardecer|playa-piscina)\.jpg$/;

  function defaultCover(id) {
    const s = window.SEED.trips.find((x) => x.id === id);
    return s ? s.cover : '';
  }

  function normalizeTrip(t) {
    const seed = window.SEED.trips.find((x) => x.id === t.id) || {};
    let items = Array.isArray(t.items) ? t.items : [];
    if (!Array.isArray(t.costs)) {
      // Versión anterior: los costos vivían mezclados con el itinerario. Pasan a Gastos.
      t.costs = items.filter((i) => Number(i.amount) > 0).map((i) => {
        const s = (seed.costs || []).find((c) => c.id === i.id);
        return { id: i.id, title: i.title, amount: Number(i.amount), cat: i.cat, paid: !!i.paid, due: s ? s.due || '' : '', note: i.note || '', link: i.link || '' };
      });
      items = items.filter((i) => !(Number(i.amount) > 0));
    }
    t.items = items.map((i) => ({ id: i.id || uid(), title: i.title || '', cat: i.cat || 'otros', date: i.date || null, time: i.time || '', note: i.note || '', link: i.link || '', done: !!i.done }));
    t.costs.forEach((c) => {
      c.id = c.id || uid(); c.title = c.title || ''; c.amount = Math.max(0, Number(c.amount) || 0);
      c.cat = CATS[c.cat] ? c.cat : 'otros'; c.paid = !!c.paid; c.due = c.due || ''; c.note = c.note || ''; c.link = c.link || '';
      if (c.pocket === undefined) { const sc = (seed.costs || []).find((x) => x.id === c.id); c.pocket = !!(sc && sc.pocket); }
      // Pago repartido en varios meses: cada cuota tiene su mes, su monto y su check
      if (Array.isArray(c.parts) && c.parts.length > 1) {
        c.parts = c.parts.filter((x) => x && x.due).map((x) => ({ id: x.id || uid(), due: x.due, amount: Math.max(0, Number(x.amount) || 0), paid: !!x.paid })).sort((a, b) => a.due.localeCompare(b.due));
        c.amount = Math.round(c.parts.reduce((a, x) => a + x.amount, 0) * 100) / 100;
        c.paid = c.parts.every((x) => x.paid);
        c.due = c.parts[0] ? c.parts[0].due : '';
      } else delete c.parts;
    });
    t.checklist = Array.isArray(t.checklist) ? t.checklist : [];
    t.checklist.forEach((c) => { c.who = c.who || ''; c.when = c.when || ''; c.done = !!c.done; c.phase = PHASES.some(([k]) => k === c.phase) ? c.phase : 'antes'; });
    t.spend = Array.isArray(t.spend) ? t.spend : []; // lo que gastamos allá, día por día
    if (!Array.isArray(t.ideas)) t.ideas = (IDEAS[t.id] || []).map(([title, cat, cost]) => ({ id: uid(), title, cat, cost }));
    t.memory = Object.assign({ rating: 0, diary: '', places: [], photos: [] }, t.memory || {});
    t.memory.places = t.memory.places.map((p) => (typeof p === 'string' ? { id: uid(), name: p } : p));
    t.theme = THEMES[t.theme] ? t.theme : 'clasico';
    t.notes = t.notes || '';
    t.cover = t.cover || '';
    if (OLD_COVER.test(t.cover)) t.cover = defaultCover(t.id); // fotos de la versión anterior
    t.song = t.song || '';
    if (t.currency === undefined) t.currency = (window.SEED.trips.find((x) => x.id === t.id) || {}).currency || '';
    return t;
  }

  function seedState() {
    const s = clone(window.SEED);
    s.trips.forEach(normalizeTrip);
    return s;
  }

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY));
      if (s && Array.isArray(s.trips)) {
        s.trips.forEach(normalizeTrip);
        s.home = s.home || window.SEED.home;
        if (s.home && !s.home.code && window.SEED.home && s.home.name === window.SEED.home.name) s.home.code = window.SEED.home.code || '';
        if (!s.couple || s.couple === 'Tú & yo') s.couple = window.SEED.couple;
        if (!s.avatars) s.avatars = window.SEED.avatars;
        if ((s.v || 0) < 6) { // los viajes por Venezuela muestran las tasas en bolívares
          s.trips.forEach((t) => { const sd = window.SEED.trips.find((x) => x.id === t.id); if (sd && sd.currency && !t.currency) t.currency = sd.currency; });
          s.v = 6;
        }
        return s;
      }
    } catch (e) { /* datos dañados: volvemos al plan original */ }
    return seedState();
  }

  let state = load();
  save(); // deja guardada la migración de versiones anteriores

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
      markDirty();
      return true;
    } catch (e) {
      toast('No se pudo guardar. Descarga una copia de seguridad.');
      return false;
    }
  }

  const findTrip = (id) => state.trips.find((t) => t.id === id);

  /* ---------- IndexedDB para fotos ---------- */
  let dbPromise;
  function db() {
    return dbPromise || (dbPromise = new Promise((res, rej) => {
      const r = indexedDB.open('viajes2027', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' });
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    }));
  }
  async function tx(mode, fn) {
    const d = await db();
    return new Promise((res, rej) => {
      const t = d.transaction('photos', mode);
      const req = fn(t.objectStore('photos'));
      t.oncomplete = () => res(req && req.result);
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error);
    });
  }
  const idbPut = (o) => tx('readwrite', (s) => s.put(o));
  const idbGet = (id) => tx('readonly', (s) => s.get(id));
  const idbDel = (id) => tx('readwrite', (s) => s.delete(id));
  const idbAll = () => tx('readonly', (s) => s.getAll());
  const idbClear = () => tx('readwrite', (s) => s.clear());

  const urlCache = new Map();
  async function photoURL(id, size = 'thumb') {
    const key = id + ':' + size;
    if (urlCache.has(key)) return urlCache.get(key);
    try {
      let rec = await idbGet(id);
      if (!rec || !rec[size]) {
        // Foto subida desde el otro teléfono: se descarga una vez y queda guardada aquí
        const blob = await fetchRemotePhoto(id, size);
        if (blob) { rec = Object.assign(rec || { id, created: Date.now() }, { [size]: blob }); await idbPut(rec); }
      }
      if (!rec) return '';
      const b = rec[size] || rec.full || rec.thumb;
      if (!b) return '';
      const url = URL.createObjectURL(b);
      urlCache.set(key, url);
      return url;
    } catch (e) { return ''; }
  }
  function forgetURL(id) {
    ['thumb', 'full'].forEach((s) => {
      const k = id + ':' + s;
      if (urlCache.has(k)) { URL.revokeObjectURL(urlCache.get(k)); urlCache.delete(k); }
    });
  }
  async function hydrate(root) {
    const imgs = root.querySelectorAll('img[data-photo]');
    await Promise.all([...imgs].map(async (img) => {
      const url = await photoURL(img.dataset.photo, img.dataset.size || 'thumb');
      if (url) img.src = url;
    }));
  }

  // Las fotos aparecen con un fundido suave cuando terminan de cargar
  document.addEventListener('load', (e) => { if (e.target.classList && e.target.classList.contains('cv')) e.target.classList.add('ok'); }, true);
  document.addEventListener('error', (e) => { if (e.target.classList && e.target.classList.contains('cv')) e.target.style.visibility = 'hidden'; }, true);

  /* =================================================================
     Utilidades
     ================================================================= */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = new Intl.NumberFormat('es-VE', { maximumFractionDigits: 2 });
  const nf0 = new Intl.NumberFormat('es-VE', { maximumFractionDigits: 0 });
  const nf2 = new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money = (n) => { n = Number(n) || 0; if (n < 0) return '−' + money(-n); return '$' + (Number.isInteger(n) ? nf.format(n) : nf2.format(n)); };
  const compact = (n) => (n < 0 ? '−' + compact(-n) : n >= 1000 ? '$' + nf.format(Math.round(n / 100) / 10) + 'k' : money(Math.round(n)));
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;

  function parseD(s) {
    if (!s) return null;
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function today() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const daysBetween = (a, b) => Math.round((b - a) / 86400000);
  const fmtShort = (d) => `${d.getDate()} ${MONTHS[d.getMonth()]}`;

  function tripRange(t) {
    const s = parseD(t.start);
    if (!s) return { s: null, e: null, tbd: true };
    const e = parseD(t.end) || s;
    return { s, e: e < s ? s : e, tbd: false };
  }
  const tripDays = (t) => { const r = tripRange(t); return r.tbd ? 0 : daysBetween(r.s, r.e) + 1; };
  function sortKey(t) {
    const r = tripRange(t);
    if (!r.tbd) return r.s.getTime();
    if (t.month) return new Date(YEAR, t.month - 1, 28).getTime();
    return Infinity;
  }
  const sortedTrips = () => [...state.trips].sort((a, b) => sortKey(a) - sortKey(b));

  function status(t) {
    const r = tripRange(t);
    const now = today();
    if (r.tbd) return { key: 'tbd', label: t.month ? `${cap(MONTHS_LONG[t.month - 1])}, fecha por definir` : 'Fecha por definir' };
    if (now > r.e) return { key: 'done', label: 'Vivido' };
    if (now >= r.s) return { key: 'now', label: '¡Estamos aquí!', day: daysBetween(r.s, now) + 1 };
    const d = daysBetween(now, r.s);
    return { key: 'soon', days: d, label: d === 1 ? '¡Mañana!' : `En ${d} días` };
  }

  function dateText(t) {
    const r = tripRange(t);
    if (r.tbd) return t.month ? `${cap(MONTHS_LONG[t.month - 1])} ${YEAR}` : 'Fecha por definir';
    if (+r.s === +r.e) return `${fmtShort(r.s)} ${r.s.getFullYear()}`;
    return `${fmtShort(r.s)} – ${fmtShort(r.e)}`;
  }

  const total = (t) => t.costs.reduce((a, c) => a + c.amount, 0);
  // Los pagos de un gasto: uno solo, o sus cuotas
  const pays = (c) => (c.parts && c.parts.length > 1 ? c.parts.map((x, i) => Object.assign({ n: i + 1, of: c.parts.length }, x)) : [{ id: c.id, due: c.due, amount: c.amount, paid: c.paid }]);
  const paidTotal = (t) => t.costs.reduce((a, c) => a + pays(c).reduce((x, p) => x + (p.paid ? p.amount : 0), 0), 0);
  const dueTotal = (c) => pays(c).reduce((x, p) => x + (p.paid ? 0 : p.amount), 0);

  // Portadas: cada foto incluida existe en versiones -p (vertical), -l (horizontal), -m (tarjeta) y -s (miniatura)
  const POS_RE = /^\d{1,3}% \d{1,3}%$/;
  const posOf = (t) => (t && t.coverPos && POS_RE.test(t.coverPos) ? t.coverPos : '');
  function coverHTML(t, kind = 'card', extra = '') {
    if (!t.cover) return `<div class="fallback">${icon(THEMES[t.theme].icon)}</div>`;
    if (posOf(t)) extra += ` style="object-position:${posOf(t)}"`;
    if (t.cover.startsWith('idb:')) return `<img class="cv" data-photo="${esc(t.cover.slice(4))}" data-size="${kind === 'thumb' ? 'thumb' : 'full'}" alt="" ${extra}>`;
    const b = esc(t.cover);
    if (kind === 'hero') return `<picture><source media="(min-width: 760px)" srcset="${b}-l.jpg"><img class="cv" src="${b}-p.jpg" alt="" decoding="async" fetchpriority="high" ${extra}></picture>`;
    if (kind === 'thumb') return `<img class="cv" src="${b}-s.jpg" alt="" loading="lazy" decoding="async" ${extra}>`;
    return `<img class="cv" src="${b}-m.jpg" srcset="${b}-m.jpg 1200w, ${b}-l.jpg 2400w" sizes="(min-width: 760px) 50vw, 100vw" alt="" loading="lazy" decoding="async" ${extra}>`;
  }
  async function coverURL(t, size = 'thumb') {
    if (!t.cover) return '';
    if (t.cover.startsWith('idb:')) return photoURL(t.cover.slice(4), size);
    return `${t.cover}-${size === 'thumb' ? 's' : 'm'}.jpg`;
  }
  function initials() {
    const parts = (state.couple || 'Tú & yo').split(/\s*[&+,]\s*|\s+y\s+/i).filter(Boolean);
    return [(parts[0] || 'T').trim().charAt(0).toUpperCase(), (parts[1] || 'Y').trim().charAt(0).toUpperCase()];
  }

  // Borrar un viaje se puede deshacer durante unos segundos; las fotos se borran del todo después
  let lastDeleted = null;
  function deleteTrip(t) {
    if (lastDeleted) purgeDeleted();
    const i = state.trips.indexOf(t);
    state.trips.splice(i, 1);
    lastDeleted = { t, i, timer: setTimeout(purgeDeleted, 8000) };
    save(); closeSheet();
    if (!state.trips.length) tripsEditing = false;
    if (parseRoute().view !== 'viajes') location.hash = '#/viajes'; else render();
    $toast.innerHTML = `<span>Eliminaste “${esc(t.name)}”</span><button data-action="undo-del">Deshacer</button>`;
    $toast.classList.add('show', 'act');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => $toast.classList.remove('show', 'act'), 8000);
  }
  function purgeDeleted() {
    if (!lastDeleted) return;
    const { t, timer } = lastDeleted;
    clearTimeout(timer);
    lastDeleted = null;
    if (state.trips.includes(t)) return;
    for (const p of t.memory.photos) { idbDel(p.id); forgetURL(p.id); }
    if (t.cover.startsWith('idb:')) idbDel(t.cover.slice(4));
  }
  function undoDelete() {
    if (!lastDeleted) return;
    const { t, i, timer } = lastDeleted;
    clearTimeout(timer);
    lastDeleted = null;
    state.trips.splice(Math.min(i, state.trips.length), 0, t);
    save(); render();
    toast(`“${t.name}” está de vuelta`);
  }

  function toast(msg) {
    $toast.classList.remove('act');
    $toast.textContent = msg;
    $toast.classList.add('show');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => $toast.classList.remove('show'), 2600);
  }

  // Animación escalonada de entrada
  const rv = (i = 0) => (i ? `rv" style="--d:${Math.min(i, 8) * 70}ms` : 'rv');

  /* =================================================================
     Router
     ================================================================= */
  function parseRoute() {
    const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
    if (p[0] === 'viaje' && findTrip(p[1])) {
      const tab = TABS.some(([k]) => k === p[2]) ? p[2] : 'itinerario';
      return { view: 'trip', id: p[1], tab, key: 'trip:' + p[1] };
    }
    if (p[0] === 'calendario') {
      const month = /^\d{4}-\d{2}$/.test(p[1] || '') && monthKeys().includes(p[1]) ? p[1] : defaultCalMonth();
      return { view: 'calendario', month, key: 'calendario' };
    }
    if (['viajes', 'album', 'mapa', 'finanzas'].includes(p[0])) return { view: p[0], key: p[0] };
    return { view: 'home', key: 'home' };
  }

  let maps = [];
  let afterRender = [];
  let lastKey = '';
  let observer = null;
  let popId = null;
  const later = (fn) => afterRender.push(fn);

  function render() {
    const r = parseRoute();
    if (r.view !== 'viajes') tripsEditing = false;
    const y = window.scrollY;
    maps.forEach((m) => m.remove());
    maps = [];
    afterRender = [];

    const trip = r.view === 'trip' ? findTrip(r.id) : null;
    const theme = trip ? trip.theme : 'clasico';
    document.body.dataset.theme = theme;
    document.body.dataset.mode = THEMES[theme].mode;
    document.body.classList.add('glass');
    document.querySelector('meta[name="theme-color"]').setAttribute('content', THEMES[theme].mode === 'dark' ? '#0a0b10' : '#16242e');

    // La foto de fondo de cada pantalla
    const all = sortedTrips();
    const feat = featuredTrip();
    let back;
    if (r.view === 'trip') back = [trip];
    else if (r.view === 'calendario') back = monthTrips(r.month).length ? monthTrips(r.month) : [feat];
    else if (r.view === 'viajes' || r.view === 'album') back = all;
    else back = [feat];
    setBackdrop(back);
    $bg.dataset.veil = r.view === 'trip' ? '0.5' : r.view === 'home' ? '0.28' : '0.4';

    let html;
    if (r.view === 'trip') html = renderTrip(trip, r.tab);
    else if (r.view === 'viajes') html = renderTrips();
    else if (r.view === 'calendario') html = renderCalendar(r);
    else if (r.view === 'finanzas') html = renderFinance();
    else if (r.view === 'album') html = renderAlbum();
    else if (r.view === 'mapa') html = renderMapPage();
    else html = renderHome();
    const sameView = r.key === lastKey;
    $app.innerHTML = html;
    renderNav(r, trip);

    if (sameView) window.scrollTo(0, y);
    else window.scrollTo(0, 0);
    lastKey = r.key;

    $app.querySelectorAll('img.cv').forEach((img) => { if (img.complete && img.naturalWidth) img.classList.add('ok'); });
    hydrate(document.body);
    reveal(sameView);
    afterRender.forEach((fn) => fn());
    if (popId) { document.querySelector(`[data-pop="${popId}"]`)?.classList.add('pop'); popId = null; }
    onScroll();
  }

  // Aparición al hacer scroll + números que cuentan + barras y anillos que se llenan
  function reveal(instant) {
    if (observer) observer.disconnect();
    const els = $app.querySelectorAll('.rv, .journey');
    if (instant || REDUCED || !('IntersectionObserver' in window)) {
      els.forEach((el) => { el.classList.add('in'); el.querySelectorAll('[data-count]').forEach((n) => countUp(n, true)); });
      return;
    }
    observer = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        en.target.querySelectorAll('[data-count]').forEach((n) => countUp(n));
        observer.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((el) => observer.observe(el));
  }

  function countUp(el, instant) {
    const to = Number(el.dataset.count);
    const fmt = el.dataset.fmt === 'money' ? (v) => money(Math.round(v)) : (v) => nf0.format(Math.round(v));
    if (instant || REDUCED || !to) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = 1100;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = fmt(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function renderNav(r, trip) {
    const items = [['home', '#/', 'Inicio', 'home'], ['viajes', '#/viajes', 'Viajes', 'compass'], ['calendario', '#/calendario', 'Calendario', 'calendar'], ['album', '#/album', 'Álbum', 'image'], ['mapa', '#/mapa', 'Mapa', 'map']];
    const active = r.view === 'trip' ? 'viajes' : r.view === 'finanzas' ? 'calendario' : r.view;
    let action = null, label = '', tripId = '', ic = 'plus', when = '';
    if (r.view === 'home' || r.view === 'viajes') { action = 'new-trip'; label = 'Nuevo viaje'; }
    else if (r.view === 'calendario') { action = 'new-task'; label = 'Programar una acción'; when = r.month; }
    else if (r.view === 'finanzas') { action = 'edit-finance'; label = 'Editar la base del plan'; ic = 'edit'; }
    else if (r.view === 'trip' && r.tab === 'itinerario') { action = 'new-item'; label = 'Añadir al itinerario'; tripId = trip.id; }
    else if (r.view === 'trip' && r.tab === 'gastos') { action = 'new-cost'; label = 'Añadir un gasto'; tripId = trip.id; }
    else if (r.view === 'trip' && r.tab === 'pendientes') { action = 'new-task'; label = 'Añadir un pendiente'; tripId = trip.id; }
    else if (r.view === 'trip' && r.tab === 'album') { action = 'add-photo'; label = 'Añadir fotos'; tripId = trip.id; ic = 'camera'; }
    $nav.innerHTML = `
      <div class="dock-pill">${items.map(([k, href, l, i]) => `<a href="${href}" class="${k === active ? 'on' : ''}" ${k === active ? 'aria-current="page"' : ''}>${icon(i)}<span>${l}</span></a>`).join('')}</div>
      <button class="dock-act" ${action ? '' : 'hidden'} data-action="${action || ''}" data-trip="${tripId}" data-when="${when}" aria-label="${label}">${icon(ic)}</button>`;
  }

  // Transiciones entre páginas (la portada "vuela" de la tarjeta a la cabecera)
  function navigate() {
    if ($modal.open) $modal.close();
    if (viewer) { document.getElementById('viewer')?.remove(); document.body.style.overflow = ''; viewer = null; }
    if (document.startViewTransition && !REDUCED) document.startViewTransition(() => render());
    else render();
  }
  window.addEventListener('hashchange', () => { if (!checkJoinLink()) navigate(); });

  // Pestañas pegajosas y un velo suave sobre la foto a medida que bajas
  function onScroll() {
    // En un viaje, el nombre queda fijo arriba cuando el título grande sale de la pantalla
    const bar = document.getElementById('tbar');
    const h1 = document.querySelector('.hero-copy h1');
    if (bar && h1) {
      const on = h1.getBoundingClientRect().bottom < 40;
      bar.classList.toggle('show', on);
      bar.setAttribute('aria-hidden', String(!on));
    }
    $up.classList.toggle('show', window.scrollY > 1400);
    const vmax = Number($bg.dataset.veil || 0);
    $bg.style.setProperty('--veil', Math.min(vmax, (window.scrollY / 640) * vmax).toFixed(3));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  // Botón flotante para volver arriba en las páginas largas
  const $up = document.createElement('button');
  $up.className = 'to-top';
  $up.dataset.action = 'to-top';
  $up.setAttribute('aria-label', 'Volver arriba');
  $up.innerHTML = icon('arrowU');
  document.body.appendChild($up);

  /* =================================================================
     Piezas compartidas
     ================================================================= */
  function avatars(cls = '') {
    const [a, b] = initials();
    const ph = state.avatars || [];
    const one = (src, txt) => `<span class="av ${cls}">${src ? `<img src="${esc(src)}" alt="" loading="lazy">` : esc(txt)}</span>`;
    return `<span class="avs">${one(ph[0], a)}${one(ph[1], b)}</span>`;
  }

  function topBar() {
    return `
      <header class="top">
        <button class="pair" data-action="settings" aria-label="Ajustes de la pareja">
          ${avatars()}
          <span><small>Hola,</small><b>${esc(state.couple || 'Tú & yo')}</b></span>
        </button>
        <button class="knob" data-action="settings" aria-label="Ajustes">${icon('sliders')}${sync ? `<span class="sync-dot" data-s="${syncStatus}"></span>` : ''}</button>
      </header>`;
  }

  function statusChip(t) {
    const st = status(t);
    return `<span class="chip ${st.key === 'now' ? 'on' : st.key === 'done' ? 'done' : 'light'}">${esc(st.label)}</span>`;
  }

  const ringSVG = (r, frac) => {
    const C = 2 * Math.PI * r;
    return `<svg viewBox="0 0 ${2 * r + 12} ${2 * r + 12}" aria-hidden="true"><circle class="bgc" cx="${r + 6}" cy="${r + 6}" r="${r}"/><circle class="fg" cx="${r + 6}" cy="${r + 6}" r="${r}" stroke-dasharray="${C}" style="--c:${C};--off:${C * (1 - frac)}"/></svg>`;
  };
  const barHTML = (pct, label) => `<div class="bar" ${label ? `role="progressbar" aria-label="${label}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"` : ''}><i style="--w:${Math.max(2, Math.min(100, pct))}%"></i></div>`;

  function todayItems(t) {
    const k = iso(today());
    return t.items.filter((i) => i.date === k).sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
  }

  /* =================================================================
     Fondo fotográfico: la foto del viaje vive detrás de toda la página
     ================================================================= */
  const $bg = document.getElementById('bg');
  const WIDE = window.matchMedia('(min-width: 760px)');
  let bgList = [], bgIdx = 0, bgTimer = null, bgKey = '';

  async function bgSrc(t) {
    if (!t || !t.cover) return '';
    if (t.cover.startsWith('idb:')) return photoURL(t.cover.slice(4), 'full');
    return `${t.cover}-${WIDE.matches ? 'l' : 'p'}.jpg`;
  }

  // Una sola foto, o varias que se van fundiendo entre sí
  function setBackdrop(list) {
    list = list.filter(Boolean);
    if (!list.length && window.SEED.backdrop) list = [{ id: '_', cover: window.SEED.backdrop, theme: 'clasico' }];
    const key = list.map((t) => t.id + '|' + t.cover + '|' + posOf(t)).join(',') + WIDE.matches;
    if (key === bgKey) return;
    bgKey = key;
    clearInterval(bgTimer);
    bgList = list;
    bgIdx = 0;
    showBg();
    if (list.length > 1 && !REDUCED) bgTimer = setInterval(() => { bgIdx = (bgIdx + 1) % bgList.length; showBg(); }, 9000);
  }

  async function showBg() {
    const t = bgList[bgIdx];
    const src = await bgSrc(t);
    const [a, b] = $bg.querySelectorAll('img');
    const cur = a.classList.contains('on') ? a : b.classList.contains('on') ? b : null;
    const nxt = cur === a ? b : a;
    $bg.dataset.theme = t ? t.theme : 'clasico';
    if (!src) { a.classList.remove('on'); b.classList.remove('on'); return; }
    if (cur && cur.getAttribute('src') === src) { cur.style.objectPosition = posOf(t); return; }
    nxt.style.objectPosition = posOf(t);
    const swap = () => { nxt.classList.add('on'); if (cur) cur.classList.remove('on'); };
    if (nxt.getAttribute('src') === src && nxt.complete && nxt.naturalWidth) { swap(); return; }
    nxt.onload = swap;
    nxt.src = src;
  }
  if (WIDE.addEventListener) WIDE.addEventListener('change', () => { bgKey = ''; render(); });

  function featuredTrip() {
    const trips = sortedTrips();
    return trips.find((t) => ['now', 'soon'].includes(status(t).key)) || trips.find((t) => status(t).key === 'tbd') || trips[0];
  }

  /* =================================================================
     Agenda: pendientes y pagos con fecha (alimentan el calendario)
     ================================================================= */
  function agendaEntries() {
    const out = [];
    state.trips.forEach((t) => {
      t.checklist.forEach((c) => { if (c.when) out.push({ kind: 'task', t, id: c.id, title: c.text, when: c.when, done: !!c.done }); });
      t.costs.forEach((c) => pays(c).forEach((p) => { if (p.due) out.push({ kind: 'pay', t, id: c.id, part: p.of ? p.id : '', title: p.of ? `${c.title} · cuota ${p.n} de ${p.of}` : c.title, when: p.due, done: !!p.paid, amount: p.amount }); }));
    });
    return out.sort((a, b) => a.when.localeCompare(b.when) || a.title.localeCompare(b.title));
  }

  // Lo que sale del bolsillo en un mes: pagos programados (pagados o no) y lo gastado en los viajes
  function monthMoney(k) {
    let paid = 0, due = 0, spent = 0;
    state.trips.forEach((t) => {
      t.costs.forEach((c) => pays(c).forEach((p) => { if (p.due && p.due.slice(0, 7) === k) { if (p.paid) paid += Number(p.amount) || 0; else due += Number(p.amount) || 0; } }));
      (t.spend || []).forEach((e) => { if (e.date && e.date.slice(0, 7) === k) spent += Number(e.usd) || 0; });
    });
    return { paid, due, spent, total: paid + due + spent };
  }
  const moneyShort = (n) => n >= 10000 ? '$' + nf.format(Math.round(n / 1000)) + 'k' : money(Math.round(n));

  function whenLabel(w) {
    if (!w) return '';
    const [y, m, d] = w.split('-').map(Number);
    const yr = y !== YEAR ? ` ${y}` : '';
    return d ? `${d} ${MONTHS[m - 1]}${yr}` : `en ${MONTHS_LONG[m - 1]}${yr}`;
  }
  function shortWhen(w) {
    const [, m, d] = w.split('-').map(Number);
    return d ? `${d} ${MONTHS[m - 1]}` : MONTHS[m - 1];
  }

  // Una fila de la agenda: fecha, qué hay que hacer y su check
  function entryHTML(e, across) {
    const [y, m, d] = e.when.split('-').map(Number);
    const nowK = iso(today());
    const late = !e.done && (d ? e.when < nowK : e.when < nowK.slice(0, 7));
    const pay = e.kind === 'pay';
    const date = d
      ? `<small>${across ? MONTHS[m - 1] : WEEKDAYS[new Date(y, m - 1, d).getDay()].slice(0, 3)}</small><b>${d}</b>`
      : `<small>mes</small><b class="mo">${MONTHS[m - 1]}</b>`;
    return `
      <div class="ag ${e.done ? 'done' : ''}" data-theme="${e.t.theme}">
        <div class="ag-date ${late ? 'late' : ''}">${date}</div>
        <button class="ag-txt" data-action="${pay ? 'edit-cost' : 'edit-task'}" data-trip="${e.t.id}" data-id="${e.id}">
          <b>${esc(e.title)}</b>
          <small><i></i>${pay ? 'Pago · ' : ''}${esc(e.t.name)}${e.amount ? ' · ' + money(e.amount) : ''}${late ? ' · <em>atrasado</em>' : ''}</small>
        </button>
        <button class="tick" data-pop="${e.part || e.id}" data-action="${pay ? 'toggle-paid' : 'toggle-task'}" data-trip="${e.t.id}" data-id="${e.id}" ${e.part ? `data-part="${e.part}"` : ''} aria-pressed="${e.done}" aria-label="${e.done ? 'Hecho. Desmarcar' : 'Marcar como hecho'}">${icon('check')}</button>
      </div>`;
  }

  /* =================================================================
     Vista: Inicio
     ================================================================= */
  function renderHome() {
    const trips = sortedTrips();
    if (!trips.length) {
      return `<div class="page"><div class="wrap">${topBar()}<div class="home">${hello(trips)}<div class="gap" aria-hidden="true"></div><div class="clay empty feat float rv">${icon('compass')}<h3>Aún no hay viajes</h3><p>Crea el primero con el botón +</p></div></div></div></div>`;
    }
    const next = featuredTrip();
    const after = trips.filter((t) => t !== next && status(t).key !== 'done')[0];
    const songTrip = next.song ? next : trips.find((t) => t.song && status(t).key !== 'done') || next;
    const nowTrip = trips.find((t) => status(t).key === 'now');
    later(() => { const el = document.getElementById('homeMap'); if (el) mountMap(el, { trips, route: true, still: true }); });
    return `
    <div class="page"><div class="wrap">
      ${topBar()}
      <div class="home ${nowTrip ? 'has-today' : ''}">
        ${hello(trips)}
        <div class="gap" aria-hidden="true"></div>
        ${featureCard(next)}
        ${roadCard(trips)}
        <div class="side">
          ${countWidget(next, trips)}
          ${nowTrip ? todayCard(nowTrip) : ''}
          ${actsWidget()}
          ${ratesWidget()}
          ${financeWidget()}
          ${squares(trips)}
          ${after ? nextCard(after) : ''}
          ${songTrip ? playerCard(songTrip) : ''}
          ${mapCard()}
        </div>
      </div>
    </div></div>`;
  }

  function hello(trips) {
    const days = trips.reduce((a, t) => a + tripDays(t), 0);
    return `
      <section class="hello rv">
        <h1>Nuestro ${YEAR},<br><em>un destino a la vez</em></h1>
        <p>${plural(trips.length, 'viaje', 'viajes')} juntos${days ? ` · ${plural(days, 'día', 'días')} de aventura` : ''}</p>
        <div class="doodle" aria-hidden="true">
          <svg class="sun" viewBox="0 0 40 40"><circle cx="20" cy="20" r="7"/><path d="M20 4v5M20 31v5M4 20h5M31 20h5M8.7 8.7l3.5 3.5M27.8 27.8l3.5 3.5M8.7 31.3l3.5-3.5M27.8 12.2l3.5-3.5"/></svg>
          ¡Vámonos!
          <svg class="ul" viewBox="0 0 80 12"><path d="M2 8c14-6 30-7 46-3 10 2 20 2 30-2"/></svg>
        </div>
      </section>`;
  }

  // Widget de color sólido: cuenta regresiva y las paradas del año (como un pronóstico por horas)
  function countWidget(t, trips) {
    const st = status(t);
    const big = st.key === 'soon' ? `<b data-count="${st.days}">${st.days}</b><span>${st.days === 1 ? 'día' : 'días'}</span>`
      : st.key === 'now' ? `<b>Día ${st.day}</b>`
      : st.key === 'tbd' ? `<b>${t.month ? cap(MONTHS[t.month - 1]) : '¿?'}</b><span>${YEAR}</span>`
      : `<b>${icon('check')}</b>`;
    const sub = { soon: 'para salir', now: 'de viaje', tbd: 'fecha por definir', done: 'lo vivimos' }[st.key];
    const stops = trips.slice(0, 5).map((x) => {
      const s = status(x);
      const r = tripRange(x);
      const mon = r.tbd ? (x.month ? MONTHS[x.month - 1] : '—') : MONTHS[r.s.getMonth()];
      const val = s.key === 'done' ? icon('check', 'xs') : s.key === 'soon' ? `${s.days}d` : s.key === 'now' ? 'hoy' : '¿?';
      return `<a href="#/viaje/${x.id}" class="${x === t ? 'on' : ''}" aria-label="${esc(x.name)}"><small>${cap(mon)}</small>${icon(THEMES[x.theme].icon, 'sm')}<b>${val}</b></a>`;
    }).join('');
    return `
      <div class="count float rv" data-theme="${t.theme}">
        <a class="count-top" href="#/viaje/${t.id}">
          <span class="count-n">${big}</span>
          <span class="count-where">${icon(THEMES[t.theme].icon)}<b>${esc(t.name)}</b><small>${sub}</small></span>
        </a>
        <div class="count-row">${stops}</div>
      </div>`;
  }

  // Tarjeta principal: el próximo destino, con su foto como estampilla
  function featureCard(t) {
    const st = status(t);
    const done = t.checklist.filter((c) => c.done).length;
    const tot = total(t);
    const days = tripDays(t);
    return `
      <article class="feat clay float rv" data-theme="${t.theme}">
        <a class="stamp" href="#/viaje/${t.id}" aria-label="Abrir ${esc(t.name)}"><span class="paper"><span class="pic">${coverHTML(t, 'thumb')}</span></span></a>
        <div class="label">${icon(THEMES[t.theme].icon, 'xs')} ${st.key === 'now' ? `Hoy, día ${st.day}` : st.key === 'done' ? 'Lo vivimos' : 'Próximo destino'}</div>
        <h2>${esc(t.name)}</h2>
        <p class="where">${icon('pin', 'xs')} ${esc(t.place)} · ${esc(dateText(t))}</p>
        <div class="feat-stats">
          <div><b>${days || '—'}</b><small>${days === 1 ? 'día' : 'días'}</small></div>
          <div><b>${tot ? compact(tot) : '—'}</b><small>presupuesto</small></div>
          <div><b>${t.checklist.length ? `${done}/${t.checklist.length}` : '—'}</b><small>pendientes</small></div>
        </div>
        <a class="cta" href="#/viaje/${t.id}"><span>Ver el plan</span><i>${icon('arrowR', 'sm')}</i></a>
      </article>`;
  }

  function actsWidget() {
    const pending = agendaEntries().filter((e) => !e.done);
    return `
      <section class="acts clay float rv">
        <header>
          <div><h3>Lo próximo por hacer</h3><p>${pending.length ? plural(pending.length, 'pendiente con fecha', 'pendientes con fecha') : 'Todo al día'}</p></div>
          <a class="knob tint" href="#/calendario" aria-label="Abrir el calendario">${icon('calendar', 'sm')}</a>
        </header>
        ${pending.length ? pending.slice(0, 3).map((e) => entryHTML(e, true)).join('') : `<p class="acts-empty">Ponle fecha a un pendiente o a un pago y aparecerá aquí.</p>`}
        <a class="more-link" href="#/calendario">Ver el calendario ${icon('arrowR', 'sm')}</a>
      </section>`;
  }

  function squares(trips) {
    const tot = trips.reduce((a, t) => a + total(t), 0);
    const pd = trips.reduce((a, t) => a + paidTotal(t), 0);
    const done = trips.filter((t) => status(t).key === 'done').length;
    const planned = trips.reduce((a, t) => a + tripDays(t), 0);
    const lived = trips.filter((t) => status(t).key === 'done').reduce((a, t) => a + tripDays(t), 0);
    const photos = trips.reduce((a, t) => a + t.memory.photos.length, 0);
    const pct = tot ? pd / tot : 0;
    const money0 = trips.find((t) => total(t) > 0) || trips[0];
    return `
      <div class="squares">
        <a class="sq clay float rv" href="#/viaje/${money0.id}/gastos">
          <div class="ring">${ringSVG(36, pct)}<b><span data-count="${Math.round(pct * 100)}">${Math.round(pct * 100)}</span>%</b></div>
          <h3>Pagado</h3><small>${money(pd)} de ${money(tot)}</small>
        </a>
        <a class="sq clay float rv" href="#/album">
          <div class="sq-big"><b>${done}</b><span>/${trips.length}</span></div>
          <h3>Viajes vividos</h3><small>${lived} de ${planned} días · ${plural(photos, 'foto', 'fotos')}</small>
        </a>
      </div>`;
  }

  function todayCard(t) {
    const items = todayItems(t);
    return `
      <a class="clay today-card float rv" href="#/viaje/${t.id}" data-theme="${t.theme}">
        <div class="label"><i></i> Hoy en ${esc(t.name)}</div>
        <h3>${items.length ? plural(items.length, 'cosa en el plan', 'cosas en el plan') : 'Día libre para improvisar'}</h3>
        ${items.length ? `<ul>${items.slice(0, 4).map((it) => `<li><b>${esc(it.time || '—')}</b><span>${esc(it.title)}</span></li>`).join('')}</ul>` : ''}
      </a>`;
  }

  function nextCard(t) {
    return `
      <a class="clay next-card float rv" href="#/viaje/${t.id}" data-theme="${t.theme}">
        <div class="ph">${coverHTML(t, 'thumb')}</div>
        <div>
          <div class="label">Luego viene</div>
          <h3>${esc(t.name)}</h3>
          <div class="meta"><span>${icon('calendar', 'xs')} ${esc(dateText(t))}</span><span>${icon('pin', 'xs')} ${esc(t.place)}</span></div>
        </div>
        <span class="knob tint">${icon('chevR', 'sm')}</span>
      </a>`;
  }

  function playerCard(t) {
    const song = t.song;
    const [title, artist] = song ? song.split(/\s*[·\-–]\s*/) : [];
    return `
      <div class="clay player float rv" data-theme="${t.theme}">
        <div class="ph">${coverHTML(t, 'thumb')}</div>
        <button class="txt" data-action="edit-song" data-trip="${t.id}">
          <b>${esc(song ? title : 'Elijan su canción')}</b>
          <small>${esc(song ? (artist ? artist + ' · ' : '') + 'canción de ' + t.name : 'La banda sonora de ' + t.name)}</small>
          <div class="track"></div>
        </button>
        ${song
          ? `<a class="knob solid" href="https://open.spotify.com/search/${encodeURIComponent(song.replace(/·/g, ' '))}" target="_blank" rel="noopener" aria-label="Escuchar en Spotify">${icon('play', 'fill')}</a>`
          : `<button class="knob solid" data-action="edit-song" data-trip="${t.id}" aria-label="Elegir canción">${icon('music')}</button>`}
      </div>`;
  }

  // El año en fotos: carrusel de postales (la del centro crece; las demás se apartan)
  function roadCard(trips) {
    later(() => setupCarousel(document.getElementById('road')));
    return `
      <section class="road rv">
        <div class="clay road-in">
          <div class="sec-head road-head">
            <div><h2>Nuestro camino</h2><p>${plural(trips.length, 'parada', 'paradas')} este año, en orden.</p></div>
            <div class="car-nav">
              <button class="knob tint" data-car="-1" aria-label="Anterior">${icon('chevL', 'sm')}</button>
              <button class="knob tint" data-car="1" aria-label="Siguiente">${icon('chevR', 'sm')}</button>
            </div>
          </div>
          <div class="carousel" id="road" tabindex="0" aria-label="Viajes del año">
            ${trips.map((t, i) => {
              const st = status(t);
              return `
              <a class="pc" href="#/viaje/${t.id}" data-theme="${t.theme}" aria-label="${esc(t.name)}, ${esc(dateText(t))}">
                ${coverHTML(t, 'card')}
                <span class="pc-num ${st.key === 'done' ? 'done' : ''}">${st.key === 'done' ? icon('check', 'xs') : String(i + 1).padStart(2, '0')}</span>
                <span class="pc-chip">${icon(THEMES[t.theme].icon, 'xs')} ${esc(st.label)}</span>
                <span class="pc-txt">
                  <small>${esc(dateText(t))}</small>
                  <b>${esc(t.name)}</b>
                  <em>${icon('pin', 'xs')} ${esc(t.place)}</em>
                </span>
              </a>`;
            }).join('')}
          </div>
          <div class="car-dots" role="tablist">${trips.map((t, i) => `<button data-dot="${i}" aria-label="Ir a ${esc(t.name)}" class="${i ? '' : 'on'}"></button>`).join('')}</div>
        </div>
      </section>`;
  }

  function setupCarousel(row) {
    if (!row) return;
    const box = row.closest('.road-in');
    const cards = [...row.children];
    const dots = [...box.querySelectorAll('[data-dot]')];
    const step = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : row.clientWidth);
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = row.scrollLeft + row.clientWidth / 2;
      const wide = row.clientWidth > 700;
      let best = 0, bestD = Infinity;
      cards.forEach((c, i) => {
        const center = c.offsetLeft + c.offsetWidth / 2;
        const d = (center - mid) / c.offsetWidth;
        if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = i; }
        c.style.setProperty('--p', wide ? 0 : Math.min(1, Math.abs(d)).toFixed(3));
      });
      // al inicio y al final, el punto activo es el del extremo
      if (row.scrollLeft < 4) best = 0;
      else if (row.scrollLeft + row.clientWidth >= row.scrollWidth - 4) best = cards.length - 1;
      dots.forEach((d, i) => d.classList.toggle('on', i === best));
      box.classList.toggle('fits', row.scrollWidth <= row.clientWidth + 4); // si caben todos, sin flechas ni puntos
      box.querySelector('[data-car="-1"]').disabled = row.scrollLeft < 4;
      box.querySelector('[data-car="1"]').disabled = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4;
    };
    row.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-car], [data-dot]');
      if (!b) return;
      if (b.dataset.car) row.scrollBy({ left: Number(b.dataset.car) * step(), behavior: REDUCED ? 'auto' : 'smooth' });
      else { const c = cards[Number(b.dataset.dot)]; row.scrollTo({ left: c.offsetLeft - (row.clientWidth - c.offsetWidth) / 2, behavior: REDUCED ? 'auto' : 'smooth' }); }
    });
    // Empieza en el próximo viaje
    const firstLive = cards.findIndex((c) => !c.querySelector('.pc-num.done'));
    if (firstLive > 0) row.scrollLeft = cards[firstLive].offsetLeft - (row.clientWidth - cards[firstLive].offsetWidth) / 2;
    update();
  }

  function mapCard() {
    return `
      <div class="clay mapcard float rv">
        <header>
          <div><h3>Nuestro mapa</h3><p>Desde ${esc((state.home || {}).name || 'casa')}, parada por parada.</p></div>
          <a class="knob tint" href="#/mapa" aria-label="Abrir el mapa completo">${icon('arrowUR', 'sm')}</a>
        </header>
        <div class="map-wrap">
          ${mapStyleSwitch()}
          <div class="map" id="homeMap"></div>
          <a class="tapzone" href="#/mapa" aria-label="Abrir el mapa completo"></a>
        </div>
      </div>`;
  }

  /* =================================================================
     Vista: Viajes
     ================================================================= */
  function pageTitle(title, sub) {
    return `<div class="intro rv" style="margin-top:20px"><h1>${title}</h1>${sub ? `<p class="muted" style="margin-top:8px">${sub}</p>` : ''}</div>`;
  }

  let tripsEditing = false;
  function renderTrips() {
    const trips = sortedTrips();
    const ed = tripsEditing && trips.length;
    return `
    <div class="page"><div class="wrap">
      ${topBar()}
      ${pageTitle('Nuestros <em>viajes</em>', `${plural(trips.length, 'destino', 'destinos')} · ${plural(trips.reduce((a, t) => a + tripDays(t), 0), 'día', 'días')} de aventura`)}
      ${trips.length ? `<div class="trips-tools"><button class="tt-btn ${ed ? 'on' : ''}" data-action="trips-edit">${ed ? `${icon('check', 'sm')} Listo` : `${icon('trash', 'sm')} Eliminar viajes`}</button></div>` : ''}
      <div class="trips ${ed ? 'editing' : ''}">
        ${trips.map((t, i) => ed ? `
          <div class="clay tcard ${rv(i)}" data-theme="${t.theme}">
            <div class="ph">${coverHTML(t, 'card')}${statusChip(t)}</div>
            <div class="row">
              <div><h3>${esc(t.name)}</h3><div class="sub"><span>${icon('calendar', 'xs')} ${esc(dateText(t))}</span></div></div>
              <button class="knob del" data-action="del-trip" data-trip="${t.id}" aria-label="Eliminar ${esc(t.name)}">${icon('trash', 'sm')}</button>
            </div>
          </div>` : `
          <a class="clay tcard float ${rv(i)}" href="#/viaje/${t.id}" data-theme="${t.theme}">
            <div class="ph">${coverHTML(t, 'card')}${statusChip(t)}</div>
            <div class="row">
              <div>
                <h3>${esc(t.name)}</h3>
                <div class="sub">
                  <span>${icon('pin', 'xs')} ${esc(t.place)}</span>
                  <span>${icon('calendar', 'xs')} ${esc(dateText(t))}</span>
                  ${total(t) ? `<span>${icon('wallet', 'xs')} ${money(total(t))}</span>` : ''}
                </div>
              </div>
              <span class="knob tint">${icon('chevR', 'sm')}</span>
            </div>
          </a>`).join('')}
        ${ed ? '' : `<button class="add-trip ${rv(trips.length)}" data-action="new-trip">${icon('plus')} Agregar un viaje</button>`}
      </div>
    </div></div>`;
  }

  /* =================================================================
     Vista: Álbum general
     ================================================================= */
  function renderAlbum() {
    const trips = sortedTrips();
    const count = trips.reduce((a, t) => a + t.memory.photos.length, 0);
    const places = trips.reduce((a, t) => a + t.memory.places.length, 0);
    return `
    <div class="page"><div class="wrap">
      ${topBar()}
      ${pageTitle('Nuestro <em>álbum</em>', `${plural(count, 'foto', 'fotos')} · ${plural(places, 'lugar', 'lugares')} guardados`)}
      <div class="stacks">
        ${trips.map((t, i) => {
          const ph = t.memory.photos.slice(-3);
          const layers = [0, 1, 2].map((k) => {
            const p = ph[ph.length - 3 + k] || ph[k];
            const inner = p ? `<img class="cv" data-photo="${p.id}" alt="">` : coverHTML(t, 'thumb');
            return `<div><div class="im">${inner}</div></div>`;
          }).join('');
          return `
          <a class="clay stack ${rv(i)}" href="#/viaje/${t.id}/album" data-theme="${t.theme}">
            <div class="pile">${layers}</div>
            <h3>${esc(t.name)}</h3>
            <small>${t.memory.photos.length ? plural(t.memory.photos.length, 'foto', 'fotos') : 'Aún sin fotos'}</small>
          </a>`;
        }).join('')}
      </div>
      <p class="hint" style="margin-top:18px">Abre un viaje para añadir fotos, escribir el diario y guardar los lugares.</p>
    </div></div>`;
  }

  /* =================================================================
     Vista: Mapa general
     ================================================================= */
  function renderMapPage() {
    const trips = sortedTrips();
    const places = trips.flatMap((t) => t.memory.places.map((p) => Object.assign({ trip: t.name }, p)));
    later(() => { const el = document.getElementById('bigMap'); if (el) mountMap(el, { trips, places, route: true, wheel: true }); });
    return `
    <div class="page"><div class="wrap">
      ${topBar()}
      ${pageTitle('Nuestro <em>mapa</em>', `${plural(trips.length, 'destino', 'destinos')} · ${plural(places.length, 'lugar visitado', 'lugares visitados')}`)}
      <div class="clay rv" style="padding:8px;margin-top:18px"><div class="map-wrap">${mapStyleSwitch()}<div class="map tall" id="bigMap"></div></div></div>
      <p class="hint">Los lugares que guardas en los recuerdos de cada viaje aparecen aquí.</p>
    </div></div>`;
  }

  /* =================================================================
     Vista: Calendario (viajes + acciones y pagos, mes a mes)
     ================================================================= */
  const monthKey = (d) => iso(d).slice(0, 7);
  function monthKeys() {
    const now = today();
    const nowM = new Date(now.getFullYear(), now.getMonth(), 1);
    let d = new Date(Math.min(+nowM, +new Date(YEAR, 0, 1)));
    const end = new Date(Math.max(+nowM, +new Date(YEAR, 11, 1)));
    const keys = [];
    for (; d <= end; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) keys.push(monthKey(d));
    return keys;
  }
  function monthTrips(k) {
    const [y, m] = k.split('-').map(Number);
    const a = new Date(y, m - 1, 1), b = new Date(y, m, 0);
    return sortedTrips().filter((t) => { const r = tripRange(t); return r.tbd ? (y === YEAR && t.month === m) : r.s <= b && r.e >= a; });
  }
  // Abre en el mes actual; si está vacío, en el próximo mes con algo
  function defaultCalMonth() {
    const keys = monthKeys();
    const nowK = monthKey(today());
    const start = Math.max(0, keys.indexOf(nowK));
    const entries = agendaEntries();
    for (let i = start; i < keys.length; i++) {
      if (monthTrips(keys[i]).length || entries.some((e) => e.when.startsWith(keys[i]))) return keys[i];
    }
    return keys[start];
  }

  function renderCalendar(r) {
    const k = r.month;
    const [y, m] = k.split('-').map(Number);
    const keys = monthKeys();
    const entries = agendaEntries();
    const mine = entries.filter((e) => e.when.slice(0, 7) === k);
    const pending = mine.filter((e) => !e.done).length;
    const trips = monthTrips(k);
    const idx = keys.indexOf(k);
    const prev = keys[idx - 1], next = keys[idx + 1];

    const offset = (new Date(y, m - 1, 1).getDay() + 6) % 7; // semana desde el lunes
    const daysIn = new Date(y, m, 0).getDate();
    const todayK = iso(today());
    const cells = [];
    for (let i = 0; i < offset; i++) cells.push('<span class="cd pad"></span>');
    for (let d = 1; d <= daysIn; d++) {
      const date = new Date(y, m - 1, d);
      const dk = iso(date);
      const t = trips.find((x) => { const rr = tripRange(x); return !rr.tbd && date >= rr.s && date <= rr.e; });
      const cls = ['cd'];
      if (t) {
        const rr = tripRange(t);
        cls.push('trip');
        if (+date === +rr.s) cls.push('s');
        if (+date === +rr.e) cls.push('e');
      }
      if (dk === todayK) cls.push('today');
      const dots = entries.filter((e) => e.when === dk);
      cells.push(`<button class="${cls.join(' ')}" ${t ? `data-theme="${t.theme}"` : ''} data-action="cal-day" data-date="${dk}" aria-label="${d} de ${MONTHS_LONG[m - 1]}${t ? ', ' + esc(t.name) : ''}${dots.length ? ', ' + plural(dots.length, 'acción', 'acciones') : ''}"><span>${d}</span>${dots.length ? `<i class="${dots.every((e) => e.done) ? 'ok' : ''}"></i>` : ''}</button>`);
    }

    const strip = keys.map((kk) => {
      const [yy, mm] = kk.split('-').map(Number);
      const pend = entries.filter((e) => !e.done && e.when.startsWith(kk)).length;
      const amt = monthMoney(kk).total;
      return `<a class="ym ${kk === k ? 'on' : ''}" href="#/calendario/${kk}" ${kk === k ? 'aria-current="true"' : ''}><small>${yy !== YEAR ? yy : ''}</small><b>${cap(MONTHS[mm - 1])}</b><span class="ym-dots">${monthTrips(kk).map((t) => `<i data-theme="${t.theme}"></i>`).join('')}</span><span class="ym-amt">${amt ? moneyShort(amt) : ''}</span>${pend ? `<em>${pend}</em>` : ''}</a>`;
    }).join('');

    later(() => {
      const s = document.getElementById('ystrip');
      const on = s && s.querySelector('.on');
      if (on) s.scrollLeft = on.offsetLeft - s.clientWidth / 2 + on.clientWidth / 2;
      const card = document.getElementById('calCard');
      if (!card) return;
      let x0 = null;
      card.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
      card.addEventListener('touchend', (e) => {
        if (x0 == null) return;
        const dx = e.changedTouches[0].clientX - x0;
        x0 = null;
        const to = dx < 0 ? next : prev;
        if (Math.abs(dx) > 60 && to) location.hash = `#/calendario/${to}`;
      });
    });

    return `
    <div class="page"><div class="wrap">
      ${topBar()}
      ${pageTitle('Nuestro <em>calendario</em>', 'Los viajes y todo lo que hay que hacer antes, mes a mes.')}
      <nav class="ystrip" id="ystrip" aria-label="Meses">${strip}</nav>
      <a class="fin-link" href="#/finanzas">${icon('piggy', 'sm')} Ver el plan financiero mes a mes ${icon('arrowR', 'sm')}</a>

      <div class="calendar-cols">
      <section class="clay cal rv" id="calCard">
        <header class="cal-h">
          ${prev ? `<a class="knob" href="#/calendario/${prev}" aria-label="Mes anterior">${icon('chevL')}</a>` : '<span class="knob ghost"></span>'}
          <div><h2>${cap(MONTHS_LONG[m - 1])}</h2><small>${y}</small></div>
          ${next ? `<a class="knob" href="#/calendario/${next}" aria-label="Mes siguiente">${icon('chevR')}</a>` : '<span class="knob ghost"></span>'}
        </header>
        <div class="cal-wd" aria-hidden="true">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => `<span>${d}</span>`).join('')}</div>
        <div class="cal-grid">${cells.join('')}</div>
        ${(() => {
          const mm = monthMoney(k);
          return `<div class="cal-sum ${mm.total ? '' : 'zero'}">
            <div class="cs-main"><small>Gastos de ${MONTHS_LONG[m - 1]}</small><b>${money(mm.total)}</b></div>
            ${mm.total ? `<div class="cs-parts">
              ${mm.paid ? `<span class="ok"><i></i>Pagado <b>${money(mm.paid)}</b></span>` : ''}
              ${mm.due ? `<span class="due"><i></i>Por pagar <b>${money(mm.due)}</b></span>` : ''}
              ${mm.spent ? `<span class="sp"><i></i>En el viaje <b>${money(mm.spent)}</b></span>` : ''}
            </div>` : `<p>Sin pagos programados este mes.</p>`}
          </div>`;
        })()}
        <p class="cal-tip">Toca un día para programar algo.</p>
      </section>
      <div>

      ${trips.length ? `<div class="cal-trips">${trips.map((t, i) => `
        <a class="clay next-card float ${rv(i + 1)}" href="#/viaje/${t.id}" data-theme="${t.theme}">
          <div class="ph">${coverHTML(t, 'thumb')}</div>
          <div>
            <div class="label">${icon(THEMES[t.theme].icon, 'xs')} ${esc(THEMES[t.theme].label)} · ${esc(status(t).label)}</div>
            <h3>${esc(t.name)}</h3>
            <div class="meta"><span>${icon('calendar', 'xs')} ${esc(dateText(t))}</span></div>
          </div>
          <span class="knob tint">${icon('chevR', 'sm')}</span>
        </a>`).join('')}</div>` : ''}

      <section class="clay card agenda rv">
        <div class="card-h"><h3>${icon('list')} En ${MONTHS_LONG[m - 1]}</h3><span class="muted" style="font-size:.84rem">${mine.length ? `${mine.length - pending} de ${mine.length} hechas` : ''}</span></div>
        ${mine.length ? mine.map((e) => entryHTML(e)).join('') : `<p class="acts-empty">Nada programado este mes todavía.</p>`}
        <button class="add-row" data-action="new-task" data-when="${k}">${icon('plus', 'sm')} Añadir algo para ${MONTHS_LONG[m - 1]}</button>
      </section>
      </div>
      </div>
      <p class="hint">Aquí aparecen los pendientes con fecha y los pagos que programes en los gastos de cada viaje.</p>
    </div></div>`;
  }

  /* =================================================================
     Vista: Viaje
     ================================================================= */
  function renderTrip(t, tab) {
    const st = status(t);
    const body = { itinerario: tabItinerary, gastos: tabBudget, pendientes: tabTodo, album: tabAlbum }[tab](t);
    const welcome = { done: 'Así lo vivimos', now: `Día ${st.day} en`, soon: 'Rumbo a', tbd: 'Pronto en' }[st.key];
    const done = t.checklist.filter((c) => c.done).length;
    const subs = {
      itinerario: t.items.length ? plural(t.items.length, 'plan', 'planes') : 'Por armar',
      gastos: t.costs.length ? compact(total(t)) : 'Sin gastos',
      pendientes: t.checklist.length ? `${done} de ${t.checklist.length}` : 'Lista',
      album: t.memory.photos.length ? plural(t.memory.photos.length, 'foto', 'fotos') : 'Fotos'
    };
    later(() => fillWeather(t));
    // Pasar de un viaje a otro sin volver a la lista: miniaturas arriba y deslizar sobre la foto
    const list = sortedTrips();
    const idx = list.indexOf(t);
    const near = (d) => list[(idx + d + list.length) % list.length];
    later(() => {
      const hero = document.querySelector('.hero');
      const on = document.querySelector('.trip-sw .on');
      if (on && on.parentNode.scrollWidth > on.parentNode.clientWidth) on.parentNode.scrollLeft = on.offsetLeft - 40;
      if (!hero || list.length < 2) return;
      let x0 = null, y0 = 0;
      hero.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
      hero.addEventListener('touchend', (e) => {
        if (x0 == null) return;
        const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
        x0 = null;
        if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) location.hash = `#/viaje/${near(dx < 0 ? 1 : -1).id}/${tab}`;
      });
    });
    const tabName = (TABS.find(([k]) => k === tab) || TABS[0])[1];
    return `
    <div class="page">
      <div class="tbar" id="tbar" data-theme="${t.theme}" aria-hidden="true">
        <a class="tb-back" href="#/viajes" tabindex="-1" aria-label="Volver">${icon('arrowL', 'sm')}</a>
        <span class="tb-ph">${coverHTML(t, 'thumb')}</span>
        <button class="tb-txt" data-action="to-top" tabindex="-1"><b>${esc(t.name)}</b><small>${esc(tabName)} · ${esc(dateText(t))}</small></button>
        ${list.length > 1 ? `<a class="tb-next" href="#/viaje/${near(1).id}/${tab}" tabindex="-1" aria-label="Siguiente viaje">${icon('chevR', 'sm')}</a>` : ''}
      </div>
      <header class="hero">
        <div class="hero-bar"><div class="wrap">
          <a class="hbtn frost-dark" href="#/viajes" aria-label="Volver a todos los viajes">${icon('arrowL')}</a>
          ${list.length > 1 ? `<nav class="trip-sw frost-dark" aria-label="Cambiar de viaje">${list.map((x) => `<a href="#/viaje/${x.id}/${tab}" class="${x === t ? 'on' : ''}" data-theme="${x.theme}" aria-label="${esc(x.name)}" ${x === t ? 'aria-current="page"' : ''}>${coverHTML(x, 'thumb')}</a>`).join('')}</nav>` : ''}
          <div class="r">
            <button class="hbtn frost-dark" data-action="change-cover" data-trip="${t.id}" aria-label="Cambiar la foto del viaje">${icon('camera')}</button>
            <button class="hbtn frost-dark" data-action="edit-trip" data-trip="${t.id}" aria-label="Editar viaje">${icon('edit')}</button>
          </div>
        </div></div>
        <div class="hero-copy"><div class="wrap">
          <span class="hand">${welcome}</span>
          <h1>${esc(t.name)}</h1>
          <div class="where">${icon('pin', 'sm')} ${esc(t.place)} · ${esc(dateText(t))}</div>
          ${list.length > 1 ? `<div class="trip-step">
            <a href="#/viaje/${near(-1).id}/${tab}" aria-label="Viaje anterior: ${esc(near(-1).name)}">${icon('chevL', 'sm')}</a>
            <span>${idx + 1} de ${list.length}</span>
            <a href="#/viaje/${near(1).id}/${tab}" aria-label="Siguiente viaje: ${esc(near(1).name)}"><em>${esc(near(1).name)}</em>${icon('chevR', 'sm')}</a>
          </div>` : ''}
          <div class="wx frost-dark shimmer float" id="wx"><small>Clima</small><div class="t">${icon('cloudSun')}<b>··</b></div><p>Consultando…</p></div>
        </div></div>
      </header>

      <div class="wrap">
        <nav class="tabs" id="tabs" aria-label="Secciones del viaje">
          ${TABS.map(([k, l, ic]) => `<a class="tab ${k === tab ? 'on' : 'frost-dark'}" href="#/viaje/${t.id}/${k}" ${k === tab ? 'aria-current="page"' : ''}>${icon(ic)}<span><b>${l}</b><small>${subs[k]}</small></span></a>`).join('')}
        </nav>
        <section class="panel">${body}</section>
      </div>
    </div>`;
  }

  /* ---------- Itinerario (solo el plan; los costos van en Gastos) ---------- */
  function dayGroups(t) {
    const groups = new Map();
    t.items.forEach((it) => {
      const k = it.date || '';
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(it);
    });
    const keys = [...groups.keys()].sort((a, b) => (a === '' ? -1 : b === '' ? 1 : a.localeCompare(b)));
    return keys.map((k) => ({
      date: k,
      items: groups.get(k).map((it, i) => ({ it, i })).sort((a, b) => ((a.it.time || '99') + String(a.i).padStart(3, '0')).localeCompare((b.it.time || '99') + String(b.i).padStart(3, '0'))).map((x) => x.it)
    }));
  }

  function passCard(t) {
    const r = tripRange(t);
    const days = tripDays(t);
    return `
      <div class="pass float ${rv(0)}">
        <div class="pass-main">
          <div class="lbl pass-who">${avatars('xs')}<span><b>${esc(state.couple || 'Tú & yo')}</b><small>Pase de abordar</small></span></div>
          <div class="route"><b>${esc(t.origin || '···')}</b><span class="dash">${icon('plane')}</span><b>${esc(t.dest || '···')}</b></div>
          <div class="cities"><span>${esc(CITY[t.origin] || t.origin || '')}</span><span>${esc(CITY[t.dest] || t.place)}</span></div>
          <div class="facts">
            <div>${icon('calendar', 'sm')}<b>${r.tbd ? (t.month ? cap(MONTHS[t.month - 1]) + ' ' + YEAR : 'Por definir') : fmtShort(r.s)}</b><small>salida</small></div>
            <div>${icon('moon', 'sm')}<b>${days ? plural(days, 'día', 'días') : '—'}</b><small>duración</small></div>
            <div>${icon('users', 'sm')}<b>2</b><small>viajeros</small></div>
          </div>
        </div>
        <div class="pass-stub">${coverHTML(t, 'thumb')}<div class="barcode"></div></div>
      </div>`;
  }

  function tabItinerary(t) {
    const groups = dayGroups(t);
    const r = tripRange(t);
    const st = status(t);
    const todayKey = iso(today());
    const has = new Set(groups.map((g) => g.date));
    let strip = '';
    if (!r.tbd || has.has('')) {
      const pills = [];
      if (has.has('')) pills.push(`<button class="dpill gen" data-action="goto-day" data-date="" data-trip="${t.id}">${icon('flag', 'sm')}General</button>`);
      if (!r.tbd) {
        for (let x = r.s; x <= r.e; x = addDays(x, 1)) {
          const k = iso(x);
          pills.push(`<button class="dpill ${has.has(k) ? 'has' : ''} ${k === todayKey ? 'now' : ''}" data-action="goto-day" data-date="${k}" data-trip="${t.id}"><small>${WEEKDAYS[x.getDay()].slice(0, 3)}</small><b>${x.getDate()}</b><i></i></button>`);
        }
      }
      strip = `<div class="days">${pills.join('')}</div>`;
    }
    if (st.key === 'now' && has.has(todayKey)) later(() => { const el = document.getElementById('day-' + todayKey); if (el && window.scrollY < 50) el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); });
    return `
      ${passCard(t)}
      ${t.items.length || t.costs.length ? `<div class="share-row ${rv(1)}">
        <button data-action="share-trip" data-trip="${t.id}">${icon('share', 'sm')} Compartir plan</button>
        <button data-action="ics-trip" data-trip="${t.id}">${icon('calPlus', 'sm')} Al calendario</button>
      </div>` : ''}
      ${strip}
      ${groups.length ? groups.map((g, gi) => {
        const d = parseD(g.date);
        let title, tag = '';
        const isToday = g.date === todayKey;
        if (!d) { title = 'General del viaje'; tag = 'Toda la estadía'; }
        else {
          title = cap(`${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`);
          if (!r.tbd) {
            const n = daysBetween(r.s, d) + 1;
            tag = +d === +r.s ? `Día ${n} · salida` : +d === +r.e ? `Día ${n} · regreso` : `Día ${n}`;
          }
        }
        return `
        <div class="day clay ${rv(Math.min(gi + 2, 6))}" id="day-${g.date || 'general'}">
          <div class="day-head"><h3>${title}</h3>${isToday ? '<span class="tag now">Hoy</span>' : ''}${tag ? `<span class="tag">${tag}</span>` : ''}${g.items.every((x) => x.done) ? `<span class="tag lived">${icon('heart', 'xs')} Vivido</span>` : g.items.some((x) => x.done) ? `<span class="tag soft">${g.items.filter((x) => x.done).length} de ${g.items.length}</span>` : ''}</div>
          <div class="tl">${g.items.map((it) => eventHTML(t, it)).join('')}</div>
          <button class="day-add" data-action="new-item" data-trip="${t.id}" data-date="${g.date}">${icon('plus', 'sm')} Añadir a este día</button>
        </div>`;
      }).join('') : `
        <div class="clay empty float ${rv(1)}">${icon('route')}<h3>Armemos el itinerario</h3><p>Qué vamos a hacer cada día: traslados, reservas, comidas, paseos. ${r.tbd ? '' : 'Toca un día de arriba para empezar.'}</p></div>`}

      <button class="add-line" data-action="new-item" data-trip="${t.id}" style="margin-top:16px">${icon('plus')} Añadir al itinerario</button>

      ${t.ideas.length ? `
      <div class="clay card ideas float ${rv(0)}" style="margin-top:16px">
        <div class="card-h"><h3>${icon('sparkles')} Ideas para ${esc(t.name)}</h3><span class="muted" style="font-size:.8rem">${t.ideas.length}</span></div>
        <p class="hint-in" style="text-align:left;margin:-4px 0 12px">De nuestro plan de 2026. Toca una para pasarla al itinerario.</p>
        <div class="idea-list">${t.ideas.map((x) => `<button class="idea" data-action="use-idea" data-trip="${t.id}" data-id="${x.id}">${icon((CATS[x.cat] || CATS.otros).icon, 'sm')}<span>${esc(x.title)}</span><small>${x.cost ? '$' + x.cost : 'gratis'}</small></button>`).join('')}</div>
      </div>` : ''}

      ${t.costs.length ? `
      <a class="clay link-card float ${rv(0)}" href="#/viaje/${t.id}/gastos">
        <i>${icon('wallet')}</i>
        <span><b>Los costos van aparte</b><small>${plural(t.costs.length, 'gasto', 'gastos')} · ${money(total(t))} · ${money(paidTotal(t))} pagado</small></span>
        ${icon('chevR', 'sm')}
      </a>` : ''}

      <div class="clay card ${rv(0)}" style="margin-top:16px">
        <div class="card-h"><h3>${icon('note')} Notas y logística</h3></div>
        <textarea class="note" data-field="notes" data-trip="${t.id}" placeholder="Direcciones, códigos de reserva, teléfonos, ideas…" aria-label="Notas del viaje">${esc(t.notes)}</textarea>
      </div>`;
  }

  function eventHTML(t, it) {
    const c = CATS[it.cat] || CATS.otros;
    const meta = [];
    if (it.time) meta.push(`<span>${icon('clock', 'xs')} ${esc(it.time)}</span>`);
    meta.push(`<span>${esc(c.label)}</span>`);
    if (it.note) meta.push(`<span>${icon('note', 'xs')} ${esc(it.note.split('\n')[0].slice(0, 50))}</span>`);
    const link = /^https?:\/\//i.test(it.link) ? it.link : '';
    return `
      <div class="ev ${it.done ? 'is-done' : ''}">
        <div class="ev-ico">${icon(c.icon)}</div>
        <div class="ev-card">
          <button class="txt" data-action="edit-item" data-trip="${t.id}" data-id="${it.id}">
            <div class="t">${esc(it.title)}</div>
            <div class="m">${meta.join('')}</div>
          </button>
          ${link ? `<a class="ev-link" href="${esc(link)}" target="_blank" rel="noopener" aria-label="Abrir enlace de ${esc(it.title)}">${icon('link')}</a>` : ''}
          <button class="tick" data-pop="${it.id}" data-action="toggle-item" data-trip="${t.id}" data-id="${it.id}" aria-pressed="${it.done}" aria-label="${it.done ? 'Vivido. Desmarcar' : 'Marcar como vivido'}">${icon('check')}</button>
        </div>
      </div>`;
  }

  /* ---------- Gastos: la lista de costos del viaje, editable ---------- */
  let costFilter = 'all';
  function tabBudget(t) {
    const tot = total(t);
    const conv = t.currency ? converterCard(t) : '';
    if (!t.costs.length) {
      return `<div class="clay empty float ${rv(0)}">${icon('wallet')}<h3>Sin gastos todavía</h3><p>Pasajes, alojamiento, comidas… todo lo que cuesta el viaje.</p></div>
        <button class="add-line" style="margin:16px 0" data-action="new-cost" data-trip="${t.id}">${icon('plus')} Añadir un gasto</button>${conv}`;
    }
    const pd = paidTotal(t);
    const pct = tot ? Math.round((pd / tot) * 100) : 0;
    const byCat = {};
    t.costs.forEach((c) => { byCat[c.cat] = (byCat[c.cat] || 0) + c.amount; });
    const rows = Object.entries(byCat).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
    const mixes = [100, 72, 52, 36, 24, 16, 10, 6];
    const color = (i) => `color-mix(in srgb, var(--accent-fg, var(--accent)) ${mixes[i] || 8}%, transparent)`;
    const C = 2 * Math.PI * 50;
    let acc = 0;
    const segs = tot ? rows.map(([, v], i) => {
      const len = (v / tot) * C;
      const s = `<circle cx="64" cy="64" r="50" style="stroke:${color(i)};--i:${i}" stroke-dasharray="${Math.max(0, len - 2)} ${C}" stroke-dashoffset="${-acc}"/>`;
      acc += len;
      return s;
    }).join('') : '';
    const counts = { all: t.costs.length, due: t.costs.filter((c) => !c.paid).length, paid: t.costs.filter((c) => c.paid).length };
    const shown = t.costs.filter((c) => costFilter === 'all' || (costFilter === 'paid') === c.paid);
    const days = tripDays(t);
    return `
      <div class="clay money-top float ${rv(0)}">
        <div class="mt-row">
          <div class="donut"><svg viewBox="0 0 128 128" aria-hidden="true">${segs}</svg><div class="c"><div><b data-count="${Math.round(tot)}" data-fmt="money">${money(tot)}</b><small>total</small></div></div></div>
          <div class="legend">${rows.map(([c, v], i) => `<div><i style="background:${color(i)}"></i><span>${CATS[c].label}</span><b>${money(v)}</b></div>`).join('')}</div>
        </div>
        <div class="mt-paid">
          <div class="row"><span>Ya pagado</span><span class="big" data-count="${Math.round(pd)}" data-fmt="money">${money(pd)}</span></div>
          ${barHTML(pct, 'Pagado')}
          <div class="split"><span>${pct}% cubierto</span><span>Falta <strong>${money(tot - pd)}</strong></span></div>
        </div>
      </div>

      <div class="clay card costs ${rv(1)}">
        <div class="card-h"><h3>${icon('list')} Lista de gastos</h3><span class="muted" style="font-size:.84rem">${plural(t.costs.length, 'gasto', 'gastos')}</span></div>
        <div class="seg" role="group" aria-label="Filtrar gastos">${[['all', 'Todos'], ['due', 'Por pagar'], ['paid', 'Pagados']].map(([k, l]) => `<button class="${costFilter === k ? 'on' : ''}" data-action="cost-filter" data-f="${k}" aria-pressed="${costFilter === k}">${l}<i>${counts[k]}</i></button>`).join('')}</div>
        <div class="cost-list">${shown.map((c) => costHTML(t, c)).join('') || `<p class="acts-empty">${costFilter === 'paid' ? 'Todavía no hay nada pagado.' : '¡Todo está pagado!'}</p>`}</div>
        <button class="add-row" data-action="new-cost" data-trip="${t.id}">${icon('plus', 'sm')} Añadir un gasto</button>
        <p class="hint-in">Toca el círculo para marcarlo como pagado. Toca el gasto para editarlo o decidir cuándo pagarlo.</p>
      </div>

      ${spendCard(t)}
      ${savingsCard(t, tot - pd)}
      <div class="duo">
        <div class="clay mini float ${rv(2)}">${icon('users')}<b>${money(tot / 2)}</b><small>por cada uno</small></div>
        <div class="clay mini float ${rv(3)}">${icon('moon')}<b>${days ? money(Math.round((tot / days) * 100) / 100) : '—'}</b><small>promedio por día</small></div>
      </div>
      ${conv}`;
  }

  function costHTML(t, c) {
    const k = CATS[c.cat] || CATS.otros;
    const link = /^https?:\/\//i.test(c.link) ? c.link : '';
    return `
      <div class="cost ${c.paid ? 'is-paid' : ''}">
        <div class="cost-ic">${icon(k.icon)}</div>
        <button class="cost-txt" data-action="edit-cost" data-trip="${t.id}" data-id="${c.id}">
          <b>${esc(c.title)}</b>
          <small>${esc(k.label)}${c.parts ? ` · <span class="due">${icon('calendar', 'xs')} ${c.parts.length} cuotas: ${c.parts.map((p) => esc(shortWhen(p.due))).join(', ')}</span>` : c.due ? ` · <span class="due">${icon('calendar', 'xs')} ${esc(whenLabel(c.due))}</span>` : ''}${c.note ? ' · ' + esc(c.note.split('\n')[0].slice(0, 40)) : ''}</small>
          ${c.parts ? `<span class="parts" aria-label="${c.parts.filter((p) => p.paid).length} de ${c.parts.length} cuotas pagadas">${c.parts.map((p) => `<i class="${p.paid ? 'ok' : ''}"></i>`).join('')}<em>${c.parts.filter((p) => p.paid).length} de ${c.parts.length} pagadas</em></span>` : ''}
        </button>
        ${link ? `<a class="ev-link" href="${esc(link)}" target="_blank" rel="noopener" aria-label="Abrir enlace de ${esc(c.title)}">${icon('link')}</a>` : ''}
        <span class="amt">${money(c.amount)}</span>
        <button class="tick" data-pop="${c.id}" data-action="toggle-paid" data-trip="${t.id}" data-id="${c.id}" aria-pressed="${c.paid}" aria-label="${c.paid ? 'Pagado. Marcar como pendiente' : 'Marcar como pagado'}">${icon('check')}</button>
      </div>`;
  }

  // Cuánto ahorrar al mes para llegar con todo pagado
  function savingsCard(t, remaining) {
    const r = tripRange(t);
    const now = today();
    let target = r.tbd ? (t.month ? new Date(YEAR, t.month - 1, 1) : null) : r.s;
    if (!target || target <= now || remaining <= 0) return '';
    const days = daysBetween(now, target);
    const months = Math.max(1, Math.ceil(days / 30.4));
    const perMonth = Math.ceil(remaining / months);
    return `
      <div class="clay save-plan float ${rv(2)}">
        <div class="ic">${icon('piggy')}</div>
        <div>
          <div class="label">Plan de ahorro</div>
          <div class="big" style="margin-top:4px">${money(perMonth)}<span class="muted" style="font-family:var(--sans);font-size:.8rem;font-weight:600"> /mes</span></div>
          <p>Entre los dos (${money(Math.ceil(perMonth / 2))} cada uno) durante ${plural(months, 'mes', 'meses')} para llegar con todo pagado.</p>
        </div>
      </div>`;
  }

  /* =================================================================
     Tasas del día: BCV, Binance y Zelle (bolívares) y pesos colombianos.
     Se renuevan solas cada día. Fuente principal: /api/tasas (función de
     Cloudflare que consulta Binance P2P); si no existe, fuentes públicas.
     ================================================================= */
  const RATE_KEYS = [['bcv', 'BCV'], ['binance', 'Binance'], ['zelle', 'Zelle']];
  let ratesPromise = null;

  function ratesFresh(c) {
    return c && Date.now() - c.at < 4 * 3600e3 && new Date(c.at).toDateString() === new Date().toDateString();
  }
  function getRates(force) {
    let c = null;
    try { c = JSON.parse(localStorage.getItem('rates')); } catch (e) { /* sin caché */ }
    if (!force && ratesFresh(c)) return Promise.resolve(c);
    if (ratesPromise) return ratesPromise;
    const j = (u) => fetch(u, { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
    ratesPromise = (async () => {
      const out = { at: Date.now() };
      try { const a = await j('api/tasas'); ['bcv', 'binance', 'zelle', 'cop'].forEach((k) => { if (Number(a[k]) > 0) out[k] = Number(a[k]); }); } catch (e) { /* sin función */ }
      if (!out.bcv || !out.binance) {
        try {
          const d = await j('https://ve.dolarapi.com/v1/dolares');
          const of = d.find((x) => x.fuente === 'oficial'), pa = d.find((x) => x.fuente === 'paralelo');
          if (!out.bcv && of) out.bcv = of.promedio;
          if (!out.binance && pa) { out.binance = pa.promedio; out.approx = true; }
        } catch (e) { /* sin conexión */ }
      }
      if (!out.cop) {
        try { const d = await j('https://www.datos.gov.co/resource/32sa-8pi3.json?$limit=1&$order=vigenciadesde%20DESC'); out.cop = Number(d[0].valor); }
        catch (e) { try { const d = await j('https://open.er-api.com/v6/latest/USD'); out.cop = d.rates.COP; } catch (e2) { /* sin conexión */ } }
      }
      if (!out.bcv && !out.binance && !out.cop) return c; // sin conexión: lo último guardado
      if (c) ['bcv', 'binance', 'zelle', 'cop'].forEach((k) => { if (!out[k] && c[k]) { out[k] = c[k]; out.old = true; } });
      try { localStorage.setItem('rates', JSON.stringify(out)); } catch (e) { /* lleno */ }
      return out;
    })().finally(() => { ratesPromise = null; });
    return ratesPromise;
  }
  const fmtRate = (v) => (v ? nf2.format(v) : '—');
  function ratesAt(r) {
    const d = new Date(r.at);
    const day = d.toDateString() === new Date().toDateString() ? 'hoy' : fmtShort(d);
    return `Actualizado ${day}, ${d.toLocaleTimeString('es-VE', { hour: 'numeric', minute: '2-digit' })}`;
  }

  function ratesWidget() {
    later(() => fillRates());
    return `
      <section class="rates clay float rv" id="rates">
        <header>
          <div><h3>Tasas de hoy</h3><p class="rates-at">Consultando…</p></div>
          <button class="knob tint" data-action="rates-refresh" aria-label="Actualizar las tasas">${icon('refresh', 'sm')}</button>
        </header>
        <div class="rate-grid">
          ${RATE_KEYS.map(([k, l]) => `<div data-k="${k}"><small>${l}</small><b>—</b><i>Bs por dólar</i></div>`).join('')}
          <div data-k="cop"><small>Pesos</small><b>—</b><i>COP por dólar</i></div>
        </div>
        <p class="rates-note"></p>
      </section>`;
  }

  async function fillRates(force) {
    const box = document.getElementById('rates');
    if (!box) return;
    const r = await getRates(force);
    if (!box.isConnected) return;
    if (!r) { box.querySelector('.rates-at').textContent = 'Sin conexión por ahora'; return; }
    box.querySelectorAll('[data-k]').forEach((d) => {
      const v = r[d.dataset.k];
      d.querySelector('b').textContent = fmtRate(v);
      d.classList.toggle('na', !v);
    });
    if (r.approx) box.querySelector('[data-k="binance"] small').textContent = 'Binance ≈';
    box.querySelector('.rates-at').textContent = ratesAt(r);
    const notes = [];
    if (r.bcv && r.binance) notes.push(`Brecha Binance–BCV: <b>${Math.round((r.binance / r.bcv - 1) * 100)}%</b>`);
    if (!r.zelle) notes.push('Zelle aparece al publicar con la función de Cloudflare');
    box.querySelector('.rates-note').innerHTML = notes.join(' · ');
  }

  // Se renuevan solas: al volver a la app y cada hora mientras está abierta
  document.addEventListener('visibilitychange', () => { if (!document.hidden) fillRates(); });
  setInterval(() => fillRates(), 3600e3);

  function converterCard(t) {
    later(() => fillConverter(t));
    const ves = t.currency === 'VES';
    return `
      <div class="clay conv float ${rv(0)}" id="conv" data-cur="${esc(t.currency)}">
        <div class="card-h" style="margin-bottom:10px"><h3>${icon('coins')} ${ves ? 'En bolívares' : 'Conversor'}</h3><button class="knob tint" style="width:36px;height:36px" data-action="rates-refresh" aria-label="Actualizar">${icon('refresh', 'sm')}</button></div>
        ${ves ? `
        <label class="conv-usd"><small>Dólares</small><input type="number" inputmode="decimal" min="0" step="any" value="10" data-conv="usd" aria-label="Monto en dólares"></label>
        <div class="conv-ves">${RATE_KEYS.map(([k, l]) => `<div data-k="${k}"><small>${l}</small><b>—</b><i></i></div>`).join('')}</div>` : `
        <div class="conv-row">
          <label><small>Dólares</small><input type="number" inputmode="decimal" min="0" step="any" value="10" data-conv="usd" aria-label="Monto en dólares"></label>
          <span class="swap" aria-hidden="true">${icon('swap', 'sm')}</span>
          <label><small>${esc(t.currency)}</small><input type="number" inputmode="decimal" min="0" step="any" value="" data-conv="loc" aria-label="Monto en ${esc(t.currency)}"></label>
        </div>`}
        <p class="rate">Consultando el cambio del día…</p>
      </div>`;
  }

  async function getRate(cur) {
    if (cur === 'COP') { const r = await getRates(); if (r && r.cop) return { rate: r.cop, at: r.at, src: 'TRM oficial' }; }
    try {
      const c = JSON.parse(localStorage.getItem('fx:' + cur));
      if (c && Date.now() - c.at < 12 * 3600e3) return c;
    } catch (e) { /* sin caché */ }
    try {
      const r = await fetch('https://open.er-api.com/v6/latest/USD');
      const j = await r.json();
      if (j && j.rates && j.rates[cur]) {
        const c = { rate: j.rates[cur], at: Date.now() };
        localStorage.setItem('fx:' + cur, JSON.stringify(c));
        return c;
      }
    } catch (e) { /* sin conexión */ }
    try { return JSON.parse(localStorage.getItem('fx:' + cur)); } catch (e) { return null; }
  }

  function updateVes(box) {
    const rates = JSON.parse(box.dataset.rates || '{}');
    const usd = Number(box.querySelector('[data-conv="usd"]').value) || 0;
    box.querySelectorAll('.conv-ves [data-k]').forEach((d) => {
      const v = rates[d.dataset.k];
      d.querySelector('b').textContent = v ? `${nf2.format(usd * v)} Bs` : '—';
      d.querySelector('i').textContent = v ? `1 $ = ${fmtRate(v)}` : 'sin dato';
    });
  }

  async function fillConverter(t) {
    const box = document.getElementById('conv');
    if (!box) return;
    const rateEl = box.querySelector('.rate');
    const tot = total(t);
    if (t.currency === 'VES') {
      const r = await getRates();
      if (!box.isConnected) return;
      if (!r) { rateEl.textContent = 'Sin conexión: no se pudo consultar el cambio.'; return; }
      box.dataset.rates = JSON.stringify({ bcv: r.bcv, binance: r.binance, zelle: r.zelle });
      updateVes(box);
      rateEl.innerHTML = `${tot && r.binance ? `El viaje completo ≈ <b>${nf0.format(tot * r.binance)} Bs</b> a tasa Binance · ` : ''}${ratesAt(r)}`;
      return;
    }
    const c = await getRate(t.currency);
    if (!box.isConnected) return;
    if (!c) { rateEl.textContent = 'Sin conexión: no se pudo consultar el cambio.'; return; }
    box.dataset.rate = c.rate;
    const usd = box.querySelector('[data-conv="usd"]');
    box.querySelector('[data-conv="loc"]').value = Math.round(usd.value * c.rate);
    rateEl.innerHTML = `1 USD ≈ ${nf.format(c.rate)} ${esc(t.currency)}${c.src ? ` (${c.src})` : ''}${tot ? ` · el viaje completo ≈ <b>${nf0.format(tot * c.rate)} ${esc(t.currency)}</b>` : ''}<br>${ratesAt(c)}`;
  }

  /* =================================================================
     Lo que gastamos allá: la "bolsa" del viaje repartida por día.
     Lo que sobra un día pasa al siguiente (y lo que se pasa, se descuenta).
     ================================================================= */
  const pocketOf = (t) => t.costs.filter((c) => c.pocket).reduce((a, c) => a + c.amount, 0);
  const fmtOrig = (e) => (e.cur === 'USD' ? money(e.amount) : `${nf0.format(e.amount)} ${e.cur === 'VES' ? 'Bs' : e.cur}`);

  function spendDays(t) {
    const r = tripRange(t);
    if (r.tbd) return [];
    const days = tripDays(t);
    const base = days ? pocketOf(t) / days : 0;
    let carry = 0;
    const out = [];
    for (let x = r.s, n = 1; x <= r.e; x = addDays(x, 1), n++) {
      const k = iso(x);
      const entries = t.spend.filter((e) => e.date === k);
      const spent = entries.reduce((a, e) => a + e.usd, 0);
      const avail = base + carry;
      out.push({ k, n, x, entries, spent, avail, carryIn: carry });
      // Solo los días ya vividos (o con gastos anotados) pasan su sobrante al siguiente
      carry = x < today() || entries.length ? avail - spent : 0;
    }
    return out;
  }

  function spendCard(t) {
    const r = tripRange(t);
    if (r.tbd) return '';
    const pocket = pocketOf(t);
    const days = spendDays(t);
    const spent = t.spend.reduce((a, e) => a + e.usd, 0);
    const lived = days.filter((d) => d.x <= today()).length;
    const left = pocket - spent;
    const byCat = {};
    t.spend.forEach((e) => { byCat[e.cat] = (byCat[e.cat] || 0) + e.usd; });
    const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
    const todayK = iso(today());
    const pocketNames = t.costs.filter((c) => c.pocket).map((c) => c.title).join(', ');
    return `
      <div class="clay card spend ${rv(0)}" id="spend">
        <div class="card-h"><h3>${icon('bag')} Lo que gastamos allá</h3><button class="knob solid" style="width:40px;height:40px" data-action="new-spend" data-trip="${t.id}" aria-label="Anotar un gasto">${icon('plus', 'sm')}</button></div>
        ${pocket ? `<p class="hint-in" style="text-align:left;margin:-4px 0 14px">Bolsa: ${esc(pocketNames)} · ${money(pocket)}, unos <b>${money(Math.round((pocket / days.length) * 100) / 100)} por día</b>. Lo que sobra un día pasa al siguiente.</p>`
          : `<p class="hint-in" style="text-align:left;margin:-4px 0 14px">Para tener un presupuesto por día, abre un gasto (por ejemplo, la estadía) y márcalo como “bolsa para gastar allá”.</p>`}
        <div class="spend-stats">
          <div><small>Gastado</small><b>${money(Math.round(spent * 100) / 100)}</b></div>
          <div class="${pocket && left < 0 ? 'neg' : ''}"><small>${left < 0 ? 'Pasados' : 'Queda'}</small><b>${pocket ? money(Math.round(Math.abs(left) * 100) / 100) : '—'}</b></div>
          <div><small>Promedio/día</small><b>${lived && spent ? money(Math.round((spent / lived) * 100) / 100) : '—'}</b></div>
        </div>
        ${pocket ? barHTML(Math.round((spent / pocket) * 100), 'Bolsa usada') : ''}
        ${top ? `<p class="hint-in" style="text-align:left;margin-top:8px">Donde más se va: <b>${esc((CATS[top[0]] || CATS.otros).label)}</b> (${money(Math.round(top[1]))})</p>` : ''}
        <div class="sdays">${days.map((d) => {
          const over = pocket && d.spent > d.avail + 0.005;
          return `
          <div class="sd ${d.k === todayK ? 'today' : ''} ${over ? 'over' : ''}">
            <button class="sd-h" data-action="new-spend" data-trip="${t.id}" data-date="${d.k}" aria-label="Anotar un gasto del día ${d.n}">
              <b>Día ${d.n}</b><span>${WEEKDAYS[d.x.getDay()].slice(0, 3)} ${d.x.getDate()}</span>
              <em>${d.spent ? money(Math.round(d.spent * 100) / 100) : '$0'}${pocket ? ` <i>de ${money(Math.round(d.avail))}</i>` : ''}</em>
              ${icon('plus', 'xs')}
            </button>
            ${pocket ? barHTML(d.avail > 0 ? Math.round((d.spent / d.avail) * 100) : (d.spent ? 100 : 0)) : ''}
            ${pocket && Math.abs(d.carryIn) >= 1 ? `<small class="carry ${d.carryIn < 0 ? 'neg' : ''}">${d.carryIn > 0 ? `+${money(Math.round(d.carryIn))} que sobró del día anterior` : `−${money(Math.round(-d.carryIn))} que se pasó el día anterior`}</small>` : ''}
            ${d.entries.map((e) => `<button class="se" data-action="edit-spend" data-trip="${t.id}" data-id="${e.id}">${icon((CATS[e.cat] || CATS.otros).icon, 'xs')}<span>${esc(e.note || (CATS[e.cat] || CATS.otros).label)}</span><b>${fmtOrig(e)}</b></button>`).join('')}
          </div>`;
        }).join('')}</div>
      </div>`;
  }

  function spendForm(t, e, date) {
    const r = tripRange(t);
    const k = iso(today());
    const inTrip = k >= t.start && k <= (t.end || t.start);
    const loc = t.currency;
    const d = e || { date: date || (inTrip ? k : t.start), amount: '', cur: loc || 'USD', cat: 'comida', note: '' };
    const opts = [];
    for (let x = r.s, n = 1; x <= r.e; x = addDays(x, 1), n++) opts.push([iso(x), `Día ${n} · ${WEEKDAYS[x.getDay()].slice(0, 3)} ${fmtShort(x)}`]);
    const curs = ['USD', ...(loc ? [loc] : [])];
    openSheet(`
      <h2>${e ? 'Editar gasto del día' : 'Anotar un gasto'}</h2>
      <form data-form="spend" data-trip="${t.id}" data-id="${e ? e.id : ''}">
        <div class="row2">
          <label class="field"><span>¿Cuánto?</span><input type="number" name="amount" value="${esc(d.amount)}" min="0" step="any" inputmode="decimal" required placeholder="0"></label>
          <div class="field"><span>Moneda</span><div class="chips">${curs.map((c) => `<label class="opt"><input type="radio" name="cur" value="${c}" ${d.cur === c ? 'checked' : ''}><span>${c === 'VES' ? 'Bs' : c === 'USD' ? 'Dólares' : c}</span></label>`).join('')}</div></div>
        </div>
        <label class="field"><span>Día</span><select name="date">${opts.map(([v, l]) => `<option value="${v}" ${d.date === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <div class="field"><span>Tipo</span>
          <div class="chips">${['comida', 'transporte', 'entradas', 'actividades', 'otros'].map((c) => `<label class="opt"><input type="radio" name="cat" value="${c}" ${d.cat === c ? 'checked' : ''}><span>${icon(CATS[c].icon, 'sm')} ${CATS[c].label}</span></label>`).join('')}</div>
        </div>
        <label class="field"><span>¿En qué? (opcional)</span><input type="text" name="note" value="${esc(d.note)}" placeholder="Ej. Ajiaco en La Puerta Falsa"></label>
        ${loc ? `<p class="field-hint">Los montos en ${loc === 'VES' ? 'bolívares se pasan a dólares con la tasa Binance' : `${loc} se pasan a dólares con la tasa`} del día.</p>` : ''}
        <div class="actions">
          ${e ? `<button type="button" class="btn danger" data-action="del-spend" data-trip="${t.id}" data-id="${e.id}">${icon('trash', 'sm')} Eliminar</button>` : ''}
          <div class="r"><button type="button" class="btn ghost" data-action="close">Cancelar</button><button class="btn">${e ? 'Guardar' : 'Anotar'}</button></div>
        </div>
      </form>`, t.theme);
  }

  async function submitSpend(form) {
    const t = findTrip(form.dataset.trip);
    const f = new FormData(form);
    const amount = Math.max(0, Number(f.get('amount')) || 0);
    const cur = f.get('cur') || 'USD';
    let usd = amount;
    if (cur !== 'USD') {
      const rate = cur === 'VES' ? ((await getRates()) || {}).binance : ((await getRate(cur)) || {}).rate;
      if (!rate) { toast('Sin conexión para la tasa: anótalo en dólares'); return; }
      usd = Math.round((amount / rate) * 100) / 100;
    }
    const data = { date: f.get('date'), amount, cur, usd, cat: f.get('cat') || 'otros', note: (f.get('note') || '').trim() };
    const id = form.dataset.id;
    if (id) Object.assign(t.spend.find((e) => e.id === id), data);
    else t.spend.push(Object.assign({ id: uid() }, data));
    save(); closeSheet(); render();
    toast(cur === 'USD' ? 'Gasto anotado' : `Gasto anotado (≈ ${money(usd)})`);
  }

  /* =================================================================
     Plan financiero: lo que entra, lo que sale y el colchón, mes a mes.
     Los pagos de los viajes con fecha (y los atrasados) entran solos.
     ================================================================= */
  function finance() {
    if (!state.finance) state.finance = { incomes: [], fixed: 0, start: 0, extras: [] };
    return state.finance;
  }
  const finReady = () => finance().incomes.some((i) => i.amount > 0);

  const pays_ = (c) => pays(c);
  function financeMonths() {
    const F = finance();
    const nowK = monthKey(today());
    const keys = monthKeys().filter((k) => k >= nowK);
    const inc = F.incomes.reduce((a, i) => a + i.amount, 0);
    let bal = F.start;
    return keys.map((k, i) => {
      const pays = [];
      state.trips.forEach((t) => t.costs.forEach((c) => pays_(c).forEach((p) => {
        if (p.paid || !p.due) return;
        const m = p.due.slice(0, 7);
        if (m === k || (i === 0 && m < k)) pays.push({ t, c: p.of ? Object.assign({}, c, { id: p.id, amount: p.amount, due: p.due, title: `${c.title} (${p.n}/${p.of})` }) : c, late: m < k });
      })));
      const extras = F.extras.filter((x) => x.month === k);
      const out = F.fixed + pays.reduce((a, p) => a + p.c.amount, 0) + extras.reduce((a, x) => a + x.amount, 0);
      const open = bal;
      bal = bal + inc - out;
      return { k, open, inc, out, pays, extras, close: bal, trips: monthTrips(k) };
    });
  }

  function financeWidget() {
    if (!finReady()) {
      return `
      <a class="clay fin-w float rv" href="#/finanzas">
        <div class="fin-ic">${icon('piggy')}</div>
        <div><h3>Plan financiero</h3><small>Cuéntale cuánto entra al mes y te dice cómo queda el colchón con cada pago de los viajes.</small></div>
        ${icon('chevR', 'sm')}
      </a>`;
    }
    const ms = financeMonths();
    const last = ms[ms.length - 1];
    const min = ms.reduce((a, m) => (m.close < a.close ? m : a), ms[0]);
    const max = Math.max(1, ...ms.map((m) => Math.abs(m.close)));
    return `
      <a class="clay fin-w has float rv" href="#/finanzas">
        <header><div><h3>Plan financiero</h3><small>Colchón a fin de año</small></div><b class="${last.close < 0 ? 'neg' : ''}">${money(Math.round(last.close))}</b></header>
        <div class="fin-bars" aria-hidden="true">${ms.map((m) => `<i class="${m.close < 0 ? 'neg' : ''} ${m === min ? 'min' : ''}" style="--h:${Math.max(6, Math.round((Math.abs(m.close) / max) * 100))}%"><em>${MONTHS[Number(m.k.slice(5)) - 1].charAt(0)}</em></i>`).join('')}</div>
        <p>Mes más ajustado: <b>${cap(MONTHS_LONG[Number(min.k.slice(5)) - 1])}</b> (${money(Math.round(min.close))})</p>
      </a>`;
  }

  function renderFinance() {
    const F = finance();
    const ready = finReady();
    const ms = financeMonths();
    const inc = F.incomes.reduce((a, i) => a + i.amount, 0);
    const last = ms[ms.length - 1];
    const min = ms.reduce((a, m) => (m.close < a.close ? m : a), ms[0]);
    const max = Math.max(1, ...ms.map((m) => Math.abs(m.close)));
    const pending = state.trips.reduce((a, t) => a + t.costs.reduce((x, c) => x + dueTotal(c), 0), 0);
    const loose = [];
    state.trips.forEach((t) => t.costs.forEach((c) => { if (!c.paid && !c.due) loose.push({ t, c }); }));
    const row = (label, v, cls = '', extra = '') => `<div class="fr ${cls}"><span>${label}</span>${extra}<b>${v < 0 || Object.is(v, -0) ? '−' : '+'}${money(Math.abs(Math.round(v * 100) / 100))}</b></div>`;
    return `
    <div class="page"><div class="wrap">
      ${topBar()}
      ${pageTitle('Plan <em>financiero</em>', 'Lo que entra, lo que sale y el colchón que nos queda, mes a mes.')}

      ${ready ? `
      <div class="fin-top">
        <div class="clay mini float rv">${icon('piggy')}<b class="${last.close < 0 ? 'neg' : ''}">${money(Math.round(last.close))}</b><small>colchón a fin de año</small></div>
        <div class="clay mini float ${rv(1)}">${icon('flag')}<b class="${min.close < 0 ? 'neg' : ''}">${cap(MONTHS[Number(min.k.slice(5)) - 1])} · ${money(Math.round(min.close))}</b><small>mes más ajustado</small></div>
      </div>
      <div class="clay card fin-chart rv">
        <div class="card-h"><h3>${icon('wallet')} El colchón, mes a mes</h3></div>
        <div class="fin-bars big" role="img" aria-label="Colchón al cierre de cada mes">${ms.map((m) => `<i class="${m.close < 0 ? 'neg' : ''} ${m === min ? 'min' : ''}" style="--h:${Math.max(4, Math.round((Math.abs(m.close) / max) * 100))}%"><span>${compact(Math.round(m.close))}</span><em>${MONTHS[Number(m.k.slice(5)) - 1]}</em></i>`).join('')}</div>
      </div>` : `
      <div class="clay card empty float rv" style="margin-top:18px">${icon('piggy')}<h3>Armemos el plan</h3><p>Dinos cuánto entra al mes, los gastos fijos y lo que tienen ahorrado hoy. Los pagos de los viajes que tengan fecha se suman solos, mes a mes.</p>
        <button class="btn" style="margin-top:16px" data-action="edit-finance">${icon('edit', 'sm')} Configurar</button></div>`}

      <div class="clay card fin-base rv">
        <div class="card-h"><h3>${icon('sliders')} Base de cada mes</h3><button class="knob tint" style="width:38px;height:38px" data-action="edit-finance" aria-label="Editar la base">${icon('edit', 'sm')}</button></div>
        ${F.incomes.filter((i) => i.amount).map((i) => row(esc(i.name || 'Ingreso'), i.amount, 'in')).join('') || '<p class="acts-empty">Sin ingresos todavía.</p>'}
        ${row('Gastos fijos', -F.fixed)}
        <div class="fr total"><span>Libre cada mes</span><b>${money(inc - F.fixed)}</b></div>
        <div class="fr soft"><span>Colchón de hoy</span><b>${money(F.start)}</b></div>
        <p class="hint-in" style="text-align:left">Total pendiente de pagar en los viajes: <b>${money(pending)}</b>. Lo ya pagado sale del colchón de hoy.</p>
      </div>

      ${ms.map((m, i) => {
        const [y, mm] = m.k.split('-').map(Number);
        const alert = m.close < 0 ? `<p class="fin-alert bad">${icon('flag', 'sm')}<span>No alcanza: faltan <b>${money(Math.round(-m.close))}</b>. Toca mover un pago o ahorrar antes.</span></p>`
          : (ready && m === min) ? `<p class="fin-alert warn">${icon('flag', 'sm')}<span>El mes más ajustado: quedan <b>${money(Math.round(m.close))}</b>.</span></p>`
          : (ms[i + 1] && ms[i + 1].trips.length && ready) ? `<p class="fin-alert ok">${icon('heart', 'sm')}<span>Este colchón es el que llevamos a ${esc(ms[i + 1].trips.map((t) => t.name).join(' y '))}.</span></p>` : '';
        return `
        <section class="clay card fmonth rv" id="f-${m.k}">
          <header>
            <span class="fbadge">${MONTHS[mm - 1]}</span>
            <div><h3>${cap(MONTHS_LONG[mm - 1])}${y !== YEAR ? ` ${y}` : ''}</h3>${m.trips.length ? `<small>${m.trips.map((t) => `<i data-theme="${t.theme}"></i>${esc(t.name)}`).join(' · ')}</small>` : ''}</div>
            <b class="${m.close < 0 ? 'neg' : ''}">${money(Math.round(m.close))}</b>
          </header>
          ${row(i === 0 ? 'Colchón de hoy' : 'Colchón que viene', m.open, 'soft')}
          ${m.inc ? row('Ingresos', m.inc, 'in') : ''}
          ${F.fixed ? row('Gastos fijos', -F.fixed) : ''}
          ${m.pays.map((p) => `<div class="fr pay" data-theme="${p.t.theme}"><button class="tick" data-action="toggle-paid" data-trip="${p.t.id}" data-id="${p.c.id}" aria-pressed="false" aria-label="Marcar ${esc(p.c.title)} como pagado">${icon('check')}</button><button class="fr-t" data-action="edit-cost" data-trip="${p.t.id}" data-id="${p.c.id}">${esc(p.c.title)}<small><i></i>${esc(p.t.name)}${p.late ? ' · <em>atrasado</em>' : ''}</small></button><b>−${money(p.c.amount)}</b></div>`).join('')}
          ${m.extras.map((x) => `<div class="fr extra"><button class="fr-t" data-action="edit-extra" data-id="${x.id}">${esc(x.title)}<small>otro gasto del mes</small></button><b>−${money(x.amount)}</b></div>`).join('')}
          <button class="add-row" data-action="new-extra" data-month="${m.k}">${icon('plus', 'sm')} Añadir un gasto del mes</button>
          <div class="fr total"><span>Colchón al cierre</span><b class="${m.close < 0 ? 'neg' : ''}">${money(Math.round(m.close * 100) / 100)}</b></div>
          ${alert}
        </section>`;
      }).join('')}

      ${loose.length ? `
      <div class="clay card rv">
        <div class="card-h"><h3>${icon('calendar')} Pagos sin fecha</h3><span class="muted" style="font-size:.84rem">${money(loose.reduce((a, p) => a + p.c.amount, 0))}</span></div>
        <p class="hint-in" style="text-align:left;margin:-4px 0 8px">Dales un mes de pago y entran solos al plan.</p>
        ${loose.map((p) => `<div class="fr pay" data-theme="${p.t.theme}"><button class="fr-t" data-action="edit-cost" data-trip="${p.t.id}" data-id="${p.c.id}">${esc(p.c.title)}<small><i></i>${esc(p.t.name)}</small></button><b>${money(p.c.amount)}</b></div>`).join('')}
      </div>` : ''}
    </div></div>`;
  }

  function financeForm() {
    const F = finance();
    const inc = [...F.incomes];
    while (inc.length < 3) inc.push({ name: '', amount: '' });
    openSheet(`
      <h2>Base de cada mes</h2>
      <form data-form="finance">
        <div class="field"><span>Lo que entra al mes (en dólares)</span>
          ${inc.map((i, n) => `<div class="row2" style="margin-bottom:8px"><input type="text" name="iname${n}" value="${esc(i.name)}" placeholder="Ingreso ${n + 1}" aria-label="Nombre del ingreso ${n + 1}"><input type="number" name="iamt${n}" value="${esc(i.amount)}" min="0" step="any" inputmode="decimal" placeholder="$0" aria-label="Monto del ingreso ${n + 1}"></div>`).join('')}
        </div>
        <label class="field"><span>Gastos fijos al mes (tarjetas, servicios, transporte…)</span><input type="number" name="fixed" value="${esc(F.fixed || '')}" min="0" step="any" inputmode="decimal" placeholder="$0"></label>
        <label class="field"><span>Colchón de hoy (lo que tienen ahorrado)</span><input type="number" name="start" value="${esc(F.start || '')}" step="any" inputmode="decimal" placeholder="$0"></label>
        <p class="field-hint">Solo se guarda en este teléfono, como todo lo demás.</p>
        <div class="actions"><div class="r"><button type="button" class="btn ghost" data-action="close">Cancelar</button><button class="btn">Guardar</button></div></div>
      </form>`);
  }

  function extraForm(month, x) {
    const d = x || { title: '', amount: '', month };
    const keys = monthKeys().filter((k) => k >= monthKey(today()) || k === d.month);
    openSheet(`
      <h2>${x ? 'Editar gasto del mes' : 'Otro gasto del mes'}</h2>
      <form data-form="extra" data-id="${x ? x.id : ''}">
        <label class="field"><span>¿Qué es?</span><input type="text" name="title" value="${esc(d.title)}" placeholder="Ej. Regalo de cumpleaños" required></label>
        <div class="row2">
          <label class="field"><span>Monto en USD</span><input type="number" name="amount" value="${esc(d.amount)}" min="0" step="any" inputmode="decimal" required placeholder="0"></label>
          <label class="field"><span>Mes</span><select name="month">${keys.map((k) => `<option value="${k}" ${k === d.month ? 'selected' : ''}>${cap(MONTHS_LONG[Number(k.slice(5)) - 1])} ${k.slice(0, 4)}</option>`).join('')}</select></label>
        </div>
        <div class="actions">
          ${x ? `<button type="button" class="btn danger" data-action="del-extra" data-id="${x.id}">${icon('trash', 'sm')} Eliminar</button>` : ''}
          <div class="r"><button type="button" class="btn ghost" data-action="close">Cancelar</button><button class="btn">${x ? 'Guardar' : 'Añadir'}</button></div>
        </div>
      </form>`);
  }

  /* ---------- Pendientes por fase (los que tienen fecha salen en el calendario) ---------- */
  const todoPhase = {};
  function todoPhaseOf(t) {
    if (todoPhase[t.id]) return todoPhase[t.id];
    const k = status(t).key;
    return k === 'now' ? 'durante' : k === 'done' ? 'despues' : 'antes';
  }
  function tabTodo(t) {
    const ph = todoPhaseOf(t);
    const [A, B] = initials();
    const whoLabel = { '': '¿?', a: A, b: B, both: A + B };
    const all = t.checklist;
    const mine = all.filter((c) => c.phase === ph);
    const done = mine.filter((c) => c.done).length;
    const n = mine.length;
    const totalDone = all.filter((c) => c.done).length;
    const cnt = (w) => all.filter((c) => c.who === w && !c.done).length;
    const assigned = all.some((c) => c.who);
    const list = [...mine].sort((a, b) => (a.done - b.done) || ((a.when || '9') < (b.when || '9') ? -1 : (a.when || '9') > (b.when || '9') ? 1 : 0));
    const phaseTitle = { antes: 'Antes de salir', durante: 'Durante el viaje', despues: 'Al volver' }[ph];
    return `
      <div class="clay todo-top float ${rv(0)}">
        <div class="ring">${ringSVG(36, all.length ? totalDone / all.length : 0)}<b><span data-count="${all.length ? Math.round((totalDone / all.length) * 100) : 0}">${all.length ? Math.round((totalDone / all.length) * 100) : 0}</span>%</b></div>
        <div>
          <h3 style="font-size:1.3rem">${all.length ? `${totalDone} de ${all.length} listos` : 'Nada pendiente todavía'}</h3>
          <p class="muted" style="font-size:.85rem;margin-top:4px">${all.length && totalDone === all.length ? '¡Todo preparado!' : 'Toca la etiqueta para decidir quién se encarga.'}</p>
          ${assigned ? `<div class="who-sum"><span>${esc(A)}: ${cnt('a')}</span><span>${esc(B)}: ${cnt('b')}</span><span>Ambos: ${cnt('both')}</span></div>` : ''}
        </div>
      </div>
      <div class="seg phase-seg" role="group" aria-label="Fase del viaje">${PHASES.map(([k, l, ic]) => {
        const m = all.filter((c) => c.phase === k);
        return `<button class="${k === ph ? 'on' : ''}" data-action="todo-phase" data-trip="${t.id}" data-p="${k}" aria-pressed="${k === ph}">${icon(ic, 'sm')}${l}<i>${m.length ? `${m.filter((c) => c.done).length}/${m.length}` : 0}</i></button>`;
      }).join('')}</div>
      <div class="clay card rv" style="padding:14px 12px 6px 16px">
        <div class="card-h" style="margin-bottom:4px"><h3>${phaseTitle}</h3><span class="muted" style="font-size:.84rem">${n ? `${done} de ${n}` : ''}</span></div>
        ${list.map((c) => `
          <div class="todo ${c.done ? 'done' : ''}">
            <label><input type="checkbox" data-action="toggle-todo" data-trip="${t.id}" data-id="${c.id}" ${c.done ? 'checked' : ''}><span>${esc(c.text)}</span></label>
            <button class="when ${c.when ? 'set' : ''}" data-action="edit-task" data-trip="${t.id}" data-id="${c.id}" aria-label="${c.when ? `Programado ${esc(whenLabel(c.when))}. Editar` : 'Ponerle fecha o editar'}">${c.when ? esc(shortWhen(c.when)) : icon('calPlus', 'sm')}</button>
            <button class="who ${c.who}" data-pop="w${c.id}" data-action="who" data-trip="${t.id}" data-id="${c.id}" aria-label="Quién se encarga: ${c.who ? whoLabel[c.who] : 'sin asignar'}">${esc(whoLabel[c.who])}</button>
          </div>`).join('') || `<p class="acts-empty">Aún no hay nada aquí. Escribe uno abajo o usa la lista sugerida.</p>`}
        <form class="inline" data-form="todo" data-trip="${t.id}" style="margin:8px 0 10px">
          <input type="text" name="text" placeholder="${{ antes: 'Algo que no se nos puede olvidar…', durante: 'Algo para hacer allá…', despues: 'Algo para cuando volvamos…' }[ph]}" autocomplete="off" required aria-label="Nuevo pendiente">
          <button class="btn" aria-label="Añadir">${icon('plus', 'sm')}</button>
        </form>
      </div>
      <button class="add-line" data-action="suggest" data-trip="${t.id}">${icon('sparkles')} Lista sugerida: ${phaseTitle.toLowerCase()}</button>
      ${n ? `<p class="hint">Toca el calendario de un pendiente para darle fecha: aparecerá en el calendario del año.</p>` : ''}`;
  }

  /* ---------- Recuerdos ---------- */
  function tabAlbum(t) {
    const m = t.memory;
    const st = status(t);
    const withCoords = m.places.filter((p) => p.lat != null);
    if (withCoords.length) later(() => { const el = document.getElementById('placesMap'); if (el) mountMap(el, { trips: [], places: withCoords }); });
    const rot = [-2, 1.6, -1, 2.2, -1.6, 1];
    return `
      ${st.key !== 'done' && st.key !== 'now' ? `<p class="hint" style="margin:0 0 14px">Este espacio se llena durante y después del viaje.</p>` : ''}
      <div class="clay card ${rv(0)}" style="text-align:center">
        <h3 style="font-size:1.25rem">¿Qué tal estuvo?</h3>
        <div class="hearts">${[1, 2, 3, 4, 5].map((v) => `<button class="${m.rating >= v ? 'on' : ''}" data-pop="h${v}" data-action="rate" data-trip="${t.id}" data-v="${v}" aria-label="${v} de 5">${icon('heart')}</button>`).join('')}</div>
      </div>

      <div class="clay card ${rv(0)}">
      <div class="card-h"><h3>${icon('image')} Fotos</h3><span class="muted" style="font-size:.84rem">${m.photos.length ? plural(m.photos.length, 'foto', 'fotos') : ''}</span></div>
      <div class="polaroids">
        <button class="pol add" data-action="add-photo" data-trip="${t.id}">${icon('camera')}<span>Añadir fotos</span></button>
        ${m.photos.map((p, i) => `
          <button class="pol rv" style="--r:${rot[i % rot.length]}deg;--d:${Math.min(i, 8) * 60}ms" data-action="view-photo" data-trip="${t.id}" data-i="${i}">
            <img data-photo="${p.id}" alt="${esc(p.caption || 'Foto de ' + t.name)}">
            <figcaption>${esc(p.caption || '')}</figcaption>
          </button>`).join('')}
      </div>
      </div>

      <div class="clay card ${rv(0)}">
        <div class="card-h"><h3>${icon('heart')} Nuestro diario</h3></div>
        <textarea class="note" data-mem="diary" data-trip="${t.id}" placeholder="El mejor momento, la comida más rica, lo que nos hizo reír…" aria-label="Diario del viaje">${esc(m.diary)}</textarea>
      </div>

      <div class="clay card ${rv(0)}">
        <div class="card-h"><h3>${icon('pin')} Lugares que visitamos</h3></div>
        <div class="places">${m.places.map((p) => `<span class="place">${p.lat != null ? icon('pin', 'xs') : ''}${esc(p.name)}<button data-action="del-place" data-trip="${t.id}" data-id="${p.id}" aria-label="Quitar ${esc(p.name)}">${icon('x')}</button></span>`).join('') || '<span class="muted" style="font-size:.88rem">Restaurantes, miradores, playas, calles…</span>'}</div>
        <form class="inline" data-form="place" data-trip="${t.id}">
          <input type="text" name="text" placeholder="Ej. Monserrate" autocomplete="off" required aria-label="Nuevo lugar">
          <button class="btn" aria-label="Añadir">${icon('plus', 'sm')}</button>
        </form>
        ${withCoords.length ? `<div class="map-wrap" style="margin-top:14px">${mapStyleSwitch()}<div class="map" id="placesMap" style="height:260px;border-radius:20px;overflow:hidden"></div></div>` : ''}
      </div>`;
  }

  /* =================================================================
     Mapas (Leaflet, se carga solo cuando hace falta)
     ================================================================= */
  const mapStyle = () => localStorage.getItem('mapStyle') || 'sat';
  function mapStyleSwitch() {
    const s = mapStyle();
    return `<div class="map-style" role="group" aria-label="Estilo del mapa"><button class="${s === 'sat' ? 'on' : ''}" data-action="map-style" data-style="sat" aria-pressed="${s === 'sat'}">Satélite</button><button class="${s === 'map' ? 'on' : ''}" data-action="map-style" data-style="map" aria-pressed="${s === 'map'}">Mapa</button></div>`;
  }

  let leafletPromise;
  function leaflet() {
    return leafletPromise || (leafletPromise = new Promise((res, rej) => {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(css);
      const s = document.createElement('script');
      s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      s.onload = () => res(window.L);
      s.onerror = () => { leafletPromise = null; rej(new Error('leaflet')); };
      document.head.appendChild(s);
    }));
  }

  // Arco suave entre dos puntos (para dibujar las rutas)
  function arc(a, b, bend = 0.18, n = 32) {
    const [y1, x1] = a, [y2, x2] = b;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const dx = x2 - x1, dy = y2 - y1;
    const cx = mx - dy * bend, cy = my + dx * bend;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pts.push([(1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2, (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2]);
    }
    return pts;
  }

  async function mountMap(el, { trips = [], places = [], route = false, still = false, wheel = false }) {
    let L;
    try { L = await leaflet(); } catch (e) {
      el.innerHTML = `<div class="empty">${icon('map')}<p>El mapa necesita conexión a internet.</p></div>`;
      return;
    }
    if (!el.isConnected) return;
    const dark = document.body.dataset.mode === 'dark';
    const sat = mapStyle() === 'sat';
    // Los mapas que se pueden mover tienen botones + / −, zoom con dos dedos y, en el mapa grande, con la rueda del ratón
    const opts = { zoomControl: !still, scrollWheelZoom: !!wheel, attributionControl: true, fadeAnimation: false, zoomAnimation: !still };
    if (still) Object.assign(opts, { dragging: false, touchZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false, tap: false });
    const m = L.map(el, opts);
    if (!still) m.zoomControl.setPosition('bottomright');
    if (sat) {
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Imágenes © Esri', className: 'tiles-sat' }).addTo(m);
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19 }).addTo(m);
    } else {
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap', maxZoom: 19, className: dark ? 'tiles-dark' : 'tiles-light' }).addTo(m);
    }
    maps.push(m);
    const accent = getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#1f4f7a';
    const pts = [];
    const seen = new Map();
    const stops = [];
    for (const t of trips) {
      if (t.lat == null) continue;
      const k = t.lat.toFixed(2) + t.lng.toFixed(2);
      const n = seen.get(k) || 0;
      seen.set(k, n + 1);
      const lat = t.lat + n * 0.45, lng = t.lng + n * 0.9;
      const src = await coverURL(t, 'thumb');
      const ic = L.divIcon({ className: 'pin-photo', html: `<div class="pin-in">${src ? `<img src="${esc(src)}" alt="">` : ''}</div>`, iconSize: null });
      L.marker([lat, lng], { icon: ic, title: t.name, keyboard: !still }).addTo(m)
        .bindPopup(`<b>${esc(t.name)}</b><br>${esc(dateText(t))}<br><a href="#/viaje/${t.id}">Ver viaje →</a>`);
      pts.push([lat, lng]);
      stops.push([t.lat, t.lng]);
    }
    if (route && stops.length) {
      const home = state.home || window.SEED.home;
      const chain = [[home.lat, home.lng], ...stops];
      const line = [];
      for (let i = 1; i < chain.length; i++) {
        if (chain[i][0] === chain[i - 1][0] && chain[i][1] === chain[i - 1][1]) continue;
        line.push(...arc(chain[i - 1], chain[i], i % 2 ? 0.2 : -0.2));
      }
      if (line.length) L.polyline(line, { color: sat ? '#ffffff' : accent, weight: 2.5, opacity: 0.95, className: 'route-line', interactive: false }).addTo(m);
      L.marker([home.lat, home.lng], { icon: L.divIcon({ className: 'pin-home', html: `<svg viewBox="0 0 24 24">${ICONS.heart}</svg>`, iconSize: null }), title: home.name, keyboard: false, interactive: !still }).addTo(m).bindPopup(`<b>Casa</b><br>${esc(home.name)}`);
      pts.push([home.lat, home.lng]);
    }
    for (const p of places) {
      if (p.lat == null) continue;
      L.marker([p.lat, p.lng], { icon: L.divIcon({ className: 'pin-dot', iconSize: null }), title: p.name }).addTo(m)
        .bindPopup(`<b>${esc(p.name)}</b>${p.trip ? `<br>${esc(p.trip)}` : ''}`);
      pts.push([p.lat, p.lng]);
    }
    if (!maps.includes(m)) return;
    if (pts.length === 1) m.setView(pts[0], places.length ? 14 : 9, { animate: false });
    else if (pts.length) m.fitBounds(pts, { paddingTopLeft: [40, 110], paddingBottomRight: [40, 30], maxZoom: 14, animate: false });
    else m.setView([8, -68], 5, { animate: false });
    setTimeout(() => { if (maps.includes(m)) m.invalidateSize({ animate: false }); }, 80);
  }

  async function geocode(q) {
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=es&q=${encodeURIComponent(q)}`);
      const j = await r.json();
      if (j && j[0]) return { lat: Number(j[0].lat), lng: Number(j[0].lon) };
    } catch (e) { /* sin conexión */ }
    return null;
  }

  /* =================================================================
     Clima (Open-Meteo)
     ================================================================= */
  function wmoIcon(code) {
    if (code == null) return 'cloudSun';
    if (code <= 1) return 'sun';
    if (code <= 3) return 'cloudSun';
    if (code <= 48) return 'cloud';
    if (code >= 95) return 'storm';
    return 'rain';
  }

  async function getWeather(t) {
    if (t.lat == null) return null;
    const r = tripRange(t);
    const now = today();
    let s, e, mode;
    if (!r.tbd && daysBetween(now, r.s) <= 15 && daysBetween(now, r.e) >= 0) {
      mode = 'forecast';
      s = r.s < now ? now : r.s;
      e = r.e > addDays(now, 15) ? addDays(now, 15) : r.e;
    } else if (!r.tbd) {
      mode = 'archive';
      let back = 1;
      while (daysBetween(new Date(r.e.getFullYear() - back, r.e.getMonth(), r.e.getDate()), now) < 7) back++;
      s = new Date(r.s.getFullYear() - back, r.s.getMonth(), r.s.getDate());
      e = new Date(r.e.getFullYear() - back, r.e.getMonth(), r.e.getDate());
    } else if (t.month) {
      mode = 'archive';
      let y = YEAR - 1;
      while (daysBetween(new Date(y, t.month - 1, 28), now) < 7) y--;
      s = new Date(y, t.month - 1, 1);
      e = new Date(y, t.month - 1, 28);
    } else return null;

    const key = `wx:${t.lat.toFixed(2)},${t.lng.toFixed(2)}:${iso(s)}:${iso(e)}:${mode}`;
    try {
      const c = JSON.parse(localStorage.getItem(key));
      if (c && Date.now() - c.at < 12 * 3600e3) return c.data;
    } catch (err) { /* sin caché */ }

    const base = mode === 'forecast' ? 'https://api.open-meteo.com/v1/forecast' : 'https://archive-api.open-meteo.com/v1/archive';
    const daily = mode === 'forecast'
      ? 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max'
      : 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum';
    const res = await fetch(`${base}?latitude=${t.lat}&longitude=${t.lng}&daily=${daily}&timezone=auto&start_date=${iso(s)}&end_date=${iso(e)}`);
    if (!res.ok) throw new Error('wx');
    const d = (await res.json()).daily;
    const avg = (a) => { const v = a.filter((x) => x != null); return Math.round(v.reduce((x, y) => x + y, 0) / Math.max(1, v.length)); };
    const freq = {};
    d.weather_code.filter((x) => x != null).forEach((c) => { const k = wmoIcon(c); freq[k] = (freq[k] || 0) + 1; });
    const data = {
      mode, year: s.getFullYear(),
      max: avg(d.temperature_2m_max), min: avg(d.temperature_2m_min),
      icon: Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] || 'cloudSun',
      days: d.time.length,
      rainy: mode === 'archive' ? d.precipitation_sum.filter((x) => x >= 1).length : null,
      prob: mode === 'forecast' ? Math.max(0, ...d.precipitation_probability_max.filter((x) => x != null)) : null
    };
    try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), data })); } catch (err) { /* lleno */ }
    return data;
  }

  // Clima real de ahora mismo en el destino (Open-Meteo), renovado cada 20 minutos
  const WMO_TXT = [[0, 'Despejado'], [1, 'Casi despejado'], [2, 'Parcialmente nublado'], [3, 'Nublado'], [48, 'Neblina'], [57, 'Llovizna'], [67, 'Lluvia'], [77, 'Nieve'], [82, 'Chubascos'], [86, 'Nieve'], [99, 'Tormenta']];
  const wmoText = (c) => (WMO_TXT.find(([k]) => c <= k) || [0, ''])[1];
  async function getNow(t, force) {
    if (t.lat == null) return null;
    const key = `now:${t.lat.toFixed(2)},${t.lng.toFixed(2)}`;
    try {
      const c = JSON.parse(localStorage.getItem(key));
      if (!force && c && Date.now() - c.at < 20 * 60e3) return c;
    } catch (e) { /* sin caché */ }
    try {
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${t.lat}&longitude=${t.lng}&current=temperature_2m,apparent_temperature,weather_code,is_day,relative_humidity_2m&timezone=auto`);
      const j = (await r.json()).current;
      const c = { at: Date.now(), temp: Math.round(j.temperature_2m), feel: Math.round(j.apparent_temperature), code: j.weather_code, day: j.is_day, hum: j.relative_humidity_2m, local: j.time };
      localStorage.setItem(key, JSON.stringify(c));
      return c;
    } catch (e) {
      try { return JSON.parse(localStorage.getItem(key)); } catch (e2) { return null; }
    }
  }

  async function fillWeather(t, force) {
    const el = document.getElementById('wx');
    if (!el) return;
    const [now, w] = await Promise.all([getNow(t, force), getWeather(t).catch(() => null)]);
    if (!el.isConnected) return;
    el.classList.remove('shimmer');
    if (!now && !w) {
      el.innerHTML = `<small>Clima</small><div class="t">${icon('cloudSun')}<b>—</b></div><p>${t.lat == null ? 'Agrega el lugar para verlo' : 'Sin conexión por ahora'}</p>`;
      return;
    }
    const city = CITY[t.dest] || (t.place || '').split(',')[0];
    const nowIcon = now ? (!now.day && now.code <= 2 ? 'moon' : wmoIcon(now.code)) : 'cloudSun';
    const hour = now && now.local ? now.local.slice(11, 16) : '';
    const trip = w ? (w.mode === 'forecast' ? `Pronóstico del viaje: ${w.max}°/${w.min}°, lluvia hasta ${w.prob}%` : `Para el viaje: ~${w.max}°/${w.min}° (${w.rainy} de ${w.days} días con lluvia en ${w.year})`) : '';
    el.innerHTML = now ? `
      <small><i class="live"></i>Ahora en ${esc(city)}${hour ? ` · ${hour}` : ''}</small>
      <div class="t">${icon(nowIcon)}<b>${now.temp}°</b></div>
      <p class="wx-now">${esc(wmoText(now.code))} · sensación ${now.feel}°</p>
      ${trip ? `<p class="wx-trip">${esc(trip)}</p>` : ''}` : `
      <small>${w.mode === 'forecast' ? 'Pronóstico' : 'Clima esperado'}</small>
      <div class="t">${icon(w.icon)}<b>${w.max}°</b><span>/${w.min}°</span></div>
      <p>${esc(trip)}</p>`;
  }
  // Se renueva solo mientras miras un viaje, y al volver a la app
  setInterval(() => { const t = parseRoute().view === 'trip' && findTrip(parseRoute().id); if (t && !document.hidden) fillWeather(t, true); }, 20 * 60e3);
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; const r = parseRoute(); if (r.view === 'trip') fillWeather(findTrip(r.id)); });

  /* =================================================================
     Compartir y calendario
     ================================================================= */
  function planText(t) {
    const lines = [`${t.name} · ${t.place}`, dateText(t) + (tripDays(t) ? ` (${plural(tripDays(t), 'día', 'días')})` : ''), ''];
    const groups = dayGroups(t);
    if (groups.length) {
      lines.push('ITINERARIO');
      groups.forEach((g) => {
        const d = parseD(g.date);
        lines.push(d ? cap(`${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`) : 'General del viaje');
        g.items.forEach((it) => lines.push(`• ${it.time ? it.time + ' ' : ''}${it.title}`));
        lines.push('');
      });
    }
    if (t.costs.length) {
      lines.push('GASTOS');
      t.costs.forEach((c) => lines.push(`• ${c.title} — ${money(c.amount)}${c.paid ? ' ✓ pagado' : c.parts ? ` (en ${c.parts.length} cuotas: ${c.parts.map((p) => shortWhen(p.due) + (p.paid ? ' ✓' : '')).join(', ')})` : c.due ? ` (pagar ${whenLabel(c.due)})` : ''}`));
      lines.push(`Total: ${money(total(t))} · pagado ${money(paidTotal(t))}`);
    }
    return lines.join('\n').trim();
  }

  async function shareTrip(t) {
    const text = planText(t);
    try {
      if (navigator.share) { await navigator.share({ title: t.name, text }); return; }
    } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text); toast('Plan copiado: pégalo donde quieras'); }
    catch (e) { toast('No se pudo copiar el plan'); }
  }

  function icsTrip(t) {
    const r = tripRange(t);
    const pad = (n) => String(n).padStart(2, '0');
    const d8 = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    const escI = (s) => String(s).replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
    const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const ev = [];
    const allDay = (id, s, e, title, desc = '') => ev.push('BEGIN:VEVENT', `UID:${t.id}-${id}@viajes2027`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d8(s)}`, `DTEND;VALUE=DATE:${d8(addDays(e, 1))}`, `SUMMARY:${escI(title)}`, `DESCRIPTION:${escI(desc)}`, 'END:VEVENT');
    if (!r.tbd) allDay('trip', r.s, r.e, t.name, planText(t));
    t.items.filter((i) => i.date && i.time).forEach((i) => {
      const [h, mi] = i.time.split(':').map(Number);
      const s = parseD(i.date); s.setHours(h, mi);
      const e = new Date(s.getTime() + 3600e3);
      const dt = (d) => `${d8(d)}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
      ev.push('BEGIN:VEVENT', `UID:${t.id}-${i.id}@viajes2027`, `DTSTAMP:${stamp}`, `DTSTART:${dt(s)}`, `DTEND:${dt(e)}`, `SUMMARY:${escI(i.title)}`, `DESCRIPTION:${escI(i.note || '')}`, 'END:VEVENT');
    });
    // Acciones y pagos con día exacto
    t.checklist.filter((c) => c.when && c.when.length === 10).forEach((c) => allDay(c.id, parseD(c.when), parseD(c.when), `${c.text} (${t.name})`));
    t.costs.forEach((c) => pays(c).filter((p) => p.due && p.due.length === 10).forEach((p) => allDay(p.id, parseD(p.due), parseD(p.due), `Pagar: ${c.title}${p.of ? ` (${p.n}/${p.of})` : ''} (${t.name})`, money(p.amount))));
    if (!ev.length) { toast('Primero hay que definir las fechas'); return; }
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//Viajes ${YEAR}//ES`, 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = `${t.id}.ics`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast('Abre el archivo para añadirlo a tu calendario');
  }

  /* =================================================================
     Celebraciones
     ================================================================= */
  function confetti() {
    if (REDUCED) return;
    const box = document.createElement('div');
    box.className = 'confetti';
    const cs = getComputedStyle(document.body);
    const colors = [cs.getPropertyValue('--accent'), cs.getPropertyValue('--accent-2'), '#e04a6a', '#f2c14e', '#ffffff'];
    for (let i = 0; i < 70; i++) {
      const s = document.createElement('i');
      s.style.left = Math.random() * 100 + 'vw';
      s.style.background = colors[i % colors.length];
      s.style.setProperty('--x', (Math.random() * 30 - 15) + 'vw');
      s.style.setProperty('--r', (Math.random() * 900 - 450) + 'deg');
      s.style.setProperty('--t', (1.6 + Math.random() * 1.4) + 's');
      s.style.setProperty('--dl', (Math.random() * 0.4) + 's');
      box.appendChild(s);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 3400);
  }

  function burst(x, y) {
    if (REDUCED) return;
    const b = document.createElement('div');
    b.className = 'burst';
    b.style.left = x + 'px';
    b.style.top = y + 'px';
    for (let i = 0; i < 10; i++) {
      const s = document.createElement('i');
      const a = (i / 10) * Math.PI * 2;
      s.style.setProperty('--x', Math.cos(a) * 46 + 'px');
      s.style.setProperty('--y', Math.sin(a) * 46 + 'px');
      if (i % 2) s.style.background = '#f2a0b4';
      b.appendChild(s);
    }
    document.body.appendChild(b);
    setTimeout(() => b.remove(), 800);
  }

  /* =================================================================
     Hojas: formularios y ajustes
     ================================================================= */
  function openSheet(html, theme) {
    $modal.innerHTML = `<div class="sheet"><div class="grab"></div>${html}</div>`;
    if (theme) $modal.dataset.theme = theme; else delete $modal.dataset.theme;
    if (!$modal.open) $modal.showModal();
  }
  function closeSheet() { if ($modal.open) $modal.close(); }
  $modal.addEventListener('click', (e) => { if (e.target === $modal) closeSheet(); });

  function tripForm(t) {
    const isNew = !t;
    const d = t || { name: '', place: '', origin: ((state.home || {}).code || '').toUpperCase(), dest: '', start: '', end: '', month: null, theme: 'clasico', song: '', currency: '' };
    const hasDate = isNew || !!d.start;
    openSheet(`
      <h2>${isNew ? 'Nuevo viaje' : 'Editar viaje'}</h2>
      <form data-form="trip" data-id="${isNew ? '' : d.id}">
        ${isNew && templates().length ? `<div class="field"><span>Empezar desde</span>
          <div class="tpl-pick">
            <label class="opt"><input type="radio" name="tpl" value="" checked><span>${icon('plus', 'xs')} En blanco</span></label>
            ${templates().map((x) => `<label class="opt" data-theme="${x.theme}"><input type="radio" name="tpl" value="${x.id}"><span><i></i>${esc(x.name)}</span></label>`).join('')}
          </div>
          <small class="tpl-info muted" data-tpl-info></small>
        </div>` : ''}
        <label class="field"><span>Nombre del viaje</span><input type="text" name="name" value="${esc(d.name)}" placeholder="Ej. Escapada a Mérida" required></label>
        <label class="field"><span>Lugar (se usa para el mapa y el clima)</span><input type="text" name="place" value="${esc(d.place)}" placeholder="Ciudad, país" required></label>
        <div class="row2">
          <label class="field"><span>Desde (código)</span><input type="text" name="origin" value="${esc(d.origin)}" maxlength="4" placeholder="${esc(((state.home || {}).code || 'CCS').toUpperCase())}" autocapitalize="characters"></label>
          <label class="field"><span>Hacia (código)</span><input type="text" name="dest" value="${esc(d.dest)}" maxlength="4" placeholder="MRD" autocapitalize="characters"></label>
        </div>
        <label class="switch">Ya tenemos fechas<input type="checkbox" name="hasDate" ${hasDate ? 'checked' : ''} data-action="toggle-date"></label>
        <div class="row2" data-dates ${hasDate ? '' : 'hidden'}>
          <label class="field"><span>Salida</span><input type="date" name="start" value="${esc(d.start || '')}"></label>
          <label class="field"><span>Regreso</span><input type="date" name="end" value="${esc(d.end || '')}"></label>
        </div>
        <label class="field" data-month ${hasDate ? 'hidden' : ''}><span>Mes aproximado</span>
          <select name="month"><option value="">Sin definir</option>${MONTHS_LONG.map((m, i) => `<option value="${i + 1}" ${d.month === i + 1 ? 'selected' : ''}>${cap(m)}</option>`).join('')}</select>
        </label>
        <div class="field"><span>Temática</span>
          <div class="themes">${Object.entries(THEMES).map(([k, v]) => `
            <label class="opt" data-theme="${k}"><input type="radio" name="theme" value="${k}" ${d.theme === k ? 'checked' : ''}><span><i></i>${v.label}</span></label>`).join('')}
          </div>
        </div>
        <label class="field"><span>Moneda local (para el conversor)</span>
          <select name="currency">${Object.entries(CURRENCIES).map(([k, v]) => `<option value="${k}" ${d.currency === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
        </label>
        <label class="field"><span>Canción del viaje (opcional)</span><input type="text" name="song" value="${esc(d.song)}" placeholder="Canción · Artista"></label>
        ${isNew ? '' : `<button type="button" class="add-row" data-action="save-template" data-trip="${d.id}">${icon('copy', 'sm')} Guardar como plantilla para otros viajes</button>`}
        <div class="actions">
          ${isNew ? '' : `<button type="button" class="btn danger" data-action="del-trip" data-trip="${d.id}">${icon('trash', 'sm')} Eliminar</button>`}
          <div class="r"><button type="button" class="btn ghost" data-action="close">Cancelar</button><button class="btn">${isNew ? 'Crear' : 'Guardar'}</button></div>
        </div>
      </form>`, d.theme);
  }

  /* ---------- Plantillas: un viaje que se repite sirve de base para el siguiente ---------- */
  const templates = () => (state.templates = Array.isArray(state.templates) ? state.templates : []);
  const pad2 = (n) => String(n).padStart(2, '0');
  const ymNum = (ym) => { const [y, m] = ym.split('-').map(Number); return y * 12 + (m - 1); };
  const ymOf = (n) => `${Math.floor(n / 12)}-${pad2((n % 12) + 1)}`;
  const refMonth = (t) => (t.start ? t.start.slice(0, 7) : t.month ? `${YEAR}-${pad2(t.month)}` : null);
  // Una fecha 'YYYY-MM' o 'YYYY-MM-DD' se guarda como "tantos meses antes/después del viaje"
  const relWhen = (w, ref) => (w && ref ? { m: ymNum(w.slice(0, 7)) - ymNum(ref), d: w.length > 7 ? Number(w.slice(8, 10)) : 0 } : null);
  function absWhen(rel, ref) {
    if (!rel || !ref) return '';
    const ym = ymOf(ymNum(ref) + rel.m);
    if (!rel.d) return ym;
    const [y, m] = ym.split('-').map(Number);
    return `${ym}-${pad2(Math.min(rel.d, new Date(y, m, 0).getDate()))}`;
  }

  function templateCounts(x) {
    return [[x.costs.length, 'gasto', 'gastos'], [x.checklist.length, 'pendiente', 'pendientes'], [x.items.length, 'actividad', 'actividades'], [x.ideas.length, 'idea', 'ideas']]
      .filter(([n]) => n).map(([n, a, b]) => plural(n, a, b)).join(' · ') || 'Solo los datos básicos';
  }

  function templateForm(t) {
    const opts = [['costs', 'Gastos', t.costs.length], ['checklist', 'Pendientes', t.checklist.length], ['items', 'Itinerario', t.items.length], ['ideas', 'Ideas', t.ideas.length]];
    openSheet(`
      <h2>Guardar como plantilla</h2>
      <p class="hint-s" style="margin-bottom:14px">Guarda la estructura de “${esc(t.name)}” para usarla en viajes parecidos. Se copia sin checks ni pagos marcados; las fechas se acomodan solas al nuevo viaje.</p>
      <form data-form="template" data-trip="${t.id}">
        <label class="field"><span>Nombre de la plantilla</span><input type="text" name="name" value="${esc('Como ' + t.name)}" required></label>
        ${opts.map(([k, l, n]) => `<label class="switch">${l} <small class="muted">(${n})</small><input type="checkbox" name="${k}" ${n ? 'checked' : 'disabled'}></label>`).join('')}
        <div class="actions"><div class="r"><button type="button" class="btn ghost" data-action="edit-trip" data-trip="${t.id}">Volver</button><button class="btn">Guardar plantilla</button></div></div>
      </form>`, t.theme);
  }

  function submitTemplate(form) {
    const t = findTrip(form.dataset.trip);
    const f = new FormData(form);
    const ref = refMonth(t);
    const r0 = tripRange(t);
    const x = {
      id: uid(), name: (f.get('name') || '').trim() || 'Plantilla', from: t.name, created: Date.now(),
      place: t.place, origin: t.origin, dest: t.dest, theme: t.theme, currency: t.currency, song: '',
      days: tripDays(t) || 0,
      costs: f.get('costs') ? t.costs.map((c) => ({ title: c.title, amount: c.amount, cat: c.cat, pocket: !!c.pocket, note: c.note, link: c.link, rel: relWhen(c.due, ref), parts: c.parts ? c.parts.map((p) => ({ amount: p.amount, rel: relWhen(p.due, ref) })) : null })) : [],
      checklist: f.get('checklist') ? t.checklist.map((c) => ({ text: c.text, phase: c.phase, who: c.who, rel: relWhen(c.when, ref) })) : [],
      items: f.get('items') ? t.items.map((i) => ({ title: i.title, cat: i.cat, time: i.time, note: i.note, link: i.link, day: i.date && r0.s ? daysBetween(r0.s, parseD(i.date)) : null })) : [],
      ideas: f.get('ideas') ? t.ideas.map((i) => ({ title: i.title, cat: i.cat, cost: i.cost })) : []
    };
    templates().push(x);
    save(); closeSheet();
    toast('Plantilla guardada. Úsala al crear un viaje nuevo');
  }

  // Copia el contenido de la plantilla en el viaje, con las fechas trasladadas al nuevo viaje
  function applyTemplate(t, x) {
    const ref = refMonth(t);
    const r0 = tripRange(t);
    const n = tripDays(t);
    t.costs.push(...x.costs.map((c) => {
      const parts = c.parts && ref ? c.parts.map((p) => ({ id: uid(), amount: p.amount, paid: false, due: absWhen(p.rel, ref) })) : undefined;
      return { id: uid(), title: c.title, amount: c.amount, cat: c.cat, pocket: !!c.pocket, note: c.note || '', link: c.link || '', paid: false, due: absWhen(c.rel, ref), parts };
    }));
    t.checklist.push(...x.checklist.map((c) => ({ id: uid(), text: c.text, phase: c.phase, who: c.who || '', done: false, when: absWhen(c.rel, ref) })));
    t.items.push(...x.items.map((i) => ({ id: uid(), title: i.title, cat: i.cat, time: i.time || '', note: i.note || '', link: i.link || '', done: false,
      date: i.day != null && r0.s && i.day < n ? iso(addDays(r0.s, Math.max(0, i.day))) : null })));
    const have = new Set(t.ideas.map((i) => i.title));
    t.ideas.push(...x.ideas.filter((i) => !have.has(i.title)).map((i) => ({ id: uid(), title: i.title, cat: i.cat, cost: i.cost })));
    normalizeTrip(t);
  }

  function templatesSection() {
    const list = templates();
    if (!list.length) return '';
    return `
      <section class="ph-set">
        <h3>Plantillas de viaje</h3>
        <p class="hint-s">Aparecen al crear un viaje nuevo. Para guardar otra, entra a un viaje → editar → “Guardar como plantilla”.</p>
        <div class="ph-trips">${list.map((x) => `
          <div class="ph-trip tpl-row" data-theme="${x.theme}">
            <span class="tpl-ic">${icon(THEMES[x.theme] ? THEMES[x.theme].icon : 'pin')}</span>
            <div class="ph-tx"><b>${esc(x.name)}</b><small>${esc(templateCounts(x))}</small></div>
            <button class="knob" data-action="del-template" data-id="${x.id}" aria-label="Eliminar la plantilla ${esc(x.name)}">${icon('trash', 'sm')}</button>
          </div>`).join('')}
        </div>
      </section>`;
  }

  function itemForm(t, it, presetDate, idea) {
    const isNew = !it;
    const groups = dayGroups(t);
    const r = tripRange(t);
    const fallbackDate = groups.length ? groups[groups.length - 1].date || null : (r.tbd ? null : t.start);
    const d = it || { title: idea ? idea.title : '', cat: idea ? idea.cat : 'actividades', date: presetDate !== undefined ? presetDate : fallbackDate, time: '', note: idea && idea.cost ? `Costo aproximado: $${idea.cost} por persona` : '', link: '' };
    let dateField;
    if (!r.tbd) {
      const opts = [['', 'General del viaje']];
      for (let x = r.s, n = 1; x <= r.e; x = addDays(x, 1), n++) opts.push([iso(x), `Día ${n} · ${WEEKDAYS[x.getDay()].slice(0, 3)} ${fmtShort(x)}`]);
      if (d.date && !opts.some(([v]) => v === d.date)) { const x = parseD(d.date); opts.push([d.date, fmtShort(x) + ' ' + x.getFullYear()]); }
      dateField = `<select name="date">${opts.map(([v, l]) => `<option value="${v}" ${(d.date || '') === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    } else {
      dateField = `<input type="date" name="date" value="${esc(d.date || '')}">`;
    }
    openSheet(`
      <h2>${isNew ? 'Añadir al itinerario' : 'Editar plan'}</h2>
      <form data-form="item" data-trip="${t.id}" data-id="${isNew ? '' : it.id}" data-idea="${idea ? idea.id : ''}">
        <label class="field"><span>¿Qué vamos a hacer?</span><input type="text" name="title" value="${esc(d.title)}" placeholder="Ej. Subir a Monserrate" required></label>
        <div class="field"><span>Tipo</span>
          <div class="chips">${Object.entries(CATS).map(([k, c]) => `<label class="opt"><input type="radio" name="cat" value="${k}" ${d.cat === k ? 'checked' : ''}><span>${icon(c.icon, 'sm')} ${c.label}</span></label>`).join('')}</div>
        </div>
        <div class="row2">
          <label class="field"><span>Día</span>${dateField}</label>
          <label class="field"><span>Hora (opcional)</span><input type="time" name="time" value="${esc(d.time)}"></label>
        </div>
        <label class="field"><span>Enlace (reserva, boleto, ubicación…)</span><input type="text" name="link" value="${esc(d.link)}" inputmode="url" placeholder="https://…" autocapitalize="off"></label>
        <label class="field"><span>Notas (dirección, código de reserva, teléfono…)</span><textarea class="input" name="note" placeholder="Opcional">${esc(d.note)}</textarea></label>
        <p class="field-hint">Los costos se anotan aparte, en Gastos.</p>
        <div class="actions">
          ${isNew ? '' : `<button type="button" class="btn danger" data-action="del-item" data-trip="${t.id}" data-id="${it.id}">${icon('trash', 'sm')} Eliminar</button>`}
          <div class="r"><button type="button" class="btn ghost" data-action="close">Cancelar</button><button class="btn">${isNew ? 'Añadir' : 'Guardar'}</button></div>
        </div>
      </form>`, t.theme);
  }

  // Cuándo: un mes (YYYY-MM) o un día exacto (YYYY-MM-DD)
  function monthOptions(extra = []) {
    const now = today();
    const keys = [];
    for (let x = new Date(now.getFullYear(), now.getMonth() - 1, 1); x <= new Date(YEAR, 11, 1); x = new Date(x.getFullYear(), x.getMonth() + 1, 1)) keys.push(monthKey(x));
    extra.forEach((k) => { if (k && !keys.includes(k)) keys.push(k); });
    return keys.sort();
  }
  function whenFields(w, label) {
    const wm = w ? w.slice(0, 7) : '';
    const keys = monthOptions([wm]);
    return `
      <div class="row2">
        <label class="field"><span>${label}</span><select name="whenMonth"><option value="">Sin fecha</option>${keys.map((k) => `<option value="${k}" ${wm === k ? 'selected' : ''}>${cap(MONTHS_LONG[Number(k.slice(5)) - 1])} ${k.slice(0, 4)}</option>`).join('')}</select></label>
        <label class="field"><span>Día exacto (opcional)</span><input type="date" name="whenDay" value="${w && w.length === 10 ? esc(w) : ''}"></label>
      </div>`;
  }
  const readWhen = (f) => f.get('whenDay') || f.get('whenMonth') || '';

  function costForm(t, c) {
    const isNew = !c;
    const d = c || { title: '', amount: '', cat: 'transporte', paid: false, due: '', note: '', link: '' };
    openSheet(`
      <h2>${isNew ? 'Nuevo gasto' : 'Editar gasto'}</h2>
      <form data-form="cost" data-trip="${t.id}" data-id="${isNew ? '' : c.id}">
        <label class="field"><span>¿Qué es?</span><input type="text" name="title" value="${esc(d.title)}" placeholder="Ej. Seguro de viaje" required></label>
        <label class="field"><span>Costo total en USD</span><input type="number" name="amount" value="${esc(d.amount)}" min="0" step="0.01" inputmode="decimal" placeholder="0" required></label>
        <div class="field"><span>Tipo</span>
          <div class="chips">${Object.entries(CATS).map(([k, x]) => `<label class="opt"><input type="radio" name="cat" value="${k}" ${d.cat === k ? 'checked' : ''}><span>${icon(x.icon, 'sm')} ${x.label}</span></label>`).join('')}</div>
        </div>
        ${(() => {
          const multi = !!(d.parts && d.parts.length > 1);
          const sel = multi ? d.parts.map((p) => p.due.slice(0, 7)) : [];
          const paidM = multi ? d.parts.filter((p) => p.paid).map((p) => p.due.slice(0, 7)) : [];
          return `
        <div class="field"><span>¿Cuándo lo pagamos?</span>
          <div class="seg plan-seg">
            <label><input type="radio" name="plan" value="one" ${multi ? '' : 'checked'}><span>Un solo pago</span></label>
            <label><input type="radio" name="plan" value="multi" ${multi ? 'checked' : ''}><span>En varios meses</span></label>
          </div>
        </div>
        <div data-plan="one" ${multi ? 'hidden' : ''}>${whenFields(multi ? '' : d.due, 'Mes')}</div>
        <div data-plan="multi" ${multi ? '' : 'hidden'}>
          <div class="mchips">${monthOptions(sel).map((k) => `<label class="mchip ${paidM.includes(k) ? 'was-paid' : ''}"><input type="checkbox" name="months" value="${k}" ${sel.includes(k) ? 'checked' : ''}><span>${cap(MONTHS[Number(k.slice(5)) - 1])}<small>${k.slice(2, 4)}</small></span></label>`).join('')}</div>
          <p class="split-hint" data-split></p>
        </div>
        <p class="field-hint">Con fecha, cada pago aparece en el calendario como algo por hacer.</p>`;
        })()}
        <label class="switch"><span data-paid-label>${d.parts ? 'Todas las cuotas están pagadas' : 'Ya está pagado'}</span><input type="checkbox" name="paid" ${d.paid ? 'checked' : ''}></label>
        <label class="switch"><span>Es la bolsa para gastar allá<small class="sw-sub">Se reparte por día para llevar la cuenta durante el viaje</small></span><input type="checkbox" name="pocket" ${d.pocket ? 'checked' : ''}></label>
        <label class="field"><span>Enlace (reserva, factura…)</span><input type="text" name="link" value="${esc(d.link)}" inputmode="url" placeholder="https://…" autocapitalize="off"></label>
        <label class="field"><span>Notas</span><textarea class="input" name="note" placeholder="Opcional">${esc(d.note)}</textarea></label>
        <div class="actions">
          ${isNew ? '' : `<button type="button" class="btn danger" data-action="del-cost" data-trip="${t.id}" data-id="${c.id}">${icon('trash', 'sm')} Eliminar</button>`}
          <div class="r"><button type="button" class="btn ghost" data-action="close">Cancelar</button><button class="btn">${isNew ? 'Añadir' : 'Guardar'}</button></div>
        </div>
      </form>`, t.theme);
    updateSplit($modal.querySelector('form'));
  }

  // Acción o pendiente; desde el calendario se elige el viaje
  function taskForm(t, c, presetWhen) {
    const isNew = !c;
    const d = c || { text: '', when: presetWhen || '', done: false, phase: t ? todoPhaseOf(t) : 'antes' };
    const sel = t || featuredTrip();
    openSheet(`
      <h2>${isNew ? (t ? 'Nuevo pendiente' : 'Nueva acción') : 'Editar'}</h2>
      <form data-form="task" data-trip="${t ? t.id : ''}" data-id="${isNew ? '' : c.id}">
        <label class="field"><span>¿Qué hay que hacer?</span><input type="text" name="text" value="${esc(d.text)}" placeholder="Ej. Comprar los pasajes de avión" required></label>
        ${t ? '' : `<label class="field"><span>¿Para qué viaje?</span><select name="trip">${sortedTrips().map((x) => `<option value="${x.id}" ${x === sel ? 'selected' : ''}>${esc(x.name)} · ${esc(dateText(x))}</option>`).join('')}</select></label>`}
        ${whenFields(d.when, '¿Cuándo?')}
        <div class="field"><span>Fase</span><div class="chips">${PHASES.map(([k, l, ic]) => `<label class="opt"><input type="radio" name="phase" value="${k}" ${d.phase === k ? 'checked' : ''}><span>${icon(ic, 'sm')} ${l}</span></label>`).join('')}</div></div>
        <label class="switch">Ya está hecho<input type="checkbox" name="done" ${d.done ? 'checked' : ''}></label>
        <div class="actions">
          ${isNew ? '' : `<button type="button" class="btn danger" data-action="del-task" data-trip="${t.id}" data-id="${c.id}">${icon('trash', 'sm')} Eliminar</button>`}
          <div class="r"><button type="button" class="btn ghost" data-action="close">Cancelar</button><button class="btn">${isNew ? 'Añadir' : 'Guardar'}</button></div>
        </div>
      </form>`, sel ? sel.theme : '');
  }

  function settingsSheet() {
    openSheet(`
      <h2>Ajustes</h2>
      ${syncSection()}
      ${photosSection()}
      ${templatesSection()}
      <form data-form="home" class="field">
        <span>Desde dónde salimos (para el mapa y los viajes nuevos)</span>
        <div class="inline" style="margin:0"><input type="text" name="text" value="${esc((state.home || {}).name || '')}" placeholder="Ciudad" aria-label="Ciudad de salida"><input type="text" name="code" value="${esc((state.home || {}).code || '')}" maxlength="4" placeholder="Código" aria-label="Código de la ciudad" autocapitalize="characters" style="max-width:96px"><button class="btn">Guardar</button></div>
      </form>
      <form data-form="couple" class="field">
        <span>Cómo nos llamamos</span>
        <div class="inline" style="margin:0"><input type="text" name="text" value="${esc(state.couple || '')}" placeholder="Ej. Ana & Luis" aria-label="Nombres"><button class="btn">Guardar</button></div>
      </form>
      <div class="settings" style="margin-top:6px">
        <button data-action="export"><i>${icon('download')}</i><span>Descargar copia de seguridad<small>Itinerarios, gastos, diario y fotos</small></span></button>
        <button data-action="import"><i>${icon('upload')}</i><span>Cargar una copia<small>Para pasar todo a otro teléfono</small></span></button>
        <button data-action="reset"><i>${icon('refresh')}</i><span>Restaurar plan original<small>Borra los cambios y las fotos de este dispositivo</small></span></button>
      </div>
      <p class="credits">Todo se guarda en este dispositivo y funciona sin conexión. Descarga una copia de vez en cuando para no perder nada.<br><br>
      Fotos: ${(window.PHOTO_CREDITS || []).map((c) => `<a href="${c.url}" target="_blank" rel="noopener">${esc(c.title)}</a> — ${esc(c.author)} (${c.license})`).join(' · ')}. Mapas © OpenStreetMap · imágenes satelitales © Esri. Clima: Open-Meteo. Cambio: ExchangeRate-API.</p>
      <div class="actions"><div class="r"><button class="btn ghost" data-action="close">Cerrar</button></div></div>`);
    hydrate($modal);
  }
  const settingsOpen = () => $modal.open && $modal.querySelector('.ph-set');

  /* ---------- Fotos de la página: las de ustedes, las portadas y su encuadre ---------- */
  function photosSection() {
    const ph = state.avatars || [];
    const ini = initials();
    return `
      <section class="ph-set">
        <h3>Fotos de la página</h3>
        <p class="hint-s">Toca una foto para cambiarla.</p>
        <div class="ph-us">
          ${[0, 1].map((i) => `<button class="ph-av" data-action="edit-avatar" data-i="${i}" aria-label="Cambiar la foto ${i + 1} de la pareja">
            ${ph[i] ? `<img src="${esc(ph[i])}" alt="">` : `<span>${esc(ini[i])}</span>`}<i>${icon('camera', 'sm')}</i></button>`).join('')}
          <div class="ph-us-t"><b>Nosotros</b><small>Aparecen arriba en el inicio y en los pases de abordar</small></div>
        </div>
        <div class="ph-trips">
          ${sortedTrips().map((t) => `
          <div class="ph-trip" data-theme="${t.theme}">
            <button class="ph-th" data-action="change-cover" data-trip="${t.id}" aria-label="Cambiar la portada de ${esc(t.name)}">${coverHTML(t, 'thumb')}<i>${icon('camera', 'sm')}</i></button>
            <div class="ph-tx"><b>${esc(t.name)}</b>
              <div class="ph-btns">
                <button class="mini-b" data-action="change-cover" data-trip="${t.id}">Cambiar</button>
                ${t.cover ? `<button class="mini-b" data-action="frame-cover" data-trip="${t.id}">Encuadrar</button>` : ''}
                ${defaultCover(t.id) && t.cover !== defaultCover(t.id) ? `<button class="mini-b" data-action="reset-cover" data-trip="${t.id}">Original</button>` : ''}
              </div>
            </div>
          </div>`).join('')}
        </div>
      </section>`;
  }

  // Las fotos de ustedes se guardan pequeñas dentro del plan, así viajan solas al otro teléfono
  let avatarTarget = 0;
  async function setAvatarFromFile(file) {
    if (!file) return;
    try {
      const { img, url } = await loadImage(file);
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const c = document.createElement('canvas');
      c.width = c.height = 320;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 3, side, side, 0, 0, 320, 320);
      URL.revokeObjectURL(url);
      const av = (state.avatars || []).slice(0, 2);
      while (av.length < 2) av.push('');
      av[avatarTarget] = c.toDataURL('image/jpeg', 0.85);
      state.avatars = av;
      save(); render();
      if (settingsOpen()) settingsSheet();
      toast('Foto actualizada');
    } catch (e) { toast('No se pudo usar esa imagen'); }
  }

  // Encuadre: tocas o arrastras sobre la foto para elegir qué parte queda siempre a la vista
  async function frameSheet(t) {
    const src = (k) => t.cover.startsWith('idb:') ? photoURL(t.cover.slice(4), 'full') : Promise.resolve(`${t.cover}-${k}.jpg`);
    const [p, l] = await Promise.all([src('p'), src('l')]);
    let pos = (posOf(t) || '50% 50%').split(' ').map(parseFloat);
    openSheet(`
      <h2>Encuadrar portada</h2>
      <p class="hint-s">Toca o arrastra sobre la parte de la foto que siempre debe verse.</p>
      <div class="frame">
        <div class="fp phone" data-fp><img src="${esc(p)}" alt="" draggable="false"><i class="dot"></i><small>Teléfono</small></div>
        <div class="fp pc" data-fp><img src="${esc(l)}" alt="" draggable="false"><i class="dot"></i><small>Computadora</small></div>
      </div>
      <button class="mini-b frame-c" data-action="frame-center">Volver al centro</button>
      <div class="actions"><div class="r"><button class="btn ghost" data-action="settings">Cancelar</button><button class="btn" data-action="frame-save" data-trip="${t.id}">Guardar</button></div></div>`, t.theme);
    const boxes = [...$modal.querySelectorAll('[data-fp]')];
    const paint = () => boxes.forEach((b) => {
      b.querySelector('img').style.objectPosition = `${pos[0]}% ${pos[1]}%`;
      b.querySelector('.dot').style.cssText = `left:${pos[0]}%;top:${pos[1]}%`;
    });
    const set = (e, b) => {
      const r = b.getBoundingClientRect();
      pos = [Math.round(Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100))), Math.round(Math.max(0, Math.min(100, (e.clientY - r.top) / r.height * 100)))];
      paint();
    };
    boxes.forEach((b) => {
      b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); set(e, b); });
      b.addEventListener('pointermove', (e) => { if (b.hasPointerCapture(e.pointerId)) set(e, b); });
    });
    frameSheet.get = () => `${pos[0]}% ${pos[1]}%`;
    frameSheet.center = () => { pos = [50, 50]; paint(); };
    paint();
  }

  /* =================================================================
     Fotos
     ================================================================= */
  function loadImage(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => res({ img, url });
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('img')); };
      img.src = url;
    });
  }
  function resize(img, max, q) {
    const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * s);
    c.height = Math.round(img.naturalHeight * s);
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return new Promise((r) => c.toBlob(r, 'image/jpeg', q));
  }
  // Las fotos se guardan con buena resolución (2400 px) para verse nítidas en pantallas de alta densidad
  async function storeImage(file, tripId) {
    const { img, url } = await loadImage(file);
    const [full, thumb] = await Promise.all([resize(img, 2400, 0.86), resize(img, 640, 0.8)]);
    URL.revokeObjectURL(url);
    const id = uid();
    await idbPut({ id, tripId, full, thumb, created: Date.now() });
    queueUpload(id);
    return id;
  }

  let photoTarget = null;
  let coverTarget = null;

  async function addPhotos(files) {
    const t = findTrip(photoTarget);
    if (!t || !files.length) return;
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    toast(`Guardando ${plural(files.length, 'foto', 'fotos')}…`);
    let added = 0;
    for (const f of files) {
      try {
        const id = await storeImage(f, t.id);
        t.memory.photos.push({ id, caption: '', date: f.lastModified ? iso(new Date(f.lastModified)) : iso(today()) });
        added++;
      } catch (e) { /* archivo no legible */ }
    }
    save();
    render();
    toast(added ? plural(added, 'foto guardada', 'fotos guardadas') : 'No se pudieron leer esas imágenes');
  }

  function dropOldCover(t, old) {
    if (old && old.startsWith('idb:') && !t.memory.photos.some((p) => 'idb:' + p.id === old)) { idbDel(old.slice(4)); forgetURL(old.slice(4)); }
  }

  async function setCoverFromFile(file) {
    const t = findTrip(coverTarget);
    if (!t || !file) return;
    try {
      const id = await storeImage(file, t.id);
      const old = t.cover;
      t.cover = 'idb:' + id;
      t.coverPos = '';
      dropOldCover(t, old);
      save(); render(); if (settingsOpen()) settingsSheet(); toast('Portada actualizada');
    } catch (e) { toast('No se pudo usar esa imagen'); }
  }

  /* ---------- Visor ---------- */
  let viewer = null;
  function openViewer(tripId, i) {
    viewer = { tripId, i };
    document.body.style.overflow = 'hidden';
    drawViewer();
  }
  function closeViewer() {
    document.getElementById('viewer')?.remove();
    document.body.style.overflow = '';
    viewer = null;
    render();
  }
  function drawViewer() {
    const t = findTrip(viewer.tripId);
    const list = t.memory.photos;
    if (!list.length) return closeViewer();
    viewer.i = (viewer.i + list.length) % list.length;
    const p = list[viewer.i];
    let el = document.getElementById('viewer');
    if (!el) {
      el = document.createElement('div');
      el.id = 'viewer';
      el.className = 'viewer';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      document.body.appendChild(el);
      let x0 = null;
      el.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
      el.addEventListener('touchend', (e) => {
        if (x0 == null || e.target.tagName === 'INPUT') return;
        const dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 50) { viewer.i += dx < 0 ? 1 : -1; drawViewer(); }
        x0 = null;
      });
    }
    const isCover = t.cover === 'idb:' + p.id;
    el.innerHTML = `
      <div class="viewer-top">
        <div><b style="font-family:var(--display);font-size:1.15rem">${esc(t.name)}</b><div style="font-size:.78rem;opacity:.65">${viewer.i + 1} de ${list.length}${p.date ? ' · ' + esc(fmtShort(parseD(p.date))) : ''}</div></div>
        <button class="hbtn frost-dark" data-action="close-viewer" aria-label="Cerrar">${icon('x')}</button>
      </div>
      <div class="viewer-stage">
        <img data-photo="${p.id}" data-size="full" alt="${esc(p.caption || 'Foto')}">
        ${list.length > 1 ? `<button class="arrow prev frost-dark" data-action="viewer-prev" aria-label="Anterior">${icon('chevL')}</button><button class="arrow next frost-dark" data-action="viewer-next" aria-label="Siguiente">${icon('chevR')}</button>` : ''}
      </div>
      <div class="viewer-bottom">
        <input type="text" value="${esc(p.caption)}" placeholder="Escribe un pie de foto…" data-caption="${p.id}" data-trip="${t.id}" aria-label="Pie de foto">
        <button class="vbtn" data-action="set-cover" ${isCover ? 'disabled style="opacity:.5"' : ''}>${icon('image', 'sm')} ${isCover ? 'Es la portada' : 'Usar de portada'}</button>
        <button class="vbtn" data-action="del-photo">${icon('trash', 'sm')} Eliminar</button>
      </div>`;
    hydrate(el);
  }

  document.addEventListener('keydown', (e) => {
    if (!viewer) return;
    if (e.key === 'Escape') closeViewer();
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight') { viewer.i++; drawViewer(); }
    if (e.key === 'ArrowLeft') { viewer.i--; drawViewer(); }
  });

  /* =================================================================
     Sincronización entre los dos teléfonos (Cloudflare D1 + KV)
     - Cada cambio se sube al segundo; el otro teléfono lo recibe en ~15 s.
     - Si los dos cambian algo a la vez, se combinan elemento por elemento
       (fusión a tres bandas con la última versión común).
     ================================================================= */
  var sync = null, syncBase = null, syncDirty = false, syncBusy = false, syncTimer = null, syncStatus = 'off', syncAt = 0;
  try { sync = JSON.parse(localStorage.getItem('sync')); } catch (e) { sync = null; }
  try { syncBase = JSON.parse(localStorage.getItem('sync:base')); } catch (e) { syncBase = null; }
  if (sync) { syncDirty = !!sync.dirty; syncAt = sync.at || 0; syncStatus = syncDirty ? 'pending' : 'ok'; }

  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
  const idList = (a) => Array.isArray(a) && a.length > 0 && a.every((x) => isObj(x) && x.id != null);

  // b = versión común, l = este teléfono, r = el otro. Si ambos cambiaron lo mismo, gana l.
  function merge3(b, l, r) {
    if (same(l, r)) return l;
    if (b !== undefined && b !== null && same(l, b)) return r;
    if (b !== undefined && b !== null && same(r, b)) return l;
    if (Array.isArray(l) && Array.isArray(r) && (idList(l) || idList(r))) {
      const bm = new Map((Array.isArray(b) ? b : []).filter(isObj).map((x) => [x.id, x]));
      const lm = new Map(l.map((x) => [x.id, x]));
      const rm = new Map(r.map((x) => [x.id, x]));
      const ids = [...lm.keys(), ...[...rm.keys()].filter((k) => !lm.has(k))];
      const out = [];
      for (const id of ids) {
        const inB = bm.has(id), inL = lm.has(id), inR = rm.has(id);
        if (inL && inR) out.push(merge3(bm.get(id), lm.get(id), rm.get(id)));
        else if (inL) { if (!inB || !same(lm.get(id), bm.get(id))) out.push(lm.get(id)); } // nuevo aquí, o editado aquí y borrado allá
        else if (!inB || !same(rm.get(id), bm.get(id))) out.push(rm.get(id));
      }
      return out;
    }
    if (isObj(l) && isObj(r)) {
      const out = {};
      new Set([...Object.keys(l), ...Object.keys(r)]).forEach((k) => {
        const bk = isObj(b) ? b[k] : undefined;
        if (!(k in r)) { if (bk === undefined || !same(l[k], bk)) out[k] = l[k]; return; }
        if (!(k in l)) { if (bk === undefined || !same(r[k], bk)) out[k] = r[k]; return; }
        out[k] = merge3(bk, l[k], r[k]);
      });
      return out;
    }
    return l;
  }

  function persistSync() {
    if (!sync) { localStorage.removeItem('sync'); localStorage.removeItem('sync:base'); return; }
    sync.dirty = syncDirty; sync.at = syncAt;
    localStorage.setItem('sync', JSON.stringify(sync));
  }
  function setBase(st) {
    syncBase = st ? clone(st) : null;
    try { localStorage.setItem('sync:base', JSON.stringify(syncBase)); } catch (e) { /* lleno */ }
  }
  function showSync(s) {
    syncStatus = s;
    document.querySelectorAll('.sync-dot').forEach((d) => { d.dataset.s = s; });
    const t = document.getElementById('syncText');
    if (t) t.textContent = syncText();
  }
  function syncText() {
    if (!sync) return '';
    if (syncStatus === 'offline') return 'Sin conexión: se sube en cuanto vuelva';
    if (syncStatus === 'pending') return 'Subiendo cambios…';
    if (!syncAt) return 'Conectado';
    const m = Math.round((Date.now() - syncAt) / 60000);
    return m < 1 ? 'Al día, hace un momento' : `Al día, revisado hace ${plural(m, 'minuto', 'minutos')}`;
  }
  function markDirty() {
    if (!sync) return;
    syncDirty = true;
    persistSync();
    showSync('pending');
    clearTimeout(syncTimer);
    syncTimer = setTimeout(pushSync, 1200);
  }

  // Aplica un estado que llegó del otro teléfono sin interrumpir lo que estás haciendo
  function adopt(next) {
    next.trips.forEach(normalizeTrip);
    next.home = next.home || window.SEED.home;
    if (!next.avatars) next.avatars = window.SEED.avatars;
    state = next;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* lleno */ }
    refreshSoft();
  }
  let softWait = false;
  function refreshSoft() {
    if ($modal.open || viewer || isTyping()) {
      if (!softWait) { softWait = true; setTimeout(() => { softWait = false; refreshSoft(); }, 2500); }
      return;
    }
    render();
  }

  async function pushSync(tries = 0) {
    if (!sync || !syncDirty) return true;
    if (syncBusy) { clearTimeout(syncTimer); syncTimer = setTimeout(pushSync, 800); return false; }
    syncBusy = true;
    const sent = clone(state);
    let ok = false;
    try {
      const r = await fetch(`api/sync/${sync.space}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ base: sync.rev, state: sent }) });
      if (r.status === 501) throw new Error('sin-configurar');
      const j = await r.json();
      if (r.status === 409 && tries < 4) {
        sync.rev = j.rev;
        const merged = merge3(syncBase, state, j.state);
        setBase(j.state);
        adopt(merged);
        syncBusy = false;
        return pushSync(tries + 1);
      }
      if (!r.ok) throw new Error(r.status);
      sync.rev = j.rev;
      syncAt = Date.now();
      setBase(sent);
      syncDirty = !same(state, sent); // si cambiaste algo mientras subía, vuelve a subir
      persistSync();
      showSync(syncDirty ? 'pending' : 'ok');
      if (syncDirty) { clearTimeout(syncTimer); syncTimer = setTimeout(pushSync, 1200); }
      ok = true;
    } catch (e) {
      showSync('offline');
      persistSync();
      clearTimeout(syncTimer);
      if (e.message !== 'sin-configurar') syncTimer = setTimeout(pushSync, 20000);
    }
    syncBusy = false;
    return ok;
  }

  async function pullSync() {
    if (!sync || syncBusy || document.hidden) return;
    syncBusy = true;
    try {
      const r = await fetch(`api/sync/${sync.space}?since=${sync.rev}`, { cache: 'no-store' });
      if (r.status === 204) { syncAt = Date.now(); persistSync(); showSync(syncDirty ? 'pending' : 'ok'); }
      else if (r.status === 404) { sync.rev = 0; syncDirty = true; syncBusy = false; return pushSync(); }
      else if (r.ok) {
        const j = await r.json();
        if (j.rev > sync.rev) {
          const merged = syncDirty ? merge3(syncBase, state, j.state) : j.state;
          sync.rev = j.rev;
          setBase(j.state);
          syncAt = Date.now();
          persistSync();
          adopt(merged);
          if (syncDirty) { syncBusy = false; return pushSync(); }
        }
        showSync('ok');
      } else throw new Error(r.status);
    } catch (e) { showSync('offline'); }
    syncBusy = false;
    drainUploads();
  }
  setInterval(pullSync, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { pullSync(); if (syncDirty) pushSync(); } });
  window.addEventListener('online', () => { pushSync(); pullSync(); });

  /* ---------- Fotos compartidas ---------- */
  const upQueue = () => { try { return JSON.parse(localStorage.getItem('sync:up')) || []; } catch (e) { return []; } };
  const saveQueue = (q) => localStorage.setItem('sync:up', JSON.stringify(q));
  function queueUpload(id) {
    if (!sync) return;
    const q = upQueue();
    if (!q.includes(id)) { q.push(id); saveQueue(q); }
    drainUploads();
  }
  let draining = false;
  async function drainUploads() {
    if (!sync || draining || !navigator.onLine) return;
    draining = true;
    let q = upQueue();
    while (q.length && sync) {
      try {
        const rec = await idbGet(q[0]);
        if (rec) {
          for (const size of ['thumb', 'full']) {
            if (!rec[size]) continue;
            const r = await fetch(`api/foto/${sync.space}/${rec.id}/${size}`, { method: 'PUT', body: rec[size] });
            if (!r.ok) throw new Error(r.status);
          }
        }
        q.shift();
        saveQueue(q);
      } catch (e) { break; }
    }
    draining = false;
  }
  function allPhotoIds() {
    const ids = new Set();
    state.trips.forEach((t) => {
      if (t.cover.startsWith('idb:')) ids.add(t.cover.slice(4));
      t.memory.photos.forEach((p) => ids.add(p.id));
    });
    return [...ids];
  }
  async function fetchRemotePhoto(id, size) {
    if (!sync) return null;
    try {
      const r = await fetch(`api/foto/${sync.space}/${id}/${size}`);
      if (r.ok) return await r.blob();
    } catch (e) { /* sin conexión */ }
    return null;
  }

  /* ---------- Crear, unirse y salir ---------- */
  function newCode() {
    const a = new Uint8Array(16);
    crypto.getRandomValues(a);
    return [...a].map((x) => (x % 36).toString(36)).join('');
  }
  async function createSpace() {
    sync = { space: newCode(), rev: 0 };
    syncDirty = true;
    setBase(null);
    persistSync();
    const ok = await pushSync();
    if (!ok) {
      sync = null; syncDirty = false; persistSync();
      toast('No se pudo crear: falta configurar la sincronización en Cloudflare');
      return;
    }
    saveQueue(allPhotoIds());
    drainUploads();
    toast('Espacio creado: comparte el enlace con tu pareja');
  }
  async function joinSpace(code) {
    code = String(code || '').trim().toLowerCase();
    if (!/^[a-z0-9]{12,40}$/.test(code)) { toast('Ese código no es válido'); return; }
    let r;
    try { r = await fetch(`api/sync/${code}`, { cache: 'no-store' }); } catch (e) { toast('Sin conexión'); return; }
    if (r.status === 404) { toast('No existe un espacio con ese código'); return; }
    if (!r.ok) { toast(r.status === 501 ? 'Falta configurar la sincronización en Cloudflare' : 'No se pudo conectar'); return; }
    const j = await r.json();
    // Lo compartido manda; se suma lo que solo existía en este teléfono
    const merged = merge3(null, j.state, state);
    sync = { space: code, rev: j.rev };
    setBase(j.state);
    syncAt = Date.now();
    syncDirty = !same(merged, j.state);
    persistSync();
    adopt(merged);
    if (syncDirty) pushSync(); else showSync('ok');
    saveQueue(allPhotoIds());
    drainUploads();
    toast('¡Conectados! Ya ven lo mismo en los dos teléfonos');
  }
  function leaveSpace() {
    sync = null; syncDirty = false; syncStatus = 'off';
    persistSync();
    localStorage.removeItem('sync:up');
  }
  async function shareSpace() {
    const link = `${location.origin}${location.pathname}#/unir/${sync.space}`;
    const text = `Únete a nuestro plan de viajes ${YEAR}: ${link}`;
    try { if (navigator.share) { await navigator.share({ title: `Nuestros viajes ${YEAR}`, text, url: link }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(link); toast('Enlace copiado: envíaselo por WhatsApp'); } catch (e) { prompt('Copia este enlace:', link); }
  }
  // Abrir un enlace #/unir/CODIGO conecta este teléfono al espacio
  function checkJoinLink() {
    const m = location.hash.match(/^#\/unir\/([a-z0-9]{12,40})$/i);
    if (!m) return false;
    history.replaceState(null, '', location.pathname + '#/');
    if (sync && sync.space === m[1].toLowerCase()) { toast('Este teléfono ya está conectado'); return false; }
    if (confirm('¿Conectar este teléfono al plan compartido? Lo que veas aquí y lo que vea tu pareja será lo mismo.')) joinSpace(m[1]);
    return false;
  }

  function syncSection() {
    if (!sync) {
      return `
      <div class="sync-box">
        <div class="sync-h"><i>${icon('users')}</i><div><b>Compartir entre los dos</b><small>Lo que uno cambie, el otro lo ve en su teléfono: planes, gastos, pendientes y fotos.</small></div></div>
        <button class="btn" style="width:100%" data-action="sync-create">${icon('plus', 'sm')} Crear nuestro espacio compartido</button>
        <form data-form="sync-join" class="inline"><input type="text" name="text" placeholder="¿Te pasaron un código? Pégalo aquí" autocomplete="off" autocapitalize="off" aria-label="Código del espacio"><button class="btn ghost">Unirme</button></form>
      </div>`;
    }
    return `
      <div class="sync-box">
        <div class="sync-h"><i><span class="sync-dot" data-s="${syncStatus}"></span>${icon('users')}</i><div><b>Sincronizados</b><small id="syncText">${syncText()}</small></div></div>
        <div class="row2">
          <button class="btn" data-action="sync-share">${icon('share', 'sm')} Enviar enlace</button>
          <button class="btn ghost" data-action="sync-now">${icon('refresh', 'sm')} Revisar ahora</button>
        </div>
        <p class="sync-code">Código: <b>${esc(sync.space)}</b></p>
        <button class="btn danger" data-action="sync-leave">Dejar de sincronizar este teléfono</button>
      </div>`;
  }

  /* =================================================================
     Copia de seguridad
     ================================================================= */
  const blobToDataURL = (b) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); });
  const dataURLToBlob = async (u) => (await fetch(u)).blob();

  async function exportAll() {
    toast('Preparando la copia…');
    const photos = [];
    for (const p of await idbAll()) if (p.full && p.thumb) photos.push({ id: p.id, tripId: p.tripId, created: p.created, full: await blobToDataURL(p.full), thumb: await blobToDataURL(p.thumb) });
    const blob = new Blob([JSON.stringify({ app: 'viajes2027', version: 5, exported: new Date().toISOString(), state, photos })], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `viajes-${YEAR}-${iso(today())}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast('Copia descargada');
  }

  async function importAll(file) {
    try {
      const data = JSON.parse(await file.text());
      const st = data.state || data;
      if (!st || !Array.isArray(st.trips)) throw new Error('formato');
      if (!confirm(`¿Reemplazar todo lo de este dispositivo con esta copia (${plural(st.trips.length, 'viaje', 'viajes')})?`)) return;
      toast('Cargando copia…');
      st.trips.forEach(normalizeTrip);
      st.home = st.home || window.SEED.home;
      await idbClear();
      urlCache.forEach((u) => URL.revokeObjectURL(u));
      urlCache.clear();
      for (const p of data.photos || []) {
        await idbPut({ id: p.id, tripId: p.tripId, created: p.created, full: await dataURLToBlob(p.full), thumb: await dataURLToBlob(p.thumb) });
      }
      state = st;
      save();
      closeSheet();
      location.hash = '#/';
      render();
      toast('Copia cargada');
    } catch (e) {
      toast('Ese archivo no es una copia válida');
    }
  }

  /* =================================================================
     Acciones
     ================================================================= */
  function slug(s) {
    const base = s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'viaje';
    let id = base, n = 2;
    while (findTrip(id)) id = `${base}-${n++}`;
    return id;
  }

  const isTyping = () => { const a = document.activeElement; return a && /INPUT|TEXTAREA/.test(a.tagName); };

  async function submitTrip(form) {
    const f = new FormData(form);
    const hasDate = f.get('hasDate') === 'on';
    const theme = f.get('theme') || 'clasico';
    const start = hasDate ? f.get('start') || null : null;
    let end = hasDate ? f.get('end') || start : null;
    if (start && end && end < start) end = start;
    const data = {
      name: f.get('name').trim(),
      place: f.get('place').trim(),
      origin: f.get('origin').trim().toUpperCase(),
      dest: f.get('dest').trim().toUpperCase(),
      start, end,
      month: !start && f.get('month') ? Number(f.get('month')) : null,
      theme,
      currency: f.get('currency') || '',
      song: (f.get('song') || '').trim()
    };
    const id = form.dataset.id;
    let t;
    if (id) {
      t = findTrip(id);
      const placeChanged = t.place !== data.place;
      Object.assign(t, data);
      if (placeChanged) { t.lat = null; t.lng = null; }
      toast('Viaje actualizado');
    } else {
      t = normalizeTrip(Object.assign({ id: slug(data.name), cover: '', lat: null, lng: null }, data));
      const x = templates().find((y) => y.id === f.get('tpl'));
      if (x) applyTemplate(t, x);
      state.trips.push(t);
      toast(x ? `¡Nuevo viaje listo con la plantilla “${x.name}”!` : '¡Nuevo viaje en camino!');
    }
    save();
    closeSheet();
    if (!id) location.hash = `#/viaje/${t.id}`; else render();
    if (t.lat == null && t.place) {
      const g = await geocode(t.place);
      if (g) { Object.assign(t, g); save(); if (!isTyping()) render(); }
    }
  }

  function submitItem(form) {
    const t = findTrip(form.dataset.trip);
    const f = new FormData(form);
    let link = (f.get('link') || '').trim();
    if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;
    const data = {
      title: f.get('title').trim(),
      cat: f.get('cat') || 'otros',
      date: f.get('date') || null,
      time: f.get('time') || '',
      link,
      note: (f.get('note') || '').trim()
    };
    const id = form.dataset.id;
    if (id) Object.assign(t.items.find((i) => i.id === id), data);
    else t.items.push(Object.assign({ id: uid(), done: false }, data));
    if (form.dataset.idea) t.ideas = t.ideas.filter((i) => i.id !== form.dataset.idea); // la idea pasa al plan
    save();
    closeSheet();
    render();
  }

  function submitCost(form) {
    const t = findTrip(form.dataset.trip);
    const f = new FormData(form);
    let link = (f.get('link') || '').trim();
    if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;
    const data = {
      title: f.get('title').trim(),
      amount: Math.max(0, Number(f.get('amount')) || 0),
      cat: f.get('cat') || 'otros',
      due: readWhen(f),
      paid: f.get('paid') === 'on',
      pocket: f.get('pocket') === 'on',
      link,
      note: (f.get('note') || '').trim()
    };
    const id = form.dataset.id;
    const old = id ? t.costs.find((c) => c.id === id) : null;
    const months = f.get('plan') === 'multi' ? f.getAll('months').sort() : [];
    if (months.length > 1) {
      // Las cuotas ya pagadas conservan su monto; lo que falta se reparte en partes iguales
      // entre las demás, y la última absorbe los centavos
      const prev = old && old.parts ? old.parts : [];
      const wasOf = (m) => prev.find((p) => p.due.slice(0, 7) === m);
      let keep = months.filter((m) => wasOf(m) && wasOf(m).paid && !(old && old.paid && !data.paid));
      let rest = Math.round((data.amount - keep.reduce((a, m) => a + wasOf(m).amount, 0)) * 100) / 100;
      if (rest < 0 || keep.length === months.length) { keep = []; rest = data.amount; }
      const open = months.filter((m) => !keep.includes(m));
      const each = Math.floor((rest / open.length) * 100) / 100;
      data.parts = months.map((m) => {
        const was = wasOf(m);
        const i = open.indexOf(m);
        const amount = i < 0 ? was.amount : i === open.length - 1 ? Math.round((rest - each * (open.length - 1)) * 100) / 100 : each;
        return { id: was ? was.id : uid(), due: was && was.due.length === 10 ? was.due : m, amount, paid: data.paid || (was ? was.paid : false) };
      });
      if (old && old.paid && !data.paid) data.parts.forEach((p) => { p.paid = false; });
      data.paid = data.parts.every((p) => p.paid);
      data.due = months[0];
    } else {
      if (months.length === 1) data.due = months[0];
      data.parts = undefined;
    }
    let c = old;
    if (c) Object.assign(c, data); else { c = Object.assign({ id: uid() }, data); t.costs.push(c); }
    if (!c.parts) delete c.parts;
    normalizeTrip(t);
    save();
    closeSheet();
    render();
    toast(c.parts ? `Pago repartido en ${c.parts.length} meses` : data.due && !data.paid ? `Pago programado ${whenLabel(data.due)}` : 'Gasto guardado');
  }

  function submitTask(form) {
    const f = new FormData(form);
    const t = findTrip(form.dataset.trip || f.get('trip'));
    if (!t) return;
    const data = { text: f.get('text').trim(), when: readWhen(f), done: f.get('done') === 'on', phase: f.get('phase') || 'antes' };
    const id = form.dataset.id;
    if (id) Object.assign(t.checklist.find((c) => c.id === id), data);
    else t.checklist.push(Object.assign({ id: uid(), who: '' }, data));
    save();
    closeSheet();
    const r = parseRoute();
    if (r.view === 'calendario' && data.when && data.when.slice(0, 7) !== r.month) location.hash = `#/calendario/${data.when.slice(0, 7)}`;
    else render();
    toast(data.when ? `En el calendario: ${whenLabel(data.when)}` : 'Guardado en pendientes');
  }

  async function addPlace(t, name) {
    const p = { id: uid(), name, lat: null, lng: null };
    t.memory.places.push(p);
    save();
    render();
    document.querySelector('[data-form="place"] input')?.focus({ preventScroll: true });
    const g = (await geocode(`${name}, ${t.place}`)) || (await geocode(name));
    if (g) {
      Object.assign(p, g);
      save();
      const a = document.activeElement;
      if (!isTyping() || (a.closest('[data-form="place"]') && !a.value)) {
        render();
        document.querySelector('[data-form="place"] input')?.focus({ preventScroll: true });
      }
    }
  }

  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || !el.dataset.action) return;
    const a = el.dataset.action;
    const t = el.dataset.trip ? findTrip(el.dataset.trip) : null;

    switch (a) {
      case 'settings': settingsSheet(); break;
      case 'sync-create': el.disabled = true; await createSpace(); if ($modal.open) settingsSheet(); render(); break;
      case 'sync-share': shareSpace(); break;
      case 'sync-now': el.classList.add('spin'); await pushSync(); await pullSync(); el.classList.remove('spin'); toast(syncStatus === 'offline' ? 'Sin conexión ahora mismo' : 'Todo al día'); if ($modal.open) settingsSheet(); break;
      case 'sync-leave':
        if (confirm('¿Dejar de sincronizar este teléfono? Lo que tienes aquí se queda, pero ya no se actualizará con el otro.')) { leaveSpace(); settingsSheet(); render(); toast('Este teléfono ya no se sincroniza'); }
        break;
      case 'close': closeSheet(); break;
      case 'new-trip': tripForm(null); break;
      case 'edit-trip': tripForm(t); break;
      case 'save-template': templateForm(t); break;
      case 'del-template':
        if (confirm('¿Eliminar esta plantilla? Los viajes creados con ella no cambian.')) {
          state.templates = templates().filter((x) => x.id !== el.dataset.id);
          save(); settingsSheet();
        }
        break;
      case 'toggle-date': {
        const form = el.form;
        form.querySelector('[data-dates]').hidden = !el.checked;
        form.querySelector('[data-month]').hidden = el.checked;
        break;
      }
      case 'edit-song': {
        const v = prompt('Canción del viaje (Canción · Artista)', t.song || '');
        if (v !== null) { t.song = v.trim(); save(); render(); }
        break;
      }
      case 'rates-refresh':
        el.classList.add('spin');
        await getRates(true);
        render();
        toast('Tasas actualizadas');
        break;
      case 'card-style':
        localStorage.setItem('cardStyle', el.dataset.v);
        document.body.classList.add('glass');
        settingsSheet();
        render();
        break;
      case 'map-style':
        e.preventDefault();
        localStorage.setItem('mapStyle', el.dataset.style);
        render();
        break;
      case 'share-trip': shareTrip(t); break;
      case 'ics-trip': icsTrip(t); break;
      case 'del-trip':
        if (t && confirm(`¿Eliminar “${t.name}” con su itinerario, gastos, pendientes y fotos?`)) deleteTrip(t);
        break;
      case 'trips-edit': tripsEditing = !tripsEditing; render(); break;
      case 'undo-del': undoDelete(); break;
      case 'new-item': itemForm(t, null, 'date' in el.dataset ? (el.dataset.date || null) : undefined); break;
      case 'edit-item': itemForm(t, t.items.find((i) => i.id === el.dataset.id)); break;
      case 'goto-day': {
        const target = document.getElementById('day-' + (el.dataset.date || 'general'));
        if (target) target.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
        else if (t) itemForm(t, null, el.dataset.date || null);
        break;
      }
      case 'del-item':
        if (confirm('¿Eliminar este plan del itinerario?')) {
          t.items = t.items.filter((i) => i.id !== el.dataset.id);
          save(); closeSheet(); render();
        }
        break;
      case 'new-cost': costForm(t, null); break;
      case 'edit-cost': costForm(t, t.costs.find((c) => c.id === el.dataset.id)); break;
      case 'del-cost':
        if (confirm('¿Eliminar este gasto?')) {
          t.costs = t.costs.filter((c) => c.id !== el.dataset.id);
          save(); closeSheet(); render();
        }
        break;
      case 'cost-filter': costFilter = el.dataset.f; render(); break;
      case 'toggle-paid': {
        const it = t.costs.find((c) => c.id === el.dataset.id);
        if (it.parts) {
          // En la agenda se marca esa cuota; en la lista, la siguiente que falte (o se desmarcan todas)
          const part = el.dataset.part ? it.parts.find((p) => p.id === el.dataset.part) : it.parts.find((p) => !p.paid);
          if (part) { part.paid = !part.paid; popId = el.dataset.part ? part.id : it.id; } else it.parts.forEach((p) => { p.paid = false; });
          const was = it.paid;
          it.paid = it.parts.every((p) => p.paid);
          save(); render();
          if (part && part.paid) toast(it.paid && !was ? '¡Última cuota pagada!' : `Cuota pagada · ${it.parts.filter((p) => p.paid).length} de ${it.parts.length}`);
          break;
        }
        it.paid = !it.paid;
        if (it.paid) popId = it.id;
        save(); render();
        if (it.paid) {
          const allPaid = t.costs.filter((c) => c.amount > 0).every((c) => c.paid);
          if (allPaid) { confetti(); toast('¡Todo el viaje está pagado!'); } else toast('Marcado como pagado');
        }
        break;
      }
      case 'new-task': taskForm(t, null, el.dataset.when || ''); break;
      case 'cal-day': taskForm(null, null, el.dataset.date); break;
      case 'edit-task': taskForm(t, t.checklist.find((c) => c.id === el.dataset.id)); break;
      case 'toggle-task': {
        const c = t.checklist.find((x) => x.id === el.dataset.id);
        c.done = !c.done;
        if (c.done) popId = c.id;
        save(); render();
        if (c.done) toast('¡Hecho!');
        break;
      }
      case 'del-task':
        if (confirm('¿Eliminar esta acción?')) {
          t.checklist = t.checklist.filter((x) => x.id !== el.dataset.id);
          save(); closeSheet(); render();
        }
        break;
      case 'toggle-todo': {
        const c = t.checklist.find((x) => x.id === el.dataset.id);
        c.done = el.checked;
        save(); render();
        if (c.done && t.checklist.every((x) => x.done)) { confetti(); toast('¡Todo listo para el viaje!'); }
        break;
      }
      case 'who': {
        const c = t.checklist.find((x) => x.id === el.dataset.id);
        c.who = { '': 'a', a: 'b', b: 'both', both: '' }[c.who || ''];
        popId = 'w' + c.id;
        save(); render();
        break;
      }
      case 'toggle-item': {
        const it = t.items.find((x) => x.id === el.dataset.id);
        it.done = !it.done;
        if (it.done) popId = it.id;
        save(); render();
        if (it.done) {
          const sameDay = t.items.filter((x) => x.date === it.date);
          if (sameDay.every((x) => x.done)) { confetti(); toast('¡Día vivido!'); }
        }
        break;
      }
      case 'use-idea': {
        const idea = t.ideas.find((x) => x.id === el.dataset.id);
        itemForm(t, null, undefined, idea);
        break;
      }
      case 'new-spend': spendForm(t, null, el.dataset.date); break;
      case 'edit-spend': spendForm(t, t.spend.find((x) => x.id === el.dataset.id)); break;
      case 'del-spend':
        if (confirm('¿Eliminar este gasto?')) { t.spend = t.spend.filter((x) => x.id !== el.dataset.id); save(); closeSheet(); render(); }
        break;
      case 'edit-finance': financeForm(); break;
      case 'new-extra': extraForm(el.dataset.month, null); break;
      case 'edit-extra': extraForm(null, finance().extras.find((x) => x.id === el.dataset.id)); break;
      case 'del-extra':
        if (confirm('¿Eliminar este gasto del mes?')) { finance().extras = finance().extras.filter((x) => x.id !== el.dataset.id); save(); closeSheet(); render(); }
        break;
      case 'to-top': window.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }); break;
      case 'todo-phase': todoPhase[t.id] = el.dataset.p; render(); break;
      case 'suggest': {
        const have = new Set(t.checklist.map((c) => c.text.toLowerCase()));
        const ph = todoPhaseOf(t);
        const S = SUGGESTIONS[ph];
        const list = [...(S.base || []), ...(S[t.theme] || [])].filter((s) => !have.has(s.toLowerCase()));
        list.forEach((text) => t.checklist.push({ id: uid(), text, done: false, who: '', when: '', phase: ph }));
        save(); render();
        toast(list.length ? plural(list.length, 'pendiente añadido', 'pendientes añadidos') : 'Ya tienes toda la lista sugerida');
        break;
      }
      case 'rate': {
        const v = Number(el.dataset.v);
        t.memory.rating = t.memory.rating === v ? 0 : v;
        const r = el.getBoundingClientRect();
        if (t.memory.rating) { popId = 'h' + v; burst(r.left + r.width / 2, r.top + r.height / 2); }
        save(); render();
        if (t.memory.rating === 5) confetti();
        break;
      }
      case 'del-place':
        t.memory.places = t.memory.places.filter((p) => p.id !== el.dataset.id);
        save(); render();
        break;
      case 'add-photo':
        photoTarget = t.id;
        document.getElementById('photoFile').click();
        break;
      case 'edit-avatar':
        avatarTarget = Number(el.dataset.i) || 0;
        document.getElementById('avatarFile').click();
        break;
      case 'frame-cover': frameSheet(t); break;
      case 'frame-center': frameSheet.center(); break;
      case 'frame-save':
        t.coverPos = frameSheet.get() === '50% 50%' ? '' : frameSheet.get();
        save(); render(); settingsSheet(); toast('Encuadre guardado');
        break;
      case 'reset-cover': {
        const old = t.cover;
        t.cover = defaultCover(t.id); t.coverPos = '';
        dropOldCover(t, old);
        save(); render(); settingsSheet(); toast('Portada original');
        break;
      }
      case 'change-cover':
        coverTarget = t.id;
        document.getElementById('coverFile').click();
        break;
      case 'view-photo': openViewer(t.id, Number(el.dataset.i)); break;
      case 'close-viewer': closeViewer(); break;
      case 'viewer-prev': viewer.i--; drawViewer(); break;
      case 'viewer-next': viewer.i++; drawViewer(); break;
      case 'set-cover': {
        const tr = findTrip(viewer.tripId);
        const p = tr.memory.photos[viewer.i];
        const old = tr.cover;
        tr.cover = 'idb:' + p.id;
        tr.coverPos = '';
        dropOldCover(tr, old);
        save(); drawViewer(); toast('Ahora es la portada del viaje');
        break;
      }
      case 'del-photo': {
        if (!confirm('¿Eliminar esta foto?')) break;
        const tr = findTrip(viewer.tripId);
        const [p] = tr.memory.photos.splice(viewer.i, 1);
        idbDel(p.id); forgetURL(p.id);
        if (tr.cover === 'idb:' + p.id) tr.cover = defaultCover(tr.id);
        save();
        if (!tr.memory.photos.length) closeViewer(); else drawViewer();
        break;
      }
      case 'export': exportAll(); break;
      case 'import': document.getElementById('importFile').click(); break;
      case 'reset':
        if (confirm('¿Restaurar el plan original? Se borrarán los cambios y las fotos de este dispositivo.')) {
          await idbClear().catch(() => {});
          urlCache.forEach((u) => URL.revokeObjectURL(u));
          urlCache.clear();
          localStorage.removeItem(STORE_KEY);
          state = seedState();
          save(); closeSheet(); location.hash = '#/'; render(); toast('Plan original restaurado');
        }
        break;
    }
  });

  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('[data-form]');
    if (!form) return;
    e.preventDefault();
    const kind = form.dataset.form;
    if (kind === 'trip') return submitTrip(form);
    if (kind === 'template') return submitTemplate(form);
    if (kind === 'item') return submitItem(form);
    if (kind === 'cost') return submitCost(form);
    if (kind === 'task') return submitTask(form);
    if (kind === 'spend') return submitSpend(form);
    if (kind === 'sync-join') {
      const code = (form.elements.text.value || '').trim();
      if (code) joinSpace(code).then(() => { if ($modal.open) settingsSheet(); });
      return;
    }
    if (kind === 'finance') {
      const f = new FormData(form);
      const F = finance();
      F.incomes = [0, 1, 2].map((n) => ({ name: (f.get('iname' + n) || '').trim(), amount: Math.max(0, Number(f.get('iamt' + n)) || 0) })).filter((i) => i.amount || i.name);
      F.fixed = Math.max(0, Number(f.get('fixed')) || 0);
      F.start = Number(f.get('start')) || 0;
      save(); closeSheet(); render(); toast('Plan actualizado');
      return;
    }
    if (kind === 'extra') {
      const f = new FormData(form);
      const data = { title: f.get('title').trim(), amount: Math.max(0, Number(f.get('amount')) || 0), month: f.get('month') };
      const F = finance();
      if (form.dataset.id) Object.assign(F.extras.find((x) => x.id === form.dataset.id), data);
      else F.extras.push(Object.assign({ id: uid() }, data));
      save(); closeSheet(); render();
      return;
    }
    const text = (form.elements.text.value || '').trim();
    if (kind === 'home') {
      if (!text) return;
      const code = (form.elements.code.value || '').trim().toUpperCase();
      toast('Buscando la ciudad…');
      const g = await geocode(text);
      const old = state.home || {};
      state.home = Object.assign({}, old, { name: text, code }, g || (old.name === text ? {} : { lat: null, lng: null }));
      save(); closeSheet(); render();
      toast(g ? `Salimos desde ${text}` : 'Guardado; no se encontró en el mapa');
      return;
    }
    if (kind === 'couple') {
      state.couple = text || 'Tú & yo';
      save(); closeSheet(); render();
      return;
    }
    if (!text) return;
    const t = findTrip(form.dataset.trip);
    if (kind === 'todo') {
      t.checklist.push({ id: uid(), text, done: false, who: '', when: '', phase: todoPhaseOf(t) });
      save(); render();
      document.querySelector('[data-form="todo"] input')?.focus({ preventScroll: true });
    }
    if (kind === 'place') addPlace(t, text);
  });

  function updateSplit(form) {
    const multi = form.elements.plan && form.elements.plan.value === 'multi';
    form.querySelector('[data-plan="one"]').hidden = multi;
    form.querySelector('[data-plan="multi"]').hidden = !multi;
    const n = [...form.querySelectorAll('input[name="months"]:checked')].length;
    const amt = Number(form.elements.amount.value) || 0;
    const h = form.querySelector('[data-split]');
    h.textContent = !multi ? '' : n < 2 ? 'Marca los meses en los que se paga (dos o más).' : `${n} cuotas de ${money(Math.round((amt / n) * 100) / 100)}${amt ? '' : ' (pon el costo total arriba)'}`;
    form.querySelector('[data-paid-label]').textContent = multi ? 'Todas las cuotas están pagadas' : 'Ya está pagado';
  }
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.form && el.form.dataset.form === 'cost' && (el.name === 'plan' || el.name === 'months')) updateSplit(el.form);
    if (el.name === 'theme' && el.closest('[data-form="trip"]')) $modal.dataset.theme = el.value;
    // El día exacto manda sobre el mes; cambiar el mes borra un día de otro mes
    if (el.name === 'whenDay' && el.value) {
      const s = el.form.elements.whenMonth, k = el.value.slice(0, 7);
      if (![...s.options].some((o) => o.value === k)) s.add(new Option(k, k));
      s.value = k;
    }
    if (el.name === 'whenMonth') { const d = el.form.elements.whenDay; if (d.value && d.value.slice(0, 7) !== el.value) d.value = ''; }
    if (el.id === 'photoFile') { const files = [...el.files]; el.value = ''; addPhotos(files); }
    if (el.name === 'tpl' && el.form) {
      const x = templates().find((y) => y.id === el.value);
      const F = el.form.elements, info = el.form.querySelector('[data-tpl-info]');
      if (info) info.textContent = x ? `Trae: ${templateCounts(x)}${x.days ? ` · el original duró ${plural(x.days, 'día', 'días')}` : ''}.` : '';
      if (x) {
        ['place', 'origin', 'dest'].forEach((k) => { if (!F[k].value.trim() && x[k]) F[k].value = x[k]; });
        F.currency.value = x.currency || '';
        const th = el.form.querySelector(`input[name="theme"][value="${x.theme}"]`);
        if (th) th.checked = true;
        $modal.dataset.theme = x.theme;
        if (x.days && F.start.value && !F.end.value) F.end.value = iso(addDays(parseD(F.start.value), x.days - 1));
      }
    }
    if (el.id === 'coverFile') { const f = el.files[0]; el.value = ''; setCoverFromFile(f); }
    if (el.id === 'avatarFile') { const f = el.files[0]; el.value = ''; setAvatarFromFile(f); }
    if (el.id === 'importFile') { const f = el.files[0]; el.value = ''; if (f) importAll(f); }
  });

  // Textos que se guardan mientras escribes (sin redibujar la página) y conversor en vivo
  let typing;
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.name === 'amount' && el.form && el.form.dataset.form === 'cost' && el.form.elements.plan) updateSplit(el.form);
    if (el.dataset.conv) {
      const box = el.closest('#conv');
      if (box && box.dataset.cur === 'VES') { updateVes(box); return; }
      const rate = Number(box && box.dataset.rate);
      if (!rate) return;
      const other = box.querySelector(`[data-conv="${el.dataset.conv === 'usd' ? 'loc' : 'usd'}"]`);
      const v = Number(el.value) || 0;
      other.value = el.dataset.conv === 'usd' ? Math.round(v * rate) : Math.round((v / rate) * 100) / 100;
      return;
    }
    if (el.dataset.caption) {
      const p = findTrip(el.dataset.trip).memory.photos.find((x) => x.id === el.dataset.caption);
      p.caption = el.value;
    } else if (el.dataset.trip && el.dataset.field) {
      findTrip(el.dataset.trip)[el.dataset.field] = el.value;
    } else if (el.dataset.trip && el.dataset.mem) {
      findTrip(el.dataset.trip).memory[el.dataset.mem] = el.value;
    } else return;
    clearTimeout(typing);
    typing = setTimeout(save, 400);
  });


  // Funcionar sin conexión (requiere https o localhost)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }

  checkJoinLink();
  render();
  if (sync) { pullSync(); if (syncDirty) pushSync(); drainUploads(); }
})();
