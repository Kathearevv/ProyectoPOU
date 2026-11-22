function buildPattern(codeText) {
  const cells = [];
  for (let i = 0; i < 64; i += 1) {
    const charCode = codeText.charCodeAt(i % codeText.length) || 65;
    const isFilled = (charCode + i * 7) % 2 === 0;
    cells.push(isFilled);
  }
  return cells;
}

export default function TicketQrCard({ ticket }) {
  if (!ticket) {
    return null;
  }

  const cells = buildPattern(ticket.ticketCode || ticket.id);

  return (
    <article className="kt-card kt-qr-box" aria-label={`Boleto ${ticket.ticketCode}`}>
      <span className="kt-badge">Pase Oficial · Kethickets</span>
      <h3 style={{ margin: '0.25rem 0' }}>{ticket.eventTitle}</h3>
      <p style={{ margin: 0 }}>
        <strong>Código:</strong> {ticket.ticketCode}
      </p>
      <p style={{ margin: 0 }}>
        <strong>Zona:</strong> {ticket.zoneName} · <strong>Cantidad:</strong> {ticket.quantity}
      </p>
      <p style={{ margin: 0 }}>
        <strong>Total:</strong> ${ticket.total}
      </p>

      <div
        role="img"
        aria-label={`Código QR visual para ${ticket.ticketCode}`}
        style={{
          width: '132px',
          height: '132px',
          margin: '0.75rem auto 0',
          padding: '8px',
          backgroundColor: '#f3f7f4',
          border: '2px solid #d6b86a',
          borderRadius: '8px',
          display: 'grid',
          gridTemplateColumns: 'repeat(8, 1fr)',
          gap: '2px'
        }}
      >
        {cells.map((filled, idx) => (
          <span
            key={idx}
            style={{
              backgroundColor: filled ? '#182c25' : '#e6efe9',
              borderRadius: '1px'
            }}
          />
        ))}
      </div>
    </article>
  );
}