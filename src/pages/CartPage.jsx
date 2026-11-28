import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { kethicketsApi } from '../api/kethicketsApi';
import { useApp } from '../context/AppContext';

export default function CartPage({ onDataChanged }) {
  const {
    user,
    cart,
    subtotal,
    serviceFee,
    total,
    dispatch,
    notify,
  } = useApp();
  const navigate = useNavigate();

  const [buyerName, setBuyerName] = useState(user?.name || '');
  const [buyerEmail, setBuyerEmail] = useState(user?.email || '');
  const [paymentMethod, setPaymentMethod] = useState('Tarjeta Visa •••• 4821');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (user) {
      setBuyerName((prev) => prev || user.name || '');
      setBuyerEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  async function handleCheckout(e) {
    e.preventDefault();
    setFormError('');

    if (cart.length === 0) {
      setFormError('Tu carrito está vacío.');
      return;
    }

    if (!buyerName.trim() || !buyerEmail.trim()) {
      setFormError('Ingresa el nombre completo y correo del titular de los boletos.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await kethicketsApi.createOrder({
        user,
        buyerName,
        buyerEmail,
        paymentMethod,
        items: cart,
      });

      dispatch({ type: 'CLEAR_CART' });
      if (typeof onDataChanged === 'function') {
        onDataChanged();
      }
      notify(
        `¡Compra confirmada! Orden ${order.id} con ${order.tickets.length} boleto(s) QR.`,
        'success'
      );
      navigate('/mis-boletos', { state: { highlightOrderId: order.id } });
    } catch (err) {
      setFormError(err.message || 'No se pudo completar la compra.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-container">
      <div className="page-header-card">
        <span className="section-kicker">RESUMEN DE RESERVA</span>
        <h1>Carrito y Pago de Boletos</h1>
        <p>
          Revisa tus localidades seleccionadas y completa tu orden para emitir tus
          boletos digitales con código QR.
        </p>
      </div>

      {cart.length === 0 ? (
        <div className="state-box">
          <h3>Tu carrito está vacío</h3>
          <p>
            Explora nuestros conciertos, obras de teatro y partidos en El Salvador
            para agregar tus boletos.
          </p>
          <Link to="/eventos" className="btn btn-gold btn-sm">
            Ir a la cartelera
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items-col">
            {cart.map((item) => {
              const lineTotal = (item.unitPrice * item.quantity).toFixed(2);
              return (
                <article
                  key={`${item.eventId}-${item.zoneId}`}
                  className="cart-item-card"
                >
                  <div className="cart-item-info">
                    <span className="event-badge-cat">{item.category}</span>
                    <h3>{item.eventTitle}</h3>
                    <p>
                      📍 {item.venue} · {item.date} ({item.time})
                    </p>
                    <p className="cart-zone-line">
                      Zona: <strong>{item.zoneName}</strong> · Precio unitario:{' '}
                      <strong>${Number(item.unitPrice).toFixed(2)}</strong>
                    </p>
                  </div>

                  <div className="cart-item-controls">
                    <div className="qty-controls">
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Disminuir cantidad"
                        onClick={() =>
                          dispatch({
                            type: 'UPDATE_CART_QTY',
                            payload: {
                              eventId: item.eventId,
                              zoneId: item.zoneId,
                              quantity: item.quantity - 1,
                            },
                          })
                        }
                      >
                        −
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Aumentar cantidad"
                        onClick={() =>
                          dispatch({
                            type: 'UPDATE_CART_QTY',
                            payload: {
                              eventId: item.eventId,
                              zoneId: item.zoneId,
                              quantity: item.quantity + 1,
                            },
                          })
                        }
                      >
                        +
                      </button>
                    </div>

                    <strong className="cart-line-total">${lineTotal}</strong>

                    <button
                      type="button"
                      className="btn btn-outline btn-xs"
                      onClick={() =>
                        dispatch({
                          type: 'REMOVE_FROM_CART',
                          payload: {
                            eventId: item.eventId,
                            zoneId: item.zoneId,
                          },
                        })
                      }
                    >
                      Quitar
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="checkout-card">
            <h2>Confirmar compra</h2>
            <form onSubmit={handleCheckout} className="form-stack">
              <div className="form-field">
                <label htmlFor="buyer-name">Nombre completo del titular</label>
                <input
                  id="buyer-name"
                  type="text"
                  className="input-field"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Ej. Katherine Arévalo"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="buyer-email">Correo electrónico</label>
                <input
                  id="buyer-email"
                  type="email"
                  className="input-field"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="payment-method">Método de pago</label>
                <select
                  id="payment-method"
                  className="input-field"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="Tarjeta Visa •••• 4821">Tarjeta Visa •••• 4821</option>
                  <option value="Tarjeta Mastercard •••• 9104">
                    Tarjeta Mastercard •••• 9104
                  </option>
                  <option value="Billetera Digital Kethickets SV">
                    Billetera Digital Kethickets SV
                  </option>
                </select>
              </div>

              <div className="booking-summary">
                <div>
                  <span>Subtotal</span>
                  <strong>${subtotal.toFixed(2)}</strong>
                </div>
                <div>
                  <span>Cargo por servicio (8 %)</span>
                  <span>${serviceFee.toFixed(2)}</span>
                </div>
                <div className="total-line">
                  <span>Total a pagar</span>
                  <strong>${total.toFixed(2)}</strong>
                </div>
              </div>

              {formError && <p className="form-error">{formError}</p>}

              <button
                type="submit"
                className="btn btn-gold btn-full"
                disabled={submitting}
              >
                {submitting
                  ? 'Procesando orden...'
                  : `Pagar $${total.toFixed(2)} y generar QR`}
              </button>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}