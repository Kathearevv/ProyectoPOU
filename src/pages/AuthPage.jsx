import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { kethicketsApi } from '../api/kethicketsApi';
import { useApp } from '../context/AppContext';

const DEMO_ACCOUNTS = [
  {
    label: 'Cliente',
    email: 'cliente@gmail.com',
    password: '123',
    targetRoute: '/mis-boletos',
  },
  {
    label: 'Organizador',
    email: 'organizador@gmail.com',
    password: '123',
    targetRoute: '/organizador',
  },
  {
    label: 'Administrador',
    email: 'administrador@gmail.com',
    password: '123',
    targetRoute: '/admin',
  },
];

function getRouteByRole(role) {
  if (role === 'administrador') return '/admin';
  if (role === 'organizador') return '/organizador';
  return '/mis-boletos';
}

export default function AuthPage() {
  const { dispatch, notify } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('cliente@gmail.com');
  const [password, setPassword] = useState('123');
  const [role, setRole] = useState('cliente');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      let loggedUser;
      if (mode === 'login') {
        loggedUser = await kethicketsApi.login({ email, password });
      } else {
        loggedUser = await kethicketsApi.register({
          name,
          email,
          password,
          role,
          phone,
        });
      }

      dispatch({ type: 'SET_USER', payload: loggedUser });
      notify(
        `Bienvenida/o, ${loggedUser.name} (${loggedUser.role}).`,
        'success'
      );
      navigate(getRouteByRole(loggedUser.role));
    } catch (err) {
      setErrorMsg(err.message || 'No se pudo completar la autenticación.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleQuickDemo(account) {
    setMode('login');
    setEmail(account.email);
    setPassword(account.password);
    setErrorMsg('');
  }

  function handleGuestAccess() {
    dispatch({ type: 'CONTINUE_AS_GUEST' });
    notify('Sesión iniciada como invitado.', 'info');
    navigate('/eventos');
  }

  return (
    <div className="page-container">
      <div className="auth-layout">
        <div className="auth-card">
          <span className="section-kicker">CONTROL DE ACCESO POR ROLES</span>
          <h1>{mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}</h1>
          <p className="muted-copy">
            Accede a Kethickets según tu rol en la plataforma o continúa como
            invitado para explorar la cartelera.
          </p>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              className={`pill-btn ${mode === 'login' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              className={`pill-btn ${mode === 'register' ? 'is-active' : ''}`}
              onClick={() => {
                setMode('register');
                setErrorMsg('');
              }}
            >
              Registrarse
            </button>
          </div>

          <form onSubmit={handleSubmit} className="form-stack">
            {mode === 'register' && (
              <div className="form-field">
                <label htmlFor="auth-name">Nombre completo</label>
                <input
                  id="auth-name"
                  type="text"
                  className="input-field"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tu nombre completo"
                  required
                />
              </div>
            )}

            <div className="form-field">
              <label htmlFor="auth-email">Correo electrónico</label>
              <input
                id="auth-email"
                type="email"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="usuario@correo.com"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="auth-password">Contraseña</label>
              <input
                id="auth-password"
                type="password"
                className="input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tu contraseña"
                required
              />
            </div>

            {mode === 'register' && (
              <>
                <div className="form-field">
                  <label htmlFor="auth-role">Rol de cuenta</label>
                  <select
                    id="auth-role"
                    className="input-field"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="cliente">Cliente</option>
                    <option value="organizador">Organizador</option>
                    <option value="administrador">Administrador</option>
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="auth-phone">Teléfono (opcional)</label>
                  <input
                    id="auth-phone"
                    type="tel"
                    className="input-field"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+503 7000-0000"
                  />
                </div>
              </>
            )}

            {errorMsg && <p className="form-error">{errorMsg}</p>}

            <button
              type="submit"
              className="btn btn-gold btn-full"
              disabled={submitting}
            >
              {submitting
                ? 'Validando credencial...'
                : mode === 'login'
                ? 'Entrar a Kethickets'
                : 'Registrar y continuar'}
            </button>
          </form>

          <div className="guest-box">
            <span>¿Solo quieres ver eventos y precios?</span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleGuestAccess}
            >
              Continuar como invitado
            </button>
          </div>
        </div>

        <aside className="demo-accounts-card">
          <h2>Cuentas de demostración</h2>
          <p className="muted-copy">
            Haz clic en cualquier rol para rellenar los datos y probar cada panel
            rápidamente (contraseña: <strong>123</strong>).
          </p>

          <div className="demo-list">
            {DEMO_ACCOUNTS.map((acc) => (
              <div key={acc.email} className="demo-account-item">
                <div>
                  <strong>{acc.label}</strong>
                  <small>{acc.email}</small>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-xs"
                  onClick={() => handleQuickDemo(acc)}
                >
                  Usar {acc.label}
                </button>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}