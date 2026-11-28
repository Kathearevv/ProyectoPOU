import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const ROLE_LABELS = {
  administrador: 'Administrador',
  organizador: 'Organizador',
  cliente: 'Cliente',
};

export default function Navbar({ onApplyUpdate }) {
  const { user, isGuest, cartCount, isOnline, updateReady, dispatch, notify } =
    useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  function handleLogout() {
    dispatch({ type: 'LOGOUT' });
    setMenuOpen(false);
    notify('Sesión cerrada correctamente.', 'info');
    navigate('/');
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="navbar-wrap">
      {!isOnline && (
        <div className="status-banner is-offline" role="status">
          Modo sin conexión activo — Puedes consultar la cartelera y tus boletos QR guardados.
        </div>
      )}

      {updateReady && (
        <div className="status-banner is-update" role="status">
          <span>Nueva versión de Kethickets disponible.</span>
          <button
            type="button"
            className="banner-action-btn"
            onClick={onApplyUpdate}
          >
            Actualizar ahora
          </button>
        </div>
      )}

      <nav className="navbar-inner" aria-label="Navegación principal">
        <Link to="/" className="brand-logo" onClick={closeMenu}>
          <span className="brand-crest" aria-hidden="true">
            KT
          </span>
          <span className="brand-text">
            <strong>Kethickets</strong>
            <small>Smart Ticket SV</small>
          </span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={menuOpen}
          aria-label="Abrir o cerrar menú"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <div className={`nav-links ${menuOpen ? 'is-open' : ''}`}>
          <NavLink to="/" end onClick={closeMenu}>
            Inicio
          </NavLink>
          <NavLink to="/eventos" onClick={closeMenu}>
            Cartelera
          </NavLink>
          <NavLink to="/calendario" onClick={closeMenu}>
            Calendario
          </NavLink>

          {user?.role === 'cliente' && (
            <NavLink to="/mis-boletos" onClick={closeMenu}>
              Mis Boletos
            </NavLink>
          )}

          {user?.role === 'organizador' && (
            <NavLink to="/organizador" onClick={closeMenu}>
              Panel Organizador
            </NavLink>
          )}

          {user?.role === 'administrador' && (
            <NavLink to="/admin" onClick={closeMenu}>
              Panel Admin
            </NavLink>
          )}

          <NavLink to="/carrito" className="cart-link" onClick={closeMenu}>
            <span>Carrito</span>
            {cartCount > 0 && <span className="cart-pill">{cartCount}</span>}
          </NavLink>

          <span
            className={`conn-pill ${isOnline ? 'is-online' : 'is-offline'}`}
            title={isOnline ? 'Conexión estable' : 'Trabajando sin conexión'}
          >
            <span className="conn-dot" />
            {isOnline ? 'Online' : 'Offline'}
          </span>

          {user ? (
            <div className="user-chip-group">
              <NavLink
                to="/perfil"
                className="user-badge"
                onClick={closeMenu}
              >
                <span>{user.name.split(' ')[0]}</span>
                <small>{ROLE_LABELS[user.role] || user.role}</small>
              </NavLink>
              <button
                type="button"
                className="btn btn-outline btn-xs"
                onClick={handleLogout}
              >
                Salir
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="btn btn-gold btn-sm"
              onClick={closeMenu}
            >
              {isGuest ? 'Iniciar sesión (Invitado)' : 'Ingresar'}
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}