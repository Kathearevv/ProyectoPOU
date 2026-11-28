import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { kethicketsApi } from '../api/kethicketsApi';
import EventCard from '../components/EventCard';
import { useApp } from '../context/AppContext';

export default function HomePage({ refreshSignal }) {
  const { user, isGuest, dispatch, notify } = useApp();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    kethicketsApi
      .getEvents({ signal: controller.signal })
      .then((data) => {
        setEvents(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'No se pudieron cargar los eventos.');
        setLoading(false);
      });

    return () => controller.abort();
  }, [refreshSignal]);

  const featuredEvents = events.filter((e) => e.featured).slice(0, 4);
  const displayEvents = featuredEvents.length > 0 ? featuredEvents : events.slice(0, 4);

  function handleExploreGuest() {
    dispatch({ type: 'CONTINUE_AS_GUEST' });
    notify('Explorando la cartelera de Kethickets como invitado.', 'info');
  }

  return (
    <div className="page-container">
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-eyebrow">EL SALVADOR · BOLETERÍA OFICIAL DIGITAL</span>
          <h1>Vive los mejores conciertos, teatro y deportes con entrada QR al instante</h1>
          <p>
            Reserva tus localidades en el Estadio Cuscatlán, Estadio Mágico González,
            Teatro Nacional, Palacio Nacional y Teatro Luis Poma. Funciona incluso
            sin conexión para mostrar tus boletos en puerta.
          </p>

          <div className="hero-actions">
            <Link to="/eventos" className="btn btn-gold">
              Explorar cartelera ({events.length} eventos)
            </Link>
            <Link to="/calendario" className="btn btn-outline-light">
              Ver calendario
            </Link>
            {!user && !isGuest && (
              <button
                type="button"
                className="btn btn-ghost-light"
                onClick={handleExploreGuest}
              >
                Explorar como invitado
              </button>
            )}
          </div>

          <div className="hero-stats">
            <div>
              <strong>10</strong>
              <span>Eventos en cartelera</span>
            </div>
            <div>
              <strong>5</strong>
              <span>Sedes emblemáticas</span>
            </div>
            <div>
              <strong>QR</strong>
              <span>Acceso digital offline</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <img
            src="/ProyectoPOU/hero.png"
            alt="Escenario y experiencias Kethickets"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div className="hero-ticket-preview">
            <span className="preview-tag">SMART TICKET PASS</span>
            <strong>Estadio Cuscatlán · VIP</strong>
            <small>Validación instantánea con código QR único</small>
          </div>
        </div>
      </section>

      <section className="category-strip" aria-label="Categorías principales">
        <Link to="/eventos?cat=Conciertos" className="cat-card">
          <span className="cat-icon">🎤</span>
          <div>
            <h3>Conciertos</h3>
            <p>Sky, VIP Platinum, VIP y General</p>
          </div>
        </Link>
        <Link to="/eventos?cat=Teatro" className="cat-card">
          <span className="cat-icon">🎭</span>
          <div>
            <h3>Teatro</h3>
            <p>Obras y musicales en localidades VIP y General</p>
          </div>
        </Link>
        <Link to="/eventos?cat=Deportes" className="cat-card">
          <span className="cat-icon">⚽</span>
          <div>
            <h3>Deportes</h3>
            <p>Clásicos y finales en Platinum, VIP y General</p>
          </div>
        </Link>
      </section>

      <section className="section-block">
        <div className="section-header">
          <div>
            <span className="section-kicker">SELECCIÓN DESTACADA</span>
            <h2>Próximos eventos imperdibles</h2>
          </div>
          <Link to="/eventos" className="btn btn-outline btn-sm">
            Ver todos los eventos →
          </Link>
        </div>

        {loading && (
          <div className="state-box">
            <div className="spinner" />
            <p>Cargando cartelera de Kethickets...</p>
          </div>
        )}

        {!loading && error && (
          <div className="state-box is-error">
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && (
          <div className="events-grid">
            {displayEvents.map((evt) => (
              <EventCard key={evt.id} event={evt} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}