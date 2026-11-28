import { SEED_EVENTS, SEED_ORDERS, SEED_USERS } from '../data/seedData';

const STORAGE_KEYS = {
  events: 'kethickets_events_v3',
  users: 'kethickets_users_v3',
  orders: 'kethickets_orders_v3',
};

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

function readCollection(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const initial = clone(fallback);
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : clone(fallback);
  } catch {
    return clone(fallback);
  }
}

function writeCollection(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function simulateNetwork(signal, delay = 260) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Operación cancelada', 'AbortError'));
      return;
    }

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, delay);

    function onAbort() {
      clearTimeout(timer);
      reject(new DOMException('Operación cancelada', 'AbortError'));
    }

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function buildTicketCode(index = 1) {
  const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  const numPart = String(index).padStart(2, '0');
  return `KETH-2026-${randomPart}${numPart}`;
}

export const kethicketsApi = {
  async getEvents({ signal, category, search, date } = {}) {
    await simulateNetwork(signal, 240);
    let events = readCollection(STORAGE_KEYS.events, SEED_EVENTS);

    if (category && category !== 'Todos') {
      events = events.filter(
        (evt) => evt.category.toLowerCase() === category.toLowerCase()
      );
    }

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      events = events.filter(
        (evt) =>
          evt.title.toLowerCase().includes(q) ||
          evt.venue.toLowerCase().includes(q) ||
          evt.city.toLowerCase().includes(q) ||
          evt.description.toLowerCase().includes(q)
      );
    }

    if (date && date.trim()) {
      events = events.filter((evt) => evt.date === date.trim());
    }

    return events.sort((a, b) => a.date.localeCompare(b.date));
  },

  async getEventById(id, { signal } = {}) {
    await simulateNetwork(signal, 200);
    const events = readCollection(STORAGE_KEYS.events, SEED_EVENTS);
    const found = events.find((evt) => evt.id === id);
    if (!found) {
      throw new Error('No encontramos el evento solicitado.');
    }
    return found;
  },

  async createEvent(payload, { signal } = {}) {
    await simulateNetwork(signal, 280);
    const events = readCollection(STORAGE_KEYS.events, SEED_EVENTS);
    const newEvent = {
      id: `evt-${Date.now()}`,
      title: payload.title.trim(),
      category: payload.category,
      venue: payload.venue.trim(),
      city: payload.city?.trim() || 'San Salvador',
      date: payload.date,
      time: payload.time || '20:00',
      status: payload.status || 'Activo',
      featured: Boolean(payload.featured),
      image: payload.image?.trim() || '/ProyectoPOU/hero.png',
      description:
        payload.description?.trim() ||
        'Evento oficial disponible en la cartelera de Kethickets.',
      zones: payload.zones.map((zone, idx) => ({
        id: zone.id || `z-${Date.now()}-${idx}`,
        name: zone.name.trim(),
        price: Number(zone.price) || 0,
        capacity: Number(zone.capacity) || 100,
        available:
          zone.available !== undefined
            ? Number(zone.available)
            : Number(zone.capacity) || 100,
      })),
    };

    const updated = [newEvent, ...events];
    writeCollection(STORAGE_KEYS.events, updated);
    return newEvent;
  },

  async updateEvent(id, payload, { signal } = {}) {
    await simulateNetwork(signal, 260);
    const events = readCollection(STORAGE_KEYS.events, SEED_EVENTS);
    const index = events.findIndex((evt) => evt.id === id);
    if (index === -1) {
      throw new Error('No se encontró el evento a actualizar.');
    }

    const updatedEvent = {
      ...events[index],
      ...payload,
      zones: payload.zones
        ? payload.zones.map((zone, idx) => ({
            id: zone.id || `z-${Date.now()}-${idx}`,
            name: zone.name.trim(),
            price: Number(zone.price) || 0,
            capacity: Number(zone.capacity) || 0,
            available: Math.min(
              Number(zone.available) || 0,
              Number(zone.capacity) || 0
            ),
          }))
        : events[index].zones,
    };

    events[index] = updatedEvent;
    writeCollection(STORAGE_KEYS.events, events);
    return updatedEvent;
  },

  async deleteEvent(id, { signal } = {}) {
    await simulateNetwork(signal, 220);
    const events = readCollection(STORAGE_KEYS.events, SEED_EVENTS);
    const filtered = events.filter((evt) => evt.id !== id);
    writeCollection(STORAGE_KEYS.events, filtered);
    return { deletedId: id };
  },

  async updateInventory(eventId, zones, { signal } = {}) {
    await simulateNetwork(signal, 220);
    const events = readCollection(STORAGE_KEYS.events, SEED_EVENTS);
    const index = events.findIndex((evt) => evt.id === eventId);
    if (index === -1) {
      throw new Error('Evento no encontrado para actualizar inventario.');
    }

    const normalizedZones = zones.map((z) => {
      const capacity = Math.max(1, Number(z.capacity) || 1);
      const available = Math.min(capacity, Math.max(0, Number(z.available) || 0));
      return {
        ...z,
        price: Math.max(0, Number(z.price) || 0),
        capacity,
        available,
      };
    });

    const totalAvailable = normalizedZones.reduce(
      (sum, z) => sum + z.available,
      0
    );

    events[index] = {
      ...events[index],
      zones: normalizedZones,
      status:
        totalAvailable === 0
          ? 'Agotado'
          : events[index].status === 'Agotado'
          ? 'Activo'
          : events[index].status,
    };

    writeCollection(STORAGE_KEYS.events, events);
    return events[index];
  },

  async login({ email, password }, { signal } = {}) {
    await simulateNetwork(signal, 240);
    const users = readCollection(STORAGE_KEYS.users, SEED_USERS);
    const normalizedEmail = email.trim().toLowerCase();
    const user = users.find(
      (u) =>
        u.email.toLowerCase() === normalizedEmail &&
        String(u.password) === String(password)
    );

    if (!user) {
      throw new Error(
        'Correo o contraseña incorrectos. Verifica tus datos o usa una cuenta de demostración.'
      );
    }

    const { password: _ignored, ...safeUser } = user;
    return safeUser;
  },

  async register({ name, email, password, role = 'cliente', phone = '' }, { signal } = {}) {
    await simulateNetwork(signal, 280);
    const users = readCollection(STORAGE_KEYS.users, SEED_USERS);
    const normalizedEmail = email.trim().toLowerCase();

    if (!name.trim() || !normalizedEmail || !password.trim()) {
      throw new Error('Completa tu nombre, correo electrónico y contraseña.');
    }

    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('Ya existe una cuenta registrada con ese correo electrónico.');
    }

    const createdUser = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      password: password.trim(),
      role: ['cliente', 'organizador', 'administrador'].includes(role)
        ? role
        : 'cliente',
      phone: phone.trim() || '+503 7000-0000',
      createdAt: new Date().toISOString(),
    };

    writeCollection(STORAGE_KEYS.users, [...users, createdUser]);
    const { password: _ignored, ...safeUser } = createdUser;
    return safeUser;
  },

  async getUsers({ signal } = {}) {
    await simulateNetwork(signal, 200);
    const users = readCollection(STORAGE_KEYS.users, SEED_USERS);
    return users.map(({ password: _ignored, ...rest }) => rest);
  },

  async getOrders({ signal, userId } = {}) {
    await simulateNetwork(signal, 220);
    const orders = readCollection(STORAGE_KEYS.orders, SEED_ORDERS);
    const filtered = userId
      ? orders.filter((ord) => ord.userId === userId)
      : orders;
    return filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async createOrder({ user, buyerName, buyerEmail, paymentMethod, items }, { signal } = {}) {
    await simulateNetwork(signal, 350);
    if (!items || items.length === 0) {
      throw new Error('Tu carrito está vacío.');
    }

    const events = readCollection(STORAGE_KEYS.events, SEED_EVENTS);
    const orders = readCollection(STORAGE_KEYS.orders, SEED_ORDERS);

    for (const item of items) {
      const event = events.find((e) => e.id === item.eventId);
      if (!event) {
        throw new Error(`El evento "${item.eventTitle}" ya no está disponible.`);
      }
      const zone = event.zones.find((z) => z.id === item.zoneId);
      if (!zone || zone.available < item.quantity) {
        throw new Error(
          `No hay suficientes boletos disponibles en ${item.zoneName} para ${item.eventTitle}.`
        );
      }
    }

    for (const item of items) {
      const event = events.find((e) => e.id === item.eventId);
      const zone = event.zones.find((z) => z.id === item.zoneId);
      zone.available = Math.max(0, zone.available - item.quantity);
      const totalRemaining = event.zones.reduce((acc, z) => acc + z.available, 0);
      if (totalRemaining === 0) {
        event.status = 'Agotado';
      }
    }
    writeCollection(STORAGE_KEYS.events, events);

    const subtotal = items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
    const serviceFee = Number((subtotal * 0.08).toFixed(2));
    const total = Number((subtotal + serviceFee).toFixed(2));
    const orderId = `ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const issuedAt = new Date().toISOString();

    const tickets = [];
    let counter = 1;
    for (const item of items) {
      for (let q = 0; q < item.quantity; q += 1) {
        const rowLetter = String.fromCharCode(65 + ((counter - 1) % 12));
        const seatNum = 10 + counter;
        tickets.push({
          code: buildTicketCode(counter),
          orderId,
          eventId: item.eventId,
          eventTitle: item.eventTitle,
          category: item.category,
          venue: item.venue,
          date: item.date,
          time: item.time,
          zoneName: item.zoneName,
          seatLabel: `Fila ${rowLetter} · Asiento ${seatNum}`,
          price: item.unitPrice,
          holderName: buyerName.trim(),
          holderEmail: buyerEmail.trim(),
          issuedAt,
        });
        counter += 1;
      }
    }

    const newOrder = {
      id: orderId,
      userId: user?.id || 'guest',
      buyerName: buyerName.trim(),
      buyerEmail: buyerEmail.trim(),
      paymentMethod,
      createdAt: issuedAt,
      status: 'Confirmada',
      subtotal,
      serviceFee,
      total,
      items: clone(items),
      tickets,
    };

    writeCollection(STORAGE_KEYS.orders, [newOrder, ...orders]);
    return newOrder;
  },

  async resetDemoData() {
    writeCollection(STORAGE_KEYS.events, clone(SEED_EVENTS));
    writeCollection(STORAGE_KEYS.users, clone(SEED_USERS));
    writeCollection(STORAGE_KEYS.orders, clone(SEED_ORDERS));
    return true;
  },
};