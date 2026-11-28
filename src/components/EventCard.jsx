import React, { useState } from 'react';
import { Link } from 'react-router-dom';

function formatEventDate(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const dateObj = new Date(year, (month || 1) - 1, day || 1);
  return dateObj.toLocaleDateString('es-SV', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getPriceRange(zones = []) {
  if (!zones.length) return '$0.00';
  const prices = zones.map((z) => Number(z.price) || 0);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  if (min === max) return `$${min.toFixed(2)}`;
  return `$${min.toFixed(2)} – $${max.toFixed(2)}`;
}

function getTotalAvailable(zones = []) {
  return zones.reduce((sum, z) => sum + (Number(z.available) || 0), 0);
}

export default function EventCard({ event }) {
  const [imgError, setImgError] = useState(false);

  const minPrice = Math.min(...(event.zones || [{ price: 0 }]).map((z) => z.price));
  const totalAvailable = getTotalAvailable(event.zones);
  const isSoldOut = event.status === 'Agotado' || totalAvailable === 0;

  return (
    <article className="event-card">
      <div className="event-card-media">
        {!imgError && event.image ? (
          <img
            src={event.image}
            alt={event.title}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="event-card-fallback">
            <span>{event.category}</span>
            <strong>{event.venue}</strong>
          </div>
        )}
        <span className="event-badge-cat">{event.category}</span>
        <span
          className={`event-badge-status ${
            isSoldOut ? 'is-soldout' : 'is-active'
          }`}
        >
          {isSoldOut ? 'Agotado' : event.status || 'Activo'}
        </span>
      </div>

      <div className="event-card-body">
        <div className="event-meta-top">
          <span>{formatEventDate(event.date)} · {event.time || '20:00'}</span>
          <span className="event-price-tag">
            Desde <strong>${Number(minPrice || 0).toFixed(2)}</strong>
          </span>
        </div>

        <h3 className="event-card-title">{event.title}</h3>
        <p className="event-card-venue">
          📍 {event.venue} — {event.city || 'San Salvador'}
        </p>
        <p className="event-card-desc">{event.description}</p>

        <div className="event-card-zones">
          {(event.zones || []).slice(0, 4).map((zone) => (
            <span key={zone.id || zone.name} className="zone-chip">
              {zone.name} · ${Number(zone.price).toFixed(2)}
            </span>
          ))}
        </div>

        <div className="event-card-footer">
          <div className="event-stock-info">
            <span>Rango: {getPriceRange(event.zones)}</span>
            <small>
              {isSoldOut
                ? 'Sin boletos disponibles'
                : `${totalAvailable} boletos disponibles`}
            </small>
          </div>
          <Link to={`/eventos/${event.id}`} className="btn btn-gold btn-sm">
            {isSoldOut ? 'Ver detalle' : 'Seleccionar'}
          </Link>
        </div>
      </div>
    </article>
  );
}