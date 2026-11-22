import { useEffect, useRef, useState } from 'react';
import StateNotice from '../components/StateNotice.jsx';

export default function CheckoutView({
  cartItems,
  currentUser,
  onBackToCart,
  onConfirmPayment
}) {
  const [buyerName, setBuyerName] = useState(currentUser?.name || '');
  const [buyerEmail, setBuyerEmail] = useState(currentUser?.email || '');
  const [paymentMethod, setPaymentMethod] = useState('Tarjeta');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const timerRef = useRef(null);

  useEffect(() => {
    if (currentUser) {
      setBuyerName(currentUser.name);
      setBuyerEmail(currentUser.email);
    }
  }, [currentUser]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (!cartItems.length) {
    return (
      <StateNotice
        type="empty"
        title="No hay boletos pendientes de pago"
        message="Agrega boletos al carrito antes de continuar al pago."
        actionLabel="Volver al carrito"
        onAction={onBackToCart}
      />
    );
  }

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const serviceFee = Number((subtotal * 0.08).toFixed(2));
  const total = Number((subtotal + serviceFee).toFixed(2));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isProcessing) return;
    setErrorMsg('');

    if (!buyerName.trim() || !buyerEmail.includes('@')) {
      setErrorMsg('Ingresa un nombre válido y un correo electrónico con @.');
      return;
    }

    setIsProcessing(true);
    timerRef.current = setTimeout(() => {
      setIsProcessing(false);
      if (simulateFailure) {
        setErrorMsg(
          'Tu pago no pudo ser procesado. Revisa tus datos o desmarca "Simular fallo de pago" e inténtalo de nuevo.'
        );
        return;
      }

      onConfirmPayment({
        buyerName: buyerName.trim(),
        buyerEmail: buyerEmail.trim(),
        paymentMethod
      });
    }, 1100);
  };

  return (
    <section aria-label="Pago">
      <div className="kt-page-head">
        <h2>Pago</h2>
        <p>Confirma los datos del comprador para emitir tus boletos.</p>
      </div>

      {isProcessing && (
        <div
          className="kt-panel"
          role="status"
          aria-live="polite"
          style={{ marginBottom: '1.1rem' }}
        >
          <strong>Procesando tu pago...</strong>
          <p className="kt-meta" style={{ marginTop: '0.25rem' }}>
            Espera un momento mientras verificamos la transacción.
          </p>
        </div>
      )}

      <div className="kt-detail-grid">
        <form className="kt-panel" onSubmit={handleSubmit}>
          <h3>Datos del comprador</h3>

          <div className="kt-field" style={{ marginTop: '0.85rem' }}>
            <label htmlFor="buyer-name">Nombre completo</label>
            <input
              id="buyer-name"
              type="text"
              className="kt-input"
              disabled={isProcessing}
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
            />
          </div>

          <div className="kt-field" style={{ marginTop: '0.85rem' }}>
            <label htmlFor="buyer-email">Correo electrónico</label>
            <input
              id="buyer-email"
              type="email"
              className="kt-input"
              disabled={isProcessing}
              value={buyerEmail}
              onChange={(e) => setBuyerEmail(e.target.value)}
            />
          </div>

          <div className="kt-field" style={{ marginTop: '0.85rem' }}>
            <label htmlFor="payment-method">Método de pago</label>
            <select
              id="payment-method"
              className="kt-select"
              disabled={isProcessing}
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="Tarjeta">Tarjeta</option>
              <option value="Transferencia">Transferencia</option>
              <option value="Billetera">Billetera</option>
            </select>
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginTop: '1rem',
              fontSize: '0.9rem'
            }}
          >
            <input
              type="checkbox"
              disabled={isProcessing}
              checked={simulateFailure}
              onChange={(e) => {
                setSimulateFailure(e.target.checked);
                setErrorMsg('');
              }}
            />
            Simular fallo de pago
          </label>

          {errorMsg && (
            <div
              role="alert"
              className="kt-panel"
              style={{
                marginTop: '0.9rem',
                border: '1px solid rgba(255, 180, 162, 0.55)',
                background: 'rgba(120, 25, 25, 0.25)'
              }}
            >
              <strong style={{ color: '#ffb4a2' }}>Tu pago no pudo ser procesado</strong>
              <p style={{ marginTop: '0.3rem', fontSize: '0.9rem' }}>{errorMsg}</p>
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.6rem', marginTop: '1.15rem', flexWrap: 'wrap' }}>
            <button type="submit" className="kt-btn" disabled={isProcessing}>
              {isProcessing ? 'Procesando...' : 'Confirmar pago'}
            </button>
            <button
              type="button"
              className="kt-btn kt-btn-secundario"
              disabled={isProcessing}
              onClick={onBackToCart}
            >
              ← Volver al carrito
            </button>
          </div>
        </form>

        <div className="kt-panel">
          <h3>Detalle de compra</h3>
          {cartItems.map((item) => (
            <div
              key={`${item.eventId}-${item.zoneId}`}
              style={{
                borderBottom: '1px solid rgba(255,255,255,0.1)',
                padding: '0.6rem 0'
              }}
            >
              <strong>{item.eventTitle}</strong>
              <div className="kt-meta">
                {item.zoneName} · {item.quantity} × ${item.unitPrice.toFixed(2)}
              </div>
            </div>
          ))}

          <p className="kt-meta" style={{ marginTop: '0.9rem' }}>
            Subtotal: ${subtotal.toFixed(2)} USD
          </p>
          <p className="kt-meta">Cargo por servicio (8%): ${serviceFee.toFixed(2)} USD</p>
          <p style={{ fontSize: '1.15rem', fontWeight: 700, marginTop: '0.4rem' }}>
            Total a pagar: ${total.toFixed(2)} USD
          </p>
        </div>
      </div>
    </section>
  );
}