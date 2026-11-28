import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { kethicketsApi } from '../api/kethicketsApi';
import EventCard from '../components/EventCard';

const CATEGORIES = ['Todos', 'Conciertos', 'Teatro', 'Deportes'];

export default function EventsPage({ refreshSignal }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('cat') || 'Todos';

  const [category, setCategory] = useState(
    CATEGORIES.includes(initialCat) ? initialCat : 'Todos'
  );
  const [search, setSearch] = useState('');
  const [venueFilter, setVenueFilter] = useState('Todas');
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const paramCat = searchParams.get('cat');
    if (paramCat && CATEGORIES.includes(paramCat)) {
      setCategory(paramCat);
    }
  }, [searchParams]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    kethicketsApi
      .getEvents({
        signal: controller.signal,
        category,
        search,
      })
      .then((data) => {
        setEvents(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Error al cargar la cartelera.');
        setLoading(false);
      });

    return () => controller.abort();
  }, [category, search, refreshSignal]);

  const venues = useMemo(() => {
    const unique = Array.from(new Set(events.map((e) => e.venue)));
    return ['Todas', ...unique];
  }, [events]);

  const visibleEvents = useMemo(() => {
    if (venueFilter === 'Todas') return events;
    return events.filter((e) => e.venue === venueFilter);
  }, [events, venueFilter]);

  function handleSelectCategory(nextCat) {
    setCategory(nextCat);
    setVenueFilter('Todas');
    if (nextCat === 'Todos') {
      setSearchParams({});
    } else {
      setSearchParams({ cat: nextCat });
    }
  }

  return (
    <div className="page-container">
      <div className="page-header-card">
        <span className="section-kicker">CARTELERA OFICIAL 2026</span>
        <h1>Eventos disponibles en El Salvador</h1>
        <p>
          Filtra por categoría, recinto o busca tu artista, obra o partido favorito.
        </p>

        <div className="filters-toolbar">
          <div className="filter-pills" role="tablist" aria-label="Filtrar por categoría">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`pill-btn ${category === cat ? 'is-active' : ''}`}
                onClick={() => handleSelectCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="filter-inputs">
            <input
              type="search"
              className="input-field"
              placeholder="Buscar evento, artista o ciudad..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Buscar evento"
            />

            <select
              className="input-field"
              value={venueFilter}
              onChange={(e) => setVenueFilter(e.target.value)}
              aria-label="Filtrar por sede"
            >
              {venues.map((v) => (
                <option key={v} value={v}>
                  {v === 'Todas' ? 'Todas las sedes' : v}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading && (
        <div className="state-box">
          <div className="spinner" />
          <p>Buscando eventos en cartelera...</p>
        </div>
      )}

      {!loading && error && (
        <div className="state-box is-error">
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && visibleEvents.length === 0 && (
        <div className="state-box">
          <h3>No encontramos eventos con esos filtros</h3>
          <p>Prueba cambiando la categoría, sede o texto de búsqueda.</p>
          <button
            type="button"
            className="btn btn-gold btn-sm"
            onClick={() => {
              handleSelectCategory('Todos');
              setSearch('');
              setVenueFilter('Todas');
            }}
          >
            Limpiar filtros
          </button>
        </div>
      )}

      {!loading && !error && visibleEvents.length > 0 && (
        <>
          <p className="results-count">
            Mostrando <strong>{visibleEvents.length}</strong>{' '}
            {visibleEvents.length === 1 ? 'evento' : 'eventos'}
          </p>
          <div className="events-grid">
            {visibleEvents.map((evt) => (
              <EventCard key={evt.id} event={evt} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}