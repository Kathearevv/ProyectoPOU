import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { kethicketsApi } from '../api/kethicketsApi';
import { useApp } from '../context/AppContext';

export default function EventDetailPage({ refreshSignal }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { dispatch, notify } = useApp();

  const [event, setEvent] = useState(null);
  const [selectedZoneId, setSelectedZoneId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    setImgError(false);

    kethicketsApi
      .getEventById(id, { signal: controller.signal })
      .then((data) => {
        setEvent(data);
        const firstAvailable =
          data.zones.find((z) => z.available > 0) || data.zones[0];
        setSelectedZoneId(firstAvailable?.id || '');
        setQuantity(1);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'No se pudo cargar el evento.');
        setLoading(false);
      });

    return () => controller.abort();
  }, [id, refreshSignal]);

  if (loading) {
    return (
      <div className="page-container">
        <div className="state-box">
          <div className="spinner" />
          <p>Cargando detalles del evento...</p>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="page-container">
        <div className="state-box is-error">
          <h3>Evento no disponible</h3>
          <p>{error || 'No encontramos este evento en la cartelera.'}</p>
          <Link to="/eventos" className="btn btn-gold btn-sm">
            Volver a cartelera
          </Link>
        </div>
      </div>
    );
  }

  const activeZone =
    event.zones.find((z) => z.id === selectedZoneId) || event.zones[0];
  const maxSelectable = Math.min(8, Math.max(0, activeZone?.available || 0));
  const unitPrice = Number(activeZone?.price || 0);
  const estimatedSubtotal = Number((unitPrice * quantity).toFixed(2));
  const estimatedFee = Number((estimatedSubtotal * 0.08).toFixed(2));

  function handleZoneChange(zoneId) {
    setSelectedZoneId(zoneId);
    setQuantity(1);
  }

  function handleAddToCart(goToCart = false) {
    if (!activeZone || activeZone.available <= 0) {
      notify('Esta zona no tiene boletos disponibles.', 'error');
      return;
    }

    dispatch({
      type: 'ADD_TO_CART',
      payload: {
        eventId: event.id,
        eventTitle: event.title,
        category: event.category,
        venue: event.venue,
        date: event.date,
        time: event.time,
        zoneId: activeZone.id,
        zoneName: activeZone.name,
        unitPrice,
        quantity,
        maxAvailable: activeZone.available,
      },
    });

    notify(
      `Agregaste ${quantity} boleto(s) en ${activeZone.name} para ${event.title}.`,
      'success'
    );

    if (goToCart) {
      navigate('/carrito');
    }
  }

  return (
    <div className="page-container">
      <div className="breadcrumb-row">
        <Link to="/eventos" className="back-link">
          ← Volver a cartelera
        </Link>
        <span>{event.category}</span>
      </div>

      <div className="detail-layout">
        <div className="detail-media-card">
          {!imgError && event.image ? (
            <img
              src={event.image}
              alt={event.title}
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="detail-fallback">
              <span>{event.category}</span>
              <h2>{event.venue}</h2>
            </div>
          )}

          <div className="detail-info-box">
            <span className="event-badge-cat">{event.category}</span>
            <h1>{event.title}</h1>
            <div className="detail-meta-grid">
              <div>
                <small>Fecha y hora</small>
                <strong>
                  {event.date} · {event.time || '20:00'}
                </strong>
              </div>
              <div>
                <small>Recinto y ciudad</small>
                <strong>
                  {event.venue} · {event.city || 'San Salvador'}
                </strong>
              </div>
              <div>
                <small>Estado</small>
                <strong>{event.status}</strong>
              </div>
            </div>
            <p className="detail-desc">{event.description}</p>
          </div>
        </div>

        <aside className="detail-booking-card">
          <h2>Selecciona localidad y boletos</h2>
          <p className="muted-copy">
            Elige tu zona y cantidad. Se aplica un 8 % de cargo por servicio al
            procesar la orden.
          </p>

          <div className="zones-selector-list">
            {event.zones.map((zone) => {
              const isSelected = zone.id === activeZone?.id;
              const isEmpty = zone.available <= 0;
              return (
                <button
                  key={zone.id}
                  type="button"
                  disabled={isEmpty}
                  onClick={() => handleZoneChange(zone.id)}
                  className={`zone-option-card ${isSelected ? 'is-selected' : ''} ${
                    isEmpty ? 'is-disabled' : ''
                  }`}
                >
                  <div>
                    <strong>{zone.name}</strong>
                    <small>
                      {isEmpty
                        ? 'Agotado'
                        : `${zone.available} de ${zone.capacity} disponibles`}
                    </small>
                  </div>
                  <span className="zone-price">${Number(zone.price).toFixed(2)}</span>
                </button>
              );
            })}
          </div>

          {maxSelectable > 0 ? (
            <>
              <div className="qty-row">
                <label htmlFor="qty-select">Cantidad de boletos:</label>
                <div className="qty-controls">
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Restar boleto"
                  >
                    −
                  </button>
                  <span id="qty-select" className="qty-value">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() =>
                      setQuantity((q) => Math.min(maxSelectable, q + 1))
                    }
                    aria-label="Sumar boleto"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="booking-summary">
                <div>
                  <span>Subtotal ({quantity} × ${unitPrice.toFixed(2)})</span>
                  <strong>${estimatedSubtotal.toFixed(2)}</strong>
                </div>
                <div>
                  <span>Cargo por servicio (8 %)</span>
                  <span>${estimatedFee.toFixed(2)}</span>
                </div>
                <div className="total-line">
                  <span>Total estimado</span>
                  <strong>${(estimatedSubtotal + estimatedFee).toFixed(2)}</strong>
                </div>
              </div>

              <div className="booking-actions">
                <button
                  type="button"
                  className="btn btn-gold btn-full"
                  onClick={() => handleAddToCart(true)}
                >
                  Agregar y comprar ahora
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-full"
                  onClick={() => handleAddToCart(false)}
                >
                  Solo agregar al carrito
                </button>
              </div>
            </>
          ) : (
            <div className="state-box">
              <p>No quedan boletos disponibles para este evento.</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}