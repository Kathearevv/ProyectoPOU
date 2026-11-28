import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { kethicketsApi } from '../api/kethicketsApi';
import QrCodeCanvas from '../components/QrCodeCanvas';
import { useApp } from '../context/AppContext';

export default function MyTicketsPage({ refreshSignal }) {
  const { user, isOnline } = useApp();
  const location = useLocation();
  const highlightOrderId = location.state?.highlightOrderId || '';

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    kethicketsApi
      .getOrders({
        signal: controller.signal,
        userId: user?.id,
      })
      .then((data) => {
        setOrders(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'No se pudieron cargar tus boletos.');
        setLoading(false);
      });

    return () => controller.abort();
  }, [user, refreshSignal]);

  const allTickets = orders.flatMap((ord) =>
    (ord.tickets || []).map((t) => ({
      ...t,
      orderStatus: ord.status,
      paymentMethod: ord.paymentMethod,
      isHighlighted: ord.id === highlightOrderId,
    }))
  );

  return (
    <div className="page-container">
      <div className="page-header-card">
        <span className="section-kicker">ACCESO DIGITAL CON QR</span>
        <h1>Mis Boletos</h1>
        <p>
          Presenta tu código QR en la entrada del recinto. Tus boletos quedan
          almacenados localmente para consultarlos incluso{' '}
          <strong>{isOnline ? 'sin conexión' : 'en modo offline'}</strong>.
        </p>
      </div>

      {loading && (
        <div className="state-box">
          <div className="spinner" />
          <p>Cargando tus boletos digitales...</p>
        </div>
      )}

      {!loading && error && (
        <div className="state-box is-error">
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && allTickets.length === 0 && (
        <div className="state-box">
          <h3>Aún no tienes boletos emitidos</h3>
          <p>
            Cuando completes una compra en la cartelera, tus boletos con código QR
            aparecerán aquí automáticamente.
          </p>
          <Link to="/eventos" className="btn btn-gold btn-sm">
            Explorar eventos
          </Link>
        </div>
      )}

      {!loading && !error && allTickets.length > 0 && (
        <div className="tickets-grid">
          {allTickets.map((ticket) => (
            <article
              key={ticket.code}
              className={`ticket-pass-card ${
                ticket.isHighlighted ? 'is-highlighted' : ''
              }`}
            >
              <div className="ticket-pass-top">
                <span className="event-badge-cat">{ticket.category}</span>
                <span className="ticket-order-tag">Orden #{ticket.orderId}</span>
              </div>

              <div className="ticket-pass-main">
                <div className="ticket-details">
                  <h2>{ticket.eventTitle}</h2>
                  <p className="ticket-venue">📍 {ticket.venue}</p>
                  <p className="ticket-datetime">
                    🗓 {ticket.date} · 🕒 {ticket.time || '20:00'}
                  </p>

                  <div className="ticket-seat-box">
                    <div>
                      <small>Localidad</small>
                      <strong>{ticket.zoneName}</strong>
                    </div>
                    <div>
                      <small>Ubicación</small>
                      <strong>{ticket.seatLabel}</strong>
                    </div>
                    <div>
                      <small>Tarifa</small>
                      <strong>${Number(ticket.price || 0).toFixed(2)}</strong>
                    </div>
                  </div>

                  <div className="ticket-holder">
                    <span>Titular: {ticket.holderName}</span>
                    <span>Estado: {ticket.orderStatus || 'Confirmada'}</span>
                  </div>
                </div>

                <div className="ticket-qr-col">
                  <QrCodeCanvas
                    value={ticket.code}
                    size={144}
                    label={`Código QR de entrada ${ticket.code}`}
                  />
                  <small className="qr-hint">Escanea en puerta</small>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}s