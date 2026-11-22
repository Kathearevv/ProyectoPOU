import StateNotice from '../components/StateNotice.jsx';

export default function CartView({
  cartItems,
  events,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onGoToEvents,
  onGoToCheckout
}) {
  if (!cartItems.length) {
    return (
      <StateNotice
        type="empty"
        title="Tu carrito está vacío"
        message="Elige un concierto, teatro o evento deportivo y agrega una zona disponible."
        actionLabel="Explorar eventos"
        onAction={onGoToEvents}
      />
    );
  }

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const serviceFee = Number((subtotal * 0.08).toFixed(2));
  const total = Number((subtotal + serviceFee).toFixed(2));

  const getMaxAvailable = (item) => {
    const evt = events.find((e) => e.id === item.eventId);
    const zone = evt?.zones?.find((z) => z.id === item.zoneId);
    return zone ? Math.max(1, zone.available) : item.quantity;
  };

  return (
    <section aria-label="Carrito de compras">
      <div className="kt-page-head">
        <h2>Carrito de Boletos</h2>
        <p>Revisa tus zonas seleccionadas, ajusta cantidades y continúa al pago.</p>
      </div>

      <div className="kt-table-wrap">
        <table className="kt-table">
          <thead>
            <tr>
              <th>Evento / Tour</th>
              <th>Zona</th>
              <th>Precio unit.</th>
              <th>Cantidad</th>
              <th>Subtotal</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {cartItems.map((item) => {
              const maxAvail = getMaxAvailable(item);
              return (
                <tr key={`${item.eventId}-${item.zoneId}`}>
                  <td>
                    <strong>{item.eventTitle}</strong>
                    <div className="kt-meta">
                      {item.date} · {item.venue}
                    </div>
                  </td>
                  <td>{item.zoneName}</td>
                  <td>${item.unitPrice.toFixed(2)}</td>
                  <td>
                    <input
                      type="number"
                      min={1}
                      max={maxAvail}
                      className="kt-input"
                      style={{ width: '82px' }}
                      value={item.quantity}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 1;
                        onUpdateQuantity(
                          item.eventId,
                          item.zoneId,
                          Math.min(Math.max(1, val), maxAvail)
                        );
                      }}
                    />
                  </td>
                  <td>${(item.unitPrice * item.quantity).toFixed(2)}</td>
                  <td>
                    <button
                      type="button"
                      className="kt-btn kt-btn-secundario"
                      onClick={() => onRemoveItem(item.eventId, item.zoneId)}
                    >
                      Quitar
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div
        className="kt-panel"
        style={{ marginTop: '1.25rem', maxWidth: '440px', marginLeft: 'auto' }}
      >
        <h3>Resumen del carrito</h3>
        <p className="kt-meta">Subtotal: ${subtotal.toFixed(2)} USD</p>
        <p className="kt-meta">Cargo por servicio (8%): ${serviceFee.toFixed(2)} USD</p>
        <p style={{ fontSize: '1.15rem', fontWeight: 700, marginTop: '0.5rem' }}>
          Total estimado: ${total.toFixed(2)} USD
        </p>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '1rem' }}>
          <button type="button" className="kt-btn" onClick={onGoToCheckout}>
            Ir a pagar →
          </button>
          <button
            type="button"
            className="kt-btn kt-btn-secundario"
            onClick={onClearCart}
          >
            Vaciar carrito
          </button>
        </div>
      </div>
    </section>
  );
}