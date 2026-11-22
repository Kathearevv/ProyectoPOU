import { useEffect, useState } from 'react';
import StateNotice from '../components/StateNotice.jsx';

export default function EventDetailView({ event, onBack, onAddToCart }) {
  const firstAvailableZone =
    event?.zones?.find((z) => z.available > 0) || event?.zones?.[0] || null;

  const [selectedZoneId, setSelectedZoneId] = useState(
    firstAvailableZone ? firstAvailableZone.id : ''
  );
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const nextZone =
      event?.zones?.find((z) => z.available > 0) || event?.zones?.[0] || null;
    setSelectedZoneId(nextZone ? nextZone.id : '');
    setQuantity(1);
  }, [event]);

  if (!event) {
    return (
      <StateNotice
        type="empty"
        title="Evento no encontrado"
        message="Selecciona un evento válido desde la cartelera."
        actionLabel="Volver a eventos"
        onAction={onBack}
      />
    );
  }

  const zones = event.zones || [];
  const currentZone = zones.find((z) => z.id === selectedZoneId) || null;
  const maxQty = currentZone ? Math.max(0, currentZone.available) : 0;
  const isSoldOut = !currentZone || maxQty <= 0;

  const handleAdd = () => {
    if (!currentZone || isSoldOut) return;
    const safeQty = Math.min(Math.max(1, quantity), maxQty);

    onAddToCart({
      eventId: event.id,
      eventTitle: event.title,
      zoneId: currentZone.id,
      zoneName: currentZone.name,
      unitPrice: currentZone.price,
      quantity: safeQty,
      date: event.date,
      venue: event.venue
    });
  };

  return (
    <section aria-label="Detalle del evento">
      <div style={{ marginBottom: '1rem' }}>
        <button
          type="button"
          className="kt-btn kt-btn-secundario"
          onClick={onBack}
        >
          ← Volver a eventos
        </button>
      </div>

      <div className="kt-detail-grid">
        <div className="kt-card">
          <img src={event.image} alt={event.title} className="kt-detail-img" />
          <div className="kt-card-body">
            <span className="kt-badge">{event.category}</span>
            <h2 style={{ marginTop: '0.6rem', marginBottom: '0.4rem' }}>
              {event.title}
            </h2>
            <p className="kt-meta">
              <strong>Fecha:</strong> {event.date} · <strong>Sede:</strong> {event.venue}
            </p>
            <p style={{ marginTop: '0.75rem', lineHeight: 1.5 }}>
              {event.description}
            </p>
          </div>
        </div>

        <div className="kt-panel">
          <h3>Selecciona tu zona y cantidad</h3>
          <p className="kt-meta">
            Las zonas agotadas aparecen deshabilitadas; elige una zona disponible.
          </p>

          <div className="kt-zone-list" style={{ marginTop: '1rem' }}>
            {zones.map((zone) => {
              const zoneSoldOut = zone.available <= 0;
              const active = zone.id === selectedZoneId;
              return (
                <button
                  key={zone.id}
                  type="button"
                  disabled={zoneSoldOut}
                  className={`kt-zone-item ${active && !zoneSoldOut ? 'active' : ''}`}
                  style={{
                    opacity: zoneSoldOut ? 0.55 : 1,
                    cursor: zoneSoldOut ? 'not-allowed' : 'pointer'
                  }}
                  onClick={() => {
                    setSelectedZoneId(zone.id);
                    setQuantity(1);
                  }}
                >
                  <div>
                    <strong>{zone.name}</strong>
                    <div className="kt-meta">
                      {zoneSoldOut
                        ? 'Agotada'
                        : `${zone.available} boletos disponibles`}
                    </div>
                  </div>
                  <strong>${zone.price.toFixed(2)}</strong>
                </button>
              );
            })}
          </div>

          <div className="kt-field" style={{ marginTop: '1rem' }}>
            <label htmlFor="cantidad-boletos">Cantidad de boletos</label>
            <input
              id="cantidad-boletos"
              type="number"
              min={1}
              max={Math.max(1, maxQty)}
              disabled={isSoldOut}
              className="kt-input"
              value={quantity}
              onChange={(e) => {
                const val = Number(e.target.value) || 1;
                setQuantity(Math.min(Math.max(1, val), Math.max(1, maxQty)));
              }}
            />
          </div>

          {currentZone && !isSoldOut && (
            <p style={{ marginTop: '0.85rem', fontWeight: 600 }}>
              Subtotal estimado: ${(currentZone.price * quantity).toFixed(2)} USD
            </p>
          )}

          <div style={{ marginTop: '1rem', display: 'flex', gap: '0.6rem' }}>
            <button
              type="button"
              className="kt-btn"
              disabled={isSoldOut}
              onClick={handleAdd}
            >
              {isSoldOut ? 'Zona agotada' : 'Agregar al carrito →'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}