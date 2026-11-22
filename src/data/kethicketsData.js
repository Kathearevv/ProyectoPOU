export const SERVICE_FEE_RATE = 0.08;

export const STORAGE_KEYS = {
  EVENTS: 'kethickets_events_v1',
  CART: 'kethickets_cart_v1',
  ORDERS: 'kethickets_orders_v1',
  ROLE: 'kethickets_role_v1'
};

export const DEMO_USERS = {
  cliente1: {
    id: 'usr-cliente-1',
    name: 'Kathe Arevalo',
    email: 'kathe.arevalo@ejemplo.com',
    role: 'cliente',
    label: 'Cliente 1: Kathe Arevalo'
  },
  cliente2: {
    id: 'usr-cliente-2',
    name: 'Cristian Arevalo',
    email: 'cristian.arevalo@ejemplo.com',
    role: 'cliente',
    label: 'Cliente 2: Cristian Arevalo'
  },
  organizador: {
    id: 'usr-org-1',
    name: 'Daniel Olivares',
    email: 'daniel.olivares@kethickets.sv',
    role: 'organizador',
    label: 'Organizador: Daniel Olivares'
  },
  administrador: {
    id: 'usr-admin-1',
    name: 'Alejandro Flores',
    email: 'alejandro.flores@kethickets.sv',
    role: 'administrador',
    label: 'Administrador: Alejandro Flores'
  }
};

export const INITIAL_EVENTS = [
  {
    id: 'evt-omar-cortes',
    title: 'Omar Cortés — Gira Si Hoy No Estoy, ¿Mañana Sí?',
    tourName: 'Gira Si Hoy No Estoy, ¿Mañana Sí?',
    category: 'Concierto',
    date: '2026-11-22',
    dayLabel: 'Hoy (2026-11-22)',
    venue: 'Estadio del Cuscatlán',
    status: 'Publicado',
    description:
      'Presentación en vivo de Omar Cortés con Gira Si Hoy No Estoy, ¿Mañana Sí? en Estadio del Cuscatlán.',
    image: '/omar-cortes.jpg',
    imageAlt: 'Escenario y ambiente del concierto de Omar Cortés',
    zones: [
      { id: 'z-oc-gen', name: 'General', price: 45.0, available: 0 },
      { id: 'z-oc-vip', name: 'VIP', price: 95.0, available: 0 },
      { id: 'z-oc-plat', name: 'Platinum', price: 150.0, available: 35 },
      { id: 'z-oc-sky', name: 'Sky', price: 210.0, available: 18 }
    ]
  },
  {
    id: 'evt-beto-conejo',
    title: 'Beto Conejo — Tour Conejo Malo en la Isla',
    tourName: 'Tour Conejo Malo en la Isla',
    category: 'Concierto',
    date: '2026-12-05',
    dayLabel: 'Sábado (2026-12-05)',
    venue: 'Estadio del Mágico González',
    status: 'Publicado',
    description:
      'Beto Conejo llega con Tour Conejo Malo en la Isla al Estadio del Mágico González.',
    image: '/beto-conejo.jpg',
    imageAlt: 'Escenario y luces del Tour Conejo Malo en la Isla de Beto Conejo',
    zones: [
      { id: 'z-bc-gen', name: 'General', price: 48.0, available: 85 },
      { id: 'z-bc-vip', name: 'VIP', price: 110.0, available: 30 },
      { id: 'z-bc-plat', name: 'Platinum', price: 160.0, available: 25 },
      { id: 'z-bc-sky', name: 'Sky', price: 220.0, available: 15 }
    ]
  },
  {
    id: 'evt-roneo-sanchez',
    title: 'Roneo Sánchez — Tour Rey del Amargue y la Media Noche',
    tourName: 'Tour Rey del Amargue y la Media Noche',
    category: 'Concierto',
    date: '2026-11-28',
    dayLabel: 'Sábado (2026-11-28)',
    venue: 'Estadio del Cuscatlán',
    status: 'Publicado',
    description:
      'Noche especial con Roneo Sánchez y su Tour Rey del Amargue y la Media Noche en Estadio del Cuscatlán.',
    image: '/roneo-sanchez.jpg',
    imageAlt: 'Presentación en vivo del Tour Rey del Amargue y la Media Noche de Roneo Sánchez',
    zones: [
      { id: 'z-rs-gen', name: 'General', price: 42.0, available: 75 },
      { id: 'z-rs-vip', name: 'VIP', price: 98.0, available: 28 },
      { id: 'z-rs-plat', name: 'Platinum', price: 145.0, available: 22 },
      { id: 'z-rs-sky', name: 'Sky', price: 195.0, available: 14 }
    ]
  },
  {
    id: 'evt-festival-lago',
    title: 'Festival Acústico del Lago',
    tourName: 'Sesiones en Vivo',
    category: 'Concierto',
    date: '2026-12-18',
    dayLabel: 'Viernes (2026-12-18)',
    venue: 'Anfiteatro de Coatepeque',
    status: 'Publicado',
    description:
      'Encuentro musical al aire libre en el Anfiteatro de Coatepeque.',
    image: '/festival-lago.jpg',
    imageAlt: 'Escenario al aire libre del Festival Acústico del Lago',
    zones: [
      { id: 'z-fl-gen', name: 'General', price: 32.0, available: 90 },
      { id: 'z-fl-vip', name: 'VIP', price: 68.0, available: 35 },
      { id: 'z-fl-plat', name: 'Platinum', price: 105.0, available: 20 },
      { id: 'z-fl-sky', name: 'Sky', price: 140.0, available: 12 }
    ]
  },
  {
    id: 'evt-teatro-nacional',
    title: 'Ópera Nocturna: El Fantasma del Telón',
    tourName: 'Temporada Escénica',
    category: 'Teatro',
    date: '2026-12-10',
    dayLabel: 'Jueves (2026-12-10)',
    venue: 'Gran Teatro Nacional',
    status: 'Publicado',
    description:
      'Función de Ópera Nocturna: El Fantasma del Telón en el Gran Teatro Nacional.',
    image: '/teatro-nacional.jpg',
    imageAlt: 'Fachada y sala del Gran Teatro Nacional',
    zones: [
      { id: 'z-tn-gen', name: 'General', price: 28.0, available: 60 },
      { id: 'z-tn-vip', name: 'VIP', price: 55.0, available: 24 },
      { id: 'z-tn-plat', name: 'Platinum', price: 80.0, available: 18 },
      { id: 'z-tn-sky', name: 'Sky', price: 110.0, available: 10 }
    ]
  },
  {
    id: 'evt-cisne-cristal',
    title: 'Compañía Cisne de Cristal: Lago de Invierno',
    tourName: 'Gala de Danza',
    category: 'Teatro',
    date: '2026-12-16',
    dayLabel: 'Miércoles (2026-12-16)',
    venue: 'Sala Presidente',
    status: 'Publicado',
    description:
      'Montaje escénico Compañía Cisne de Cristal: Lago de Invierno en Sala Presidente.',
    image: '/cisne-cristal.jpg',
    imageAlt: 'Presentación de danza escénica en Compañía Cisne de Cristal: Lago de Invierno',
    zones: [
      { id: 'z-cc-gen', name: 'General', price: 25.0, available: 55 },
      { id: 'z-cc-vip', name: 'VIP', price: 48.0, available: 22 },
      { id: 'z-cc-plat', name: 'Platinum', price: 72.0, available: 16 },
      { id: 'z-cc-sky', name: 'Sky', price: 95.0, available: 10 }
    ]
  },
  {
    id: 'evt-noche-comedia',
    title: 'Noche de Comedia y Stand-Up',
    tourName: 'Gira de Risas',
    category: 'Teatro',
    date: '2026-12-20',
    dayLabel: 'Domingo (2026-12-20)',
    venue: 'Teatro Luis Poma',
    status: 'Publicado',
    description:
      'Especial de comedia en vivo y monólogos en el Teatro Luis Poma.',
    image: '/noche-comedia.jpg',
    imageAlt: 'Escenario iluminado para Noche de Comedia y Stand-Up',
    zones: [
      { id: 'z-nc-gen', name: 'General', price: 18.0, available: 65 },
      { id: 'z-nc-vip', name: 'VIP', price: 35.0, available: 25 },
      { id: 'z-nc-plat', name: 'Platinum', price: 52.0, available: 18 },
      { id: 'z-nc-sky', name: 'Sky', price: 70.0, available: 12 }
    ]
  },
  {
    id: 'evt-magico-gonzalez',
    title: 'Duelo de la Azulita vs. Guerreros del Trópico',
    tourName: 'Jornada de Estadio',
    category: 'Deportes',
    date: '2026-11-25',
    dayLabel: 'Miércoles (2026-11-25)',
    venue: 'Estadio del Mágico González',
    status: 'Publicado',
    description:
      'Partido oficial en el Estadio del Mágico González: Duelo de la Azulita vs. Guerreros del Trópico.',
    image: '/magico-gonzalez.jpg',
    imageAlt: 'Vista del Estadio del Mágico González para jornada deportiva',
    zones: [
      { id: 'z-mg-gen', name: 'General', price: 15.0, available: 120 },
      { id: 'z-mg-vip', name: 'VIP', price: 32.0, available: 60 },
      { id: 'z-mg-plat', name: 'Platinum', price: 50.0, available: 35 },
      { id: 'z-mg-sky', name: 'Sky', price: 75.0, available: 20 }
    ]
  },
  {
    id: 'evt-copa-metropolitana',
    title: 'Clásico Metropolitano',
    tourName: 'Torneo Apertura',
    category: 'Deportes',
    date: '2026-12-12',
    dayLabel: 'Sábado (2026-12-12)',
    venue: 'Complejo Deportivo Flor Blanca',
    status: 'Publicado',
    description:
      'Encuentro deportivo Clásico Metropolitano en el Complejo Deportivo Flor Blanca.',
    image: '/clasico-metropolitano.jpg',
    imageAlt: 'Cancha y graderío para el partido Clásico Metropolitano',
    zones: [
      { id: 'z-cm-gen', name: 'General', price: 14.0, available: 95 },
      { id: 'z-cm-vip', name: 'VIP', price: 28.0, available: 50 },
      { id: 'z-cm-plat', name: 'Platinum', price: 44.0, available: 28 },
      { id: 'z-cm-sky', name: 'Sky', price: 65.0, available: 15 }
    ]
  },
  {
    id: 'evt-copa-baloncesto',
    title: 'Copa Universitaria de Baloncesto',
    tourName: 'Finales de Temporada',
    category: 'Deportes',
    date: '2026-12-22',
    dayLabel: 'Martes (2026-12-22)',
    venue: 'Gimnasio Nacional José Adolfo Pineda',
    status: 'Publicado',
    description:
      'Finales de la Copa Universitaria de Baloncesto en el Gimnasio Nacional José Adolfo Pineda.',
    image: '/copa-baloncesto.jpg',
    imageAlt: 'Cancha y graderío para la Copa Universitaria de Baloncesto',
    zones: [
      { id: 'z-cb-gen', name: 'General', price: 12.0, available: 110 },
      { id: 'z-cb-vip', name: 'VIP', price: 25.0, available: 55 },
      { id: 'z-cb-plat', name: 'Platinum', price: 38.0, available: 30 },
      { id: 'z-cb-sky', name: 'Sky', price: 58.0, available: 16 }
    ]
  }
];

export const INITIAL_ORDERS = [
  {
    id: 'KT-840192-1',
    eventId: 'evt-omar-cortes',
    eventTitle: 'Omar Cortés — Gira Si Hoy No Estoy, ¿Mañana Sí?',
    date: '2026-11-22',
    venue: 'Estadio del Cuscatlán',
    zoneName: 'Sky',
    quantity: 1,
    unitPrice: 210.0,
    subtotal: 210.0,
    serviceFee: 16.8,
    total: 226.8,
    buyerName: 'Kathe Arevalo',
    buyerEmail: 'kathe.arevalo@ejemplo.com',
    paymentMethod: 'Tarjeta',
    createdAt: '2026-11-22',
    status: 'Emitido'
  },
  {
    id: 'KT-840192-2',
    eventId: 'evt-teatro-nacional',
    eventTitle: 'Ópera Nocturna: El Fantasma del Telón',
    date: '2026-12-10',
    venue: 'Gran Teatro Nacional',
    zoneName: 'General',
    quantity: 2,
    unitPrice: 28.0,
    subtotal: 56.0,
    serviceFee: 4.48,
    total: 60.48,
    buyerName: 'Cristian Arevalo',
    buyerEmail: 'cristian.arevalo@ejemplo.com',
    paymentMethod: 'Transferencia',
    createdAt: '2026-11-21',
    status: 'Emitido'
  }
];

export function calculateOrderAmounts(unitPrice, quantity, feeRate = SERVICE_FEE_RATE) {
  const safePrice = Math.max(0, Number(unitPrice) || 0);
  const safeQty = Math.max(1, Math.floor(Number(quantity) || 1));
  const subtotal = Number((safePrice * safeQty).toFixed(2));
  const serviceFee = Number((subtotal * feeRate).toFixed(2));
  const total = Number((subtotal + serviceFee).toFixed(2));
  return { subtotal, serviceFee, total };
}

export function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === undefined) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveState(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignorar errores de almacenamiento
  }
}