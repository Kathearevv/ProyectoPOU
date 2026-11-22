import StateNotice from '../components/StateNotice.jsx';

export default function MyTicketsView({ orders, latestOrderIds, onGoToEvents }) {
  if (!orders.length) {
    return (
      <StateNotice
        type="empty"
        title="Aún no tienes boletos"
        message="Completa una compra para ver tus boletos y detalles aquí."
        actionLabel="Ver eventos"
        onAction={onGoToEvents}
      />
    );
  }

  const totalTicketsCount = orders.reduce(
    (acc, order) => acc + (Number(order.quantity) || 1),
    0
  );

  return (
    <section aria-label="Mis boletos">
      <div className="kt-page-head">
        <h2>Mis Boletos</h2>
        <p>
          Tienes {totalTicketsCount} boleto(s) en {orders.length} orden(es) emitida(s).
        </p>
      </div>

      {latestOrderIds.length > 0 && (
        <div className="kt-panel" style={{ marginBottom: '1.15rem' }}>
          <strong>¡Compra completada!</strong> Se emitieron {latestOrderIds.length}{' '}
          orden(es) nuevas.
        </div>
      )}

      <div className="kt-grid">
        {orders.map((order) => {
          const isNew = latestOrderIds.includes(order.id);
          return (
            <article
              key={order.id}
              className="kt-panel"
              style={
                isNew
                  ? { border: '1px solid rgba(130, 220, 160, 0.7)' }
                  : undefined
              }
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '0.5rem'
                }}
              >
                <div>
                  <span className="kt-meta">Código: {order.id}</span>
                  <h3 style={{ marginTop: '0.2rem' }}>{order.eventTitle}</h3>
                </div>
                <span className="kt-badge">{order.status || 'Emitido'}</span>
              </div>

              <p className="kt-meta" style={{ marginTop: '0.55rem' }}>
                Fecha: {order.date} · Lugar: {order.venue}
              </p>
              <p style={{ marginTop: '0.55rem', fontSize: '0.95rem' }}>
                <strong>Zona:</strong> {order.zoneName} · <strong>Cantidad:</strong>{' '}
                {order.quantity}
              </p>
              <p className="kt-meta" style={{ marginTop: '0.4rem' }}>
                Titular: {order.buyerName} · Pago: {order.paymentMethod}
              </p>
              <p style={{ marginTop: '0.65rem', fontWeight: 700 }}>
                Total pagado: ${Number(order.total || 0).toFixed(2)} USD
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}