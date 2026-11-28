import React from 'react';
import { Link } from 'react-router-dom';
import { kethicketsApi } from '../api/kethicketsApi';
import { useApp } from '../context/AppContext';

export default function Footer({ onDataReset }) {
  const { notify } = useApp();

  async function handleResetDemo() {
    await kethicketsApi.resetDemoData();
    notify('Datos de demostración restaurados (10 eventos y cuentas base).', 'success');
    if (typeof onDataReset === 'function') {
      onDataReset();
    }
  }

  return (
    <footer className="footer-wrap">
      <div className="footer-inner">
        <div className="footer-brand">
          <div className="brand-logo">
            <span className="brand-crest" aria-hidden="true">
              KT
            </span>
            <span className="brand-text">
              <strong>Kethickets</strong>
              <small>Smart Ticket · El Salvador</small>
            </span>
          </div>
          <p>
            Plataforma de boletos digitales con código QR para conciertos,
            teatro y deportes en las sedes más emblemáticas de San Salvador.
          </p>
        </div>

        <div className="footer-col">
          <h4>Explorar</h4>
          <Link to="/eventos">Cartelera completa</Link>
          <Link to="/calendario">Calendario de eventos</Link>
          <Link to="/mis-boletos">Mis boletos QR</Link>
          <Link to="/login">Acceso por roles</Link>
        </div>

        <div className="footer-col">
          <h4>Sedes en El Salvador</h4>
          <span>Estadio Cuscatlán</span>
          <span>Estadio Mágico González</span>
          <span>Teatro Nacional y Teatro Luis Poma</span>
          <span>Palacio Nacional</span>
        </div>

        <div className="footer-col">
          <h4>PWA y Datos</h4>
          <span>Soporte sin conexión (CacheFirst / NetworkFirst)</span>
          <button
            type="button"
            className="btn btn-outline btn-xs footer-reset-btn"
            onClick={handleResetDemo}
          >
            Restaurar datos demo
          </button>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026 Kethickets — Todos los derechos reservados.</span>
        <span>Diseño Smart Ticket · Verde Oliva y Dorado</span>
      </div>
    </footer>
  );
}