import React, { useEffect, useMemo, useState } from 'react';
import {
  DEMO_USERS,
  INITIAL_EVENTS,
  INITIAL_ORDERS,
  SERVICE_FEE_RATE,
  STORAGE_KEYS,
  calculateOrderAmounts,
  loadState,
  saveState
} from './data/kethicketsData';
import './styles/kethickets.css';

function formatMoney(amount) {
  return `$${Number(amount || 0).toFixed(2)}`;
}

function TicketQrBadge({ code }) {
  const cells = useMemo(() => {
    const seed = String(code || 'KETHICKETS');
    const grid = [];
    for (let i = 0; i < 49; i += 1) {
      const charCode = seed.charCodeAt(i % seed.length);
      const isCorner =
        i < 3 ||
        (i >= 7 && i < 10) ||
        (i >= 14 && i < 17) ||
        (i >= 4 && i < 7) ||
        (i >= 35 && i < 38) ||
        (i >= 42 && i < 45);
      grid.push(isCorner ? true : (charCode + i * 7) % 3 !== 0);
    }
    return grid;
  }, [code]);

  return (
    <div className="kt-qr-box" aria-label={`Código QR del boleto ${code}`}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 14px)',
          gap: '2px',
          justifyContent: 'center',
          background: '#f3f7f4',
          padding: '10px',
          borderRadius: '8px',
          width: 'fit-content',
          margin: '0 auto 0.65rem'
        }}
      >
        {cells.map((filled, idx) => (
          <span
            key={idx}
            style={{
              width: '14px',
              height: '14px',
              backgroundColor: filled ? '#182c25' : '#f3f7f4',
              display: 'block'
            }}
          />
        ))}
      </div>
      <p style={{ margin: 0, fontWeight: 700, color: '#d6b86a' }}>Código: {code}</p>
    </div>
  );
}

export default function App() {
  const [events, setEvents] = useState(() => loadState(STORAGE_KEYS.EVENTS, INITIAL_EVENTS));
  const [cart, setCart] = useState(() => loadState(STORAGE_KEYS.CART, []));
  const [orders, setOrders] = useState(() => loadState(STORAGE_KEYS.ORDERS, INITIAL_ORDERS));
  const [currentUserKey, setCurrentUserKey] = useState(() =>
    loadState(STORAGE_KEYS.ROLE, 'cliente1')
  );

  const [activeView, setActiveView] = useState('eventos');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEventId, setSelectedEventId] = useState(INITIAL_EVENTS[0].id);

  const [selectedZoneId, setSelectedZoneId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [formError, setFormError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [checkoutStep, setCheckoutStep] = useState(1);
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Tarjeta');
  const [cardNumber, setCardNumber] = useState('');
  const [lastOrder, setLastOrder] = useState(null);

  const currentUser = DEMO_USERS[currentUserKey] || DEMO_USERS.cliente1;

  useEffect(() => {
    saveState(STORAGE_KEYS.EVENTS, events);
  }, [events]);

  useEffect(() => {
    saveState(STORAGE_KEYS.CART, cart);
  }, [cart]);

  useEffect(() => {
    saveState(STORAGE_KEYS.ORDERS, orders);
  }, [orders]);

  useEffect(() => {
    saveState(STORAGE_KEYS.ROLE, currentUserKey);
    setBuyerName(currentUser.name);
    setBuyerEmail(currentUser.email);
  }, [currentUserKey, currentUser.name, currentUser.email]);

  const selectedEvent = useMemo(
    () => events.find((ev) => ev.id === selectedEventId) || events[0] || null,
    [events, selectedEventId]
  );

  useEffect(() => {
    if (!selectedEvent || !Array.isArray(selectedEvent.zones)) return;
    const firstAvailable = selectedEvent.zones.find((z) => z.available > 0);
    setSelectedZoneId(firstAvailable ? firstAvailable.id : selectedEvent.zones[0]?.id || '');
    setQuantity(1);
    setFormError('');
  }, [selectedEvent]);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const matchesCat = categoryFilter === 'Todos' || ev.category === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        (ev.tourName && ev.tourName.toLowerCase().includes(q)) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [events, categoryFilter, searchQuery]);

  const cartSummary = useMemo(() => {
    const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
    const serviceFee = Number((subtotal * SERVICE_FEE_RATE).toFixed(2));
    const total = Number((subtotal + serviceFee).toFixed(2));
    return {
      subtotal: Number(subtotal.toFixed(2)),
      serviceFee,
      total
    };
  }, [cart]);

  const salesByCategory = useMemo(() => {
    const totals = { Concierto: 0, Teatro: 0, Deportes: 0 };
    orders.forEach((ord) => {
      const match = events.find((e) => e.id === ord.eventId);
      const cat = match?.category || 'Concierto';
      totals[cat] = Number(((totals[cat] || 0) + Number(ord.total || 0)).toFixed(2));
    });
    return totals;
  }, [orders, events]);

  function handleOpenDetail(eventId) {
    setSelectedEventId(eventId);
    setActiveView('detalle');
    setDrawerOpen(false);
    setStatusMessage('');
    setFormError('');
  }

  function handleAddToCart(e) {
    e.preventDefault();
    if (!selectedEvent) return;
    const zone = selectedEvent.zones.find((z) => z.id === selectedZoneId);
    if (!zone) {
      setFormError('Selecciona una zona válida.');
      return;
    }
    if (zone.available <= 0) {
      setFormError(`La zona ${zone.name} está agotada. Elige otra zona con cupo.`);
      return;
    }
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > zone.available) {
      setFormError(`Ingresa una cantidad entre 1 y ${zone.available} boletos.`);
      return;
    }

    setFormError('');
    setStatusMessage('');
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.eventId === selectedEvent.id && item.zoneId === zone.id
      );
      if (existingIndex >= 0) {
        const next = [...prev];
        const combinedQty = Math.min(zone.available, next[existingIndex].quantity + qty);
        next[existingIndex] = { ...next[existingIndex], quantity: combinedQty };
        return next;
      }
      return [
        ...prev,
        {
          eventId: selectedEvent.id,
          eventTitle: selectedEvent.title,
          tourName: selectedEvent.tourName,
          date: selectedEvent.date,
          venue: selectedEvent.venue,
          zoneId: zone.id,
          zoneName: zone.name,
          unitPrice: zone.price,
          quantity: qty
        }
      ];
    });
    setStatusMessage(`Se agregaron ${qty} boleto(s) de ${zone.name} al carrito.`);
    setActiveView('carrito');
  }

  function handleRemoveCartItem(eventId, zoneId) {
    setCart((prev) => prev.filter((item) => !(item.eventId === eventId && item.zoneId === zoneId)));
  }

  function handlePayOrder(e) {
    e.preventDefault();
    if (isLoading) return;
    if (cart.length === 0) {
      setFormError('Tu carrito está vacío.');
      return;
    }
    if (!buyerName.trim() || !buyerEmail.trim() || !buyerEmail.includes('@')) {
      setFormError('Completa un nombre y un correo electrónico válido.');
      return;
    }
    if (paymentMethod === 'Tarjeta' && cardNumber.replace(/\D/g, '').length < 8) {
      setFormError('Ingresa un número de tarjeta simulado de al menos 8 dígitos.');
      return;
    }

    setFormError('');
    setIsLoading(true);

    setTimeout(() => {
      const createdOrders = cart.map((item, index) => {
        const amounts = calculateOrderAmounts(item.unitPrice, item.quantity, SERVICE_FEE_RATE);
        const ticketCode = `KT-${Date.now().toString().slice(-6)}-${index + 1}`;
        return {
          id: ticketCode,
          eventId: item.eventId,
          eventTitle: item.eventTitle,
          date: item.date,
          venue: item.venue,
          zoneName: item.zoneName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: amounts.subtotal,
          serviceFee: amounts.serviceFee,
          total: amounts.total,
          buyerName: buyerName.trim(),
          buyerEmail: buyerEmail.trim(),
          paymentMethod,
          createdAt: new Date().toISOString().slice(0, 10),
          status: 'Emitido'
        };
      });

      setEvents((prevEvents) =>
        prevEvents.map((ev) => ({
          ...ev,
          zones: ev.zones.map((z) => {
            const bought = cart
              .filter((c) => c.eventId === ev.id && c.zoneId === z.id)
              .reduce((sum, c) => sum + c.quantity, 0);
            return bought > 0 ? { ...z, available: Math.max(0, z.available - bought) } : z;
          })
        }))
      );

      setOrders((prev) => [...createdOrders, ...prev]);
      setCart([]);
      setCardNumber('');
      setLastOrder(createdOrders[0]);
      setCheckoutStep(4);
      setIsLoading(false);
      setStatusMessage('Compra confirmada y boletos electrónicos emitidos.');
    }, 500);
  }

  function handleAdjustZoneStock(eventId, zoneId, delta) {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId) return ev;
        return {
          ...ev,
          zones: ev.zones.map((z) =>
            z.id === zoneId ? { ...z, available: Math.max(0, z.available + delta) } : z
          )
        };
      })
    );
  }

  function handleResetDemoData() {
    setIsLoading(true);
    setTimeout(() => {
      setEvents(INITIAL_EVENTS);
      setOrders(INITIAL_ORDERS);
      setCart([]);
      setLastOrder(null);
      setCheckoutStep(1);
      setFormError('');
      setStatusMessage('Datos de prueba restaurados correctamente.');
      setIsLoading(false);
    }, 300);
  }

  const canManageAdmin = currentUser.role === 'administrador' || currentUser.role === 'organizador';

  return (
    <div>
      <header className="kt-header">
        <div className="kt-header-inner">
          <div className="kt-brand-wrap">
            <button
              type="button"
              className="kt-btn kt-btn-secundario kt-menu-btn"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-expanded={drawerOpen}
              aria-label="Abrir menú lateral"
            >
              ☰ Menú
            </button>
            <h1 className="kt-brand">
              KET<span>HICKETS</span>
            </h1>
          </div>

          <nav className="kt-nav" aria-label="Navegación principal">
            <button
              type="button"
              className={`kt-btn ${activeView === 'eventos' ? '' : 'kt-btn-secundario'}`}
              onClick={() => setActiveView('eventos')}
            >
              Eventos ({events.length})
            </button>
            <button
              type="button"
              className={`kt-btn ${activeView === 'carrito' ? '' : 'kt-btn-secundario'}`}
              onClick={() => {
                setCheckoutStep(1);
                setActiveView('carrito');
              }}
            >
              Carrito ({cart.reduce((s, i) => s + i.quantity, 0)})
            </button>
            <button
              type="button"
              className={`kt-btn ${activeView === 'boletos' ? '' : 'kt-btn-secundario'}`}
              onClick={() => setActiveView('boletos')}
            >
              Mis boletos ({orders.length})
            </button>
            <button
              type="button"
              className={`kt-btn ${activeView === 'perfil' ? '' : 'kt-btn-secundario'}`}
              onClick={() => setActiveView('perfil')}
            >
              Perfil ({currentUser.name.split(' ')[0]})
            </button>
            <button
              type="button"
              className={`kt-btn ${activeView === 'admin' ? '' : 'kt-btn-secundario'}`}
              onClick={() => setActiveView('admin')}
            >
              Admin / Reportes
            </button>
          </nav>
        </div>
      </header>

      {drawerOpen && (
        <div
          className="kt-drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`kt-drawer ${drawerOpen ? 'is-open' : ''}`} aria-label="Menú lateral">
        <div className="kt-drawer-head">
          <strong>Kethickets</strong>
          <button
            type="button"
            className="kt-btn kt-btn-secundario"
            onClick={() => setDrawerOpen(false)}
          >
            ✕
          </button>
        </div>

        <div className="kt-drawer-nav">
          <span className="kt-drawer-label">Secciones</span>
          <button
            type="button"
            className={`kt-drawer-link ${activeView === 'eventos' ? 'active' : ''}`}
            onClick={() => {
              setCategoryFilter('Todos');
              setActiveView('eventos');
              setDrawerOpen(false);
            }}
          >
            Todos los eventos
          </button>
          {['Concierto', 'Teatro', 'Deportes'].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`kt-drawer-link ${
                activeView === 'eventos' && categoryFilter === cat ? 'active' : ''
              }`}
              onClick={() => {
                setCategoryFilter(cat);
                setActiveView('eventos');
                setDrawerOpen(false);
              }}
            >
              {cat}
            </button>
          ))}
          <button
            type="button"
            className={`kt-drawer-link ${activeView === 'boletos' ? 'active' : ''}`}
            onClick={() => {
              setActiveView('boletos');
              setDrawerOpen(false);
            }}
          >
            Mis boletos y QR
          </button>
          <button
            type="button"
            className={`kt-drawer-link ${activeView === 'admin' ? 'active' : ''}`}
            onClick={() => {
              setActiveView('admin');
              setDrawerOpen(false);
            }}
          >
            Panel de administración y reportes
          </button>
        </div>
      </aside>

      <main className="kt-container">
        {isLoading && (
          <div className="kt-alerta-exito" style={{ marginBottom: '1rem' }} role="status">
            Procesando operación simulada...
          </div>
        )}

        {formError && (
          <div className="kt-alerta-error" style={{ marginBottom: '1rem' }} role="alert">
            {formError}
          </div>
        )}

        {statusMessage && !formError && (
          <div className="kt-alerta-exito" style={{ marginBottom: '1rem' }} role="status">
            {statusMessage}
          </div>
        )}

        {activeView === 'eventos' && (
          <section aria-label="Catálogo de eventos">
            <div className="kt-card" style={{ marginBottom: '1.25rem' }}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem'
                }}
              >
                <div>
                  <h2 style={{ margin: 0 }}>Cartelera de Eventos</h2>
                  <p style={{ margin: '0.2rem 0 0', color: 'var(--salvia-suave)' }}>
                    Filtra por Concierto, Teatro o Deportes y abre el detalle para elegir zona.
                  </p>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {['Todos', 'Concierto', 'Teatro', 'Deportes'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`kt-btn ${categoryFilter === cat ? '' : 'kt-btn-secundario'}`}
                      onClick={() => setCategoryFilter(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="buscar-evento" style={{ display: 'block', marginBottom: '0.35rem' }}>
                  Buscar por evento, tour o sede
                </label>
                <input
                  id="buscar-evento"
                  type="text"
                  className="kt-input"
                  placeholder="Ej. Omar Cortés, Beto Conejo, Roneo Sánchez, Teatro Nacional..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {filteredEvents.length === 0 ? (
              <div className="kt-card">
                <p style={{ margin: 0 }}>No se encontraron eventos con ese filtro o búsqueda.</p>
                <button
                  type="button"
                  className="kt-btn"
                  onClick={() => {
                    setCategoryFilter('Todos');
                    setSearchQuery('');
                  }}
                >
                  Limpiar filtros
                </button>
              </div>
            ) : (
              <div className="kt-grid-eventos">
                {filteredEvents.map((ev) => {
                  const minPrice = Math.min(...ev.zones.map((z) => z.price));
                  const totalAvailable = ev.zones.reduce((sum, z) => sum + z.available, 0);

                  return (
                    <article key={ev.id} className="kt-card">
                      {ev.image && (
                        <img
                          src={ev.image}
                          alt={ev.imageAlt || ev.title}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      )}
                      <span className="kt-badge">{ev.category}</span>
                      <h3 style={{ margin: 0 }}>{ev.title}</h3>
                      {ev.tourName && (
                        <p style={{ margin: 0, color: 'var(--dorado-sutil)', fontWeight: 600 }}>
                          Tour / Temporada: {ev.tourName}
                        </p>
                      )}
                      <p style={{ margin: 0, color: 'var(--salvia-suave)' }}>
                        <strong>Fecha:</strong> {ev.date} · <strong>Sede:</strong> {ev.venue}
                      </p>
                      <p style={{ margin: 0 }}>{ev.description}</p>
                      <p style={{ margin: 0 }}>
                        <strong>Desde:</strong> {formatMoney(minPrice)} ·{' '}
                        <strong>Disponibles:</strong> {totalAvailable}
                      </p>
                      <button
                        type="button"
                        className="kt-btn"
                        style={{ marginTop: 'auto' }}
                        onClick={() => handleOpenDetail(ev.id)}
                      >
                        Ver detalle y zonas
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {activeView === 'detalle' && selectedEvent && (
          <section className="kt-card" aria-label="Detalle del evento">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <button
                type="button"
                className="kt-btn kt-btn-secundario"
                onClick={() => setActiveView('eventos')}
              >
                ← Volver a eventos
              </button>
            </div>

            {selectedEvent.image && (
              <img
                src={selectedEvent.image}
                alt={selectedEvent.imageAlt || selectedEvent.title}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            )}

            <span className="kt-badge">{selectedEvent.category}</span>
            <h2 style={{ margin: 0 }}>{selectedEvent.title}</h2>
            <p style={{ margin: 0, color: 'var(--dorado-sutil)', fontWeight: 600 }}>
              {selectedEvent.tourName}
            </p>
            <p style={{ margin: 0, color: 'var(--salvia-suave)' }}>
              <strong>Fecha:</strong> {selectedEvent.date} · <strong>Sede:</strong>{' '}
              {selectedEvent.venue} · <strong>Estado:</strong> {selectedEvent.status}
            </p>
            <p style={{ margin: 0 }}>{selectedEvent.description}</p>

            <div className="kt-tabla-wrap">
              <table className="kt-tabla">
                <thead>
                  <tr>
                    <th>Zona</th>
                    <th>Precio</th>
                    <th>Disponibilidad</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedEvent.zones.map((z) => (
                    <tr key={z.id}>
                      <td>{z.name}</td>
                      <td>{formatMoney(z.price)}</td>
                      <td>{z.available > 0 ? `${z.available} disponibles` : 'Agotada'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <form onSubmit={handleAddToCart} style={{ display: 'grid', gap: '0.85rem' }}>
              <div>
                <label htmlFor="zona-select" style={{ display: 'block', marginBottom: '0.35rem' }}>
                  Selecciona zona
                </label>
                <select
                  id="zona-select"
                  className="kt-select"
                  value={selectedZoneId}
                  onChange={(e) => setSelectedZoneId(e.target.value)}
                >
                  {selectedEvent.zones.map((z) => (
                    <option key={z.id} value={z.id} disabled={z.available <= 0}>
                      {z.name} — {formatMoney(z.price)}{' '}
                      {z.available <= 0 ? '(Agotada)' : `(${z.available} disp.)`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="cantidad-input" style={{ display: 'block', marginBottom: '0.35rem' }}>
                  Cantidad de boletos
                </label>
                <input
                  id="cantidad-input"
                  type="number"
                  min="1"
                  max="10"
                  className="kt-input"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>

              <button type="submit" className="kt-btn">
                Agregar al carrito
              </button>
            </form>
          </section>
        )}

        {activeView === 'carrito' && (
          <section className="kt-card" aria-label="Carrito y pago simulado">
            <h2 style={{ margin: 0 }}>Carrito y Compra (Cargo por servicio: 8 %)</h2>
            <p style={{ margin: 0, color: 'var(--salvia-suave)' }}>
              Paso {checkoutStep} de 4: 1. Selección · 2. Resumen · 3. Pago simulado · 4. Boleto
            </p>

            {cart.length === 0 ? (
              <div>
                <p style={{ margin: '0.5rem 0 1rem' }}>No tienes boletos en el carrito.</p>
                <button type="button" className="kt-btn" onClick={() => setActiveView('eventos')}>
                  Explorar eventos
                </button>
              </div>
            ) : (
              <>
                <div className="kt-tabla-wrap">
                  <table className="kt-tabla">
                    <thead>
                      <tr>
                        <th>Evento</th>
                        <th>Zona</th>
                        <th>Cant.</th>
                        <th>Unitario</th>
                        <th>Subtotal</th>
                        <th>Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cart.map((item) => (
                        <tr key={`${item.eventId}-${item.zoneId}`}>
                          <td>{item.eventTitle}</td>
                          <td>{item.zoneName}</td>
                          <td>{item.quantity}</td>
                          <td>{formatMoney(item.unitPrice)}</td>
                          <td>{formatMoney(item.unitPrice * item.quantity)}</td>
                          <td>
                            <button
                              type="button"
                              className="kt-btn kt-btn-secundario"
                              onClick={() => handleRemoveCartItem(item.eventId, item.zoneId)}
                            >
                              Quitar
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="kt-card" style={{ backgroundColor: 'var(--pino-bosque)' }}>
                  <p style={{ margin: 0 }}>
                    <strong>Subtotal:</strong> {formatMoney(cartSummary.subtotal)}
                  </p>
                  <p style={{ margin: 0 }}>
                    <strong>Cargo por servicio (8 %):</strong> {formatMoney(cartSummary.serviceFee)}
                  </p>
                  <p style={{ margin: 0, fontSize: '1.1rem', color: 'var(--dorado-sutil)' }}>
                    <strong>Total a pagar:</strong> {formatMoney(cartSummary.total)}
                  </p>
                </div>

                <form onSubmit={handlePayOrder} style={{ display: 'grid', gap: '0.85rem' }}>
                  <div>
                    <label htmlFor="buyer-name" style={{ display: 'block', marginBottom: '0.35rem' }}>
                      Nombre del comprador
                    </label>
                    <input
                      id="buyer-name"
                      type="text"
                      className="kt-input"
                      value={buyerName}
                      onFocus={() => setCheckoutStep(2)}
                      onChange={(e) => setBuyerName(e.target.value)}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="buyer-email"
                      style={{ display: 'block', marginBottom: '0.35rem' }}
                    >
                      Correo electrónico
                    </label>
                    <input
                      id="buyer-email"
                      type="email"
                      className="kt-input"
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="payment-method"
                      style={{ display: 'block', marginBottom: '0.35rem' }}
                    >
                      Método de pago simulado
                    </label>
                    <select
                      id="payment-method"
                      className="kt-select"
                      value={paymentMethod}
                      onFocus={() => setCheckoutStep(3)}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    >
                      <option value="Tarjeta">Tarjeta de crédito / débito (simulada)</option>
                      <option value="Transferencia">Transferencia bancaria (simulada)</option>
                    </select>
                  </div>

                  {paymentMethod === 'Tarjeta' && (
                    <div>
                      <label
                        htmlFor="card-number"
                        style={{ display: 'block', marginBottom: '0.35rem' }}
                      >
                        Número de tarjeta simulado
                      </label>
                      <input
                        id="card-number"
                        type="text"
                        className="kt-input"
                        placeholder="4242 4242 4242 4242"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                      />
                    </div>
                  )}

                  <button type="submit" className="kt-btn" disabled={isLoading}>
                    {isLoading
                      ? 'Confirmando pago...'
                      : `Confirmar compra (${formatMoney(cartSummary.total)})`}
                  </button>
                </form>
              </>
            )}

            {lastOrder && (
              <div className="kt-card" style={{ backgroundColor: 'var(--pino-bosque)' }}>
                <h3 style={{ margin: 0 }}>Último boleto emitido</h3>
                <p style={{ margin: 0 }}>
                  {lastOrder.eventTitle} — Zona {lastOrder.zoneName} ({lastOrder.quantity} boleto(s))
                </p>
                <TicketQrBadge code={lastOrder.id} />
                <button type="button" className="kt-btn" onClick={() => setActiveView('boletos')}>
                  Ver todos mis boletos
                </button>
              </div>
            )}
          </section>
        )}

        {activeView === 'boletos' && (
          <section className="kt-card" aria-label="Mis boletos electrónicos">
            <h2 style={{ margin: 0 }}>Boletos Electrónicos</h2>
            {orders.length === 0 ? (
              <p style={{ margin: 0 }}>Aún no hay boletos emitidos.</p>
            ) : (
              <div className="kt-grid-eventos">
                {orders.map((ord) => (
                  <article
                    key={ord.id}
                    className="kt-card"
                    style={{ backgroundColor: 'var(--pino-bosque)' }}
                  >
                    <span className="kt-badge">{ord.status}</span>
                    <h3 style={{ margin: 0 }}>{ord.eventTitle}</h3>
                    <p style={{ margin: 0, color: 'var(--salvia-suave)' }}>
                      {ord.date} · {ord.venue}
                    </p>
                    <p style={{ margin: 0 }}>
                      <strong>Zona:</strong> {ord.zoneName} · <strong>Cantidad:</strong>{' '}
                      {ord.quantity}
                    </p>
                    <p style={{ margin: 0 }}>
                      <strong>Comprador:</strong> {ord.buyerName} · <strong>Total:</strong>{' '}
                      {formatMoney(ord.total)}
                    </p>
                    <TicketQrBadge code={ord.id} />
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeView === 'perfil' && (
          <section className="kt-card" aria-label="Sesión y perfil de usuario">
            <h2 style={{ margin: 0 }}>Perfil y Sesión Simulada</h2>
            <p style={{ margin: 0, color: 'var(--salvia-suave)' }}>
              Selecciona cualquiera de los perfiles del equipo para probar los roles en la interfaz.
            </p>

            <div>
              <label htmlFor="usuario-select" style={{ display: 'block', marginBottom: '0.35rem' }}>
                Usuario activo
              </label>
              <select
                id="usuario-select"
                className="kt-select"
                value={currentUserKey}
                onChange={(e) => setCurrentUserKey(e.target.value)}
              >
                {Object.entries(DEMO_USERS).map(([key, usr]) => (
                  <option key={key} value={key}>
                    {usr.label} ({usr.role})
                  </option>
                ))}
              </select>
            </div>

            <div className="kt-card" style={{ backgroundColor: 'var(--pino-bosque)' }}>
              <p style={{ margin: 0 }}>
                <strong>Nombre:</strong> {currentUser.name}
              </p>
              <p style={{ margin: 0 }}>
                <strong>Correo:</strong> {currentUser.email}
              </p>
              <p style={{ margin: 0 }}>
                <strong>Rol:</strong> {currentUser.role}
              </p>
            </div>
          </section>
        )}

        {activeView === 'admin' && (
          <section className="kt-card" aria-label="Panel de administración y reportes">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem'
              }}
            >
              <div>
                <h2 style={{ margin: 0 }}>Administración, Inventario y Reportes</h2>
                <p style={{ margin: 0, color: 'var(--salvia-suave)' }}>
                  Sesión actual: {currentUser.name} ({currentUser.role})
                </p>
              </div>
              <button
                type="button"
                className="kt-btn kt-btn-secundario"
                onClick={handleResetDemoData}
                disabled={isLoading}
              >
                Restaurar datos de prueba
              </button>
            </div>

            <div className="kt-grid-eventos">
              <div className="kt-card" style={{ backgroundColor: 'var(--pino-bosque)' }}>
                <strong>Ventas Concierto</strong>
                <span style={{ fontSize: '1.35rem', color: 'var(--dorado-sutil)' }}>
                  {formatMoney(salesByCategory.Concierto)}
                </span>
              </div>
              <div className="kt-card" style={{ backgroundColor: 'var(--pino-bosque)' }}>
                <strong>Ventas Teatro</strong>
                <span style={{ fontSize: '1.35rem', color: 'var(--dorado-sutil)' }}>
                  {formatMoney(salesByCategory.Teatro)}
                </span>
              </div>
              <div className="kt-card" style={{ backgroundColor: 'var(--pino-bosque)' }}>
                <strong>Ventas Deportes</strong>
                <span style={{ fontSize: '1.35rem', color: 'var(--dorado-sutil)' }}>
                  {formatMoney(salesByCategory.Deportes)}
                </span>
              </div>
            </div>

            <div className="kt-tabla-wrap">
              <table className="kt-tabla">
                <thead>
                  <tr>
                    <th>Evento</th>
                    <th>Categoría</th>
                    <th>Zonas y disponibilidad</th>
                    {canManageAdmin && <th>Ajuste rápido</th>}
                  </tr>
                </thead>
                <tbody>
                  {events.map((ev) => (
                    <tr key={ev.id}>
                      <td>{ev.title}</td>
                      <td>{ev.category}</td>
                      <td>{ev.zones.map((z) => `${z.name}: ${z.available}`).join(' · ')}</td>
                      {canManageAdmin && (
                        <td>
                          <button
                            type="button"
                            className="kt-btn kt-btn-secundario"
                            onClick={() => handleAdjustZoneStock(ev.id, ev.zones[0].id, 5)}
                          >
                            +5 {ev.zones[0].name}
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}