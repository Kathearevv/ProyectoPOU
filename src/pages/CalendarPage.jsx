import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { kethicketsApi } from '../api/kethicketsApi';

function formatLongDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('es-SV', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function CalendarPage({ refreshSignal }) {
  const [events, setEvents] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    kethicketsApi
      .getEvents({ signal: controller.signal })
      .then((data) => {
        setEvents(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'No se pudo cargar el calendario.');
        setLoading(false);
      });

    return () => controller.abort();
  }, [refreshSignal]);

  const uniqueDates = useMemo(() => {
    return Array.from(new Set(events.map((e) => e.date))).sort();
  }, [events]);

  const filteredEvents = useMemo(() => {
    if (!selectedDate) return events;
    return events.filter((e) => e.date === selectedDate);
  }, [events, selectedDate]);

  return (
    <div className="page-container">
      <div className="page-header-card">
        <span className="section-kicker">AGENDA DE FUNCIONES</span>
        <h1>Calendario de Eventos</h1>
        <p>
          Selecciona una fecha disponible en diciembre 2026 o revisa toda la
          programación cronológica en El Salvador.
        </p>

        <div className="calendar-controls">
          <div className="filter-inputs">
            <input
              type="date"
              className="input-field"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              aria-label="Seleccionar fecha exacta"
            />
            {selectedDate && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setSelectedDate('')}
              >
                Mostrar todas las fechas
              </button>
            )}
          </div>

          <div className="date-chips-row">
            <button
              type="button"
              className={`pill-btn ${selectedDate === '' ? 'is-active' : ''}`}
              onClick={() => setSelectedDate('')}
            >
              Todas ({events.length})
            </button>
            {uniqueDates.map((d) => {
              const [, month, day] = d.split('-');
              return (
                <button
                  key={d}
                  type="button"
                  className={`pill-btn ${selectedDate === d ? 'is-active' : ''}`}
                  onClick={() => setSelectedDate(d)}
                >
                  {day}/{month}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {loading && (
        <div className="state-box">
          <div className="spinner" />
          <p>Cargando calendario...</p>
        </div>
      )}

      {!loading && error && (
        <div className="state-box is-error">
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && filteredEvents.length === 0 && (
        <div className="state-box">
          <h3>No hay funciones programadas para esta fecha</h3>
          <p>Elige otro día en el selector superior para ver los eventos disponibles.</p>
          <button
            type="button"
            className="btn btn-gold btn-sm"
            onClick={() => setSelectedDate('')}
          >
            Ver todas las fechas
          </button>
        </div>
      )}

      {!loading && !error && filteredEvents.length > 0 && (
        <div className="calendar-timeline">
          {filteredEvents.map((evt) => {
            const [, month, day] = evt.date.split('-');
            const minPrice = Math.min(...evt.zones.map((z) => z.price));
            const totalAvail = evt.zones.reduce((s, z) => s + z.available, 0);

            return (
              <article key={evt.id} className="timeline-card">
                <div className="timeline-date-box">
                  <span className="tl-day">{day}</span>
                  <span className="tl-month">
                    {month === '12' ? 'DIC' : `MES ${month}`}
                  </span>
                  <small>{evt.time}</small>
                </div>

                <div className="timeline-body">
                  <div className="timeline-top">
                    <span className="event-badge-cat">{evt.category}</span>
                    <span className="timeline-full-date">
                      {formatLongDate(evt.date)}
                    </span>
                  </div>
                  <h3>{evt.title}</h3>
                  <p className="event-card-venue">
                    📍 {evt.venue} · {evt.city}
                  </p>
                  <div className="event-card-zones">
                    {evt.zones.map((z) => (
                      <span key={z.id} className="zone-chip">
                        {z.name}: ${Number(z.price).toFixed(2)} ({z.available} disp.)
                      </span>
                    ))}
                  </div>
                </div>

                <div className="timeline-cta">
                  <div className="tl-price">
                    <small>Desde</small>
                    <strong>${Number(minPrice).toFixed(2)}</strong>
                    <span>{totalAvail} disponibles</span>
                  </div>
                  <Link to={`/eventos/${evt.id}`} className="btn btn-gold btn-sm">
                    Comprar boletos
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}