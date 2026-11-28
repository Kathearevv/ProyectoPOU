import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function ProfilePage() {
  const { user, isGuest, dispatch, notify } = useApp();
  const navigate = useNavigate();

  function handleLogout() {
    dispatch({ type: 'LOGOUT' });
    notify('Sesión cerrada.', 'info');
    navigate('/');
  }

  if (!user) {
    return (
      <div className="page-container">
        <div className="state-box">
          <h2>{isGuest ? 'Estás navegando como invitado' : 'No has iniciado sesión'}</h2>
          <p>
            Inicia sesión con tu cuenta de Cliente, Organizador o Administrador
            para ver tu perfil completo y gestionar tus funciones.
          </p>
          <Link to="/login" className="btn btn-gold btn-sm">
            Ir a iniciar sesión
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header-card">
        <span className="section-kicker">PERFIL DE CUENTA</span>
        <h1>{user.name}</h1>
        <p>Información de tu sesión activa en Kethickets.</p>
      </div>

      <div className="profile-grid">
        <section className="profile-card">
          <h2>Datos personales</h2>
          <div className="profile-rows">
            <div>
              <small>Nombre completo</small>
              <strong>{user.name}</strong>
            </div>
            <div>
              <small>Correo electrónico</small>
              <strong>{user.email}</strong>
            </div>
            <div>
              <small>Rol asignado</small>
              <strong className="role-pill">{user.role}</strong>
            </div>
            <div>
              <small>Teléfono</small>
              <strong>{user.phone || '+503 7000-0000'}</strong>
            </div>
          </div>
        </section>

        <section className="profile-card">
          <h2>Accesos según tu rol</h2>
          <p className="muted-copy">
            Navega directamente a las herramientas habilitadas para tu perfil.
          </p>
          <div className="profile-actions">
            {user.role === 'cliente' && (
              <Link to="/mis-boletos" className="btn btn-gold btn-full">
                Ver mis boletos QR
              </Link>
            )}
            {user.role === 'organizador' && (
              <Link to="/organizador" className="btn btn-gold btn-full">
                Abrir Panel de Organizador
              </Link>
            )}
            {user.role === 'administrador' && (
              <Link to="/admin" className="btn btn-gold btn-full">
                Abrir Panel de Administrador
              </Link>
            )}
            <Link to="/eventos" className="btn btn-outline btn-full">
              Explorar cartelera
            </Link>
            <button
              type="button"
              className="btn btn-outline btn-full"
              onClick={handleLogout}
            >
              Cerrar sesión
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}