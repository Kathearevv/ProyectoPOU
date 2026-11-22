export default function EventCard({ event, onSelectEvent, onQuickBuy }) {
  const prices = (event.zones || []).map((z) => z.price);
  const minPrice = prices.length ? Math.min(...prices) : 0;
  const totalAvailable = (event.zones || []).reduce(
    (sum, z) => sum + (z.available || 0),
    0
  );

  return (
    <article className="kt-card">
      <img src={event.image} alt={event.title} className="kt-card-img" />

      <div className="kt-card-body">
        <span className="kt-badge">{event.category}</span>
        <h3 style={{ marginTop: '0.55rem' }}>{event.title}</h3>
        <p className="kt-meta">
          <strong>Fecha:</strong> {event.date}
        </p>
        <p className="kt-meta">
          <strong>Sede:</strong> {event.venue}
        </p>
        <p style={{ margin: '0.65rem 0 0', fontSize: '0.92rem', lineHeight: 1.45 }}>
          {event.description}
        </p>
      </div>

      <div className="kt-card-footer">
        <div>
          <div className="kt-price">Desde ${minPrice.toFixed(2)}</div>
          <div className="kt-meta">
            {totalAvailable > 0 ? `${totalAvailable} cupos disponibles` : 'Agotado'}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.45rem' }}>
          <button
            type="button"
            className="kt-btn kt-btn-secundario"
            onClick={() => onSelectEvent(event.id)}
          >
            Detalle
          </button>
          <button
            type="button"
            className="kt-btn"
            onClick={() => onQuickBuy(event.id)}
          >
            Elegir zona
          </button>
        </div>
      </div>
    </article>
  );
}