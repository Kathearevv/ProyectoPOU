import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { kethicketsApi } from '../api/kethicketsApi';
import { useApp } from '../context/AppContext';

const DEFAULT_ZONES = [
  { name: 'Sky', price: 110, capacity: 120, available: 120 },
  { name: 'VIP Platinum', price: 85, capacity: 200, available: 200 },
  { name: 'VIP', price: 60, capacity: 300, available: 300 },
  { name: 'General', price: 35, capacity: 500, available: 500 },
];

export default function OrganizerPage({ refreshSignal, onDataChanged }) {
  const { user, notify } = useApp();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState('');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Conciertos');
  const [venue, setVenue] = useState('Estadio Cuscatlán');
  const [date, setDate] = useState('2026-12-28');
  const [time, setTime] = useState('20:00');
  const [description, setDescription] = useState('');
  const [newZones, setNewZones] = useState(DEFAULT_ZONES);
  const [creating, setCreating] = useState(false);

  const canAccess =
    user?.role === 'organizador' || user?.role === 'administrador';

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
        setLoading(false);
      });

    return () => controller.abort();
  }, [refreshSignal]);

  if (!canAccess) {
    return (
      <div className="page-container">
        <div className="state-box is-error">
          <h2>Acceso restringido a Organizadores</h2>
          <p>
            Inicia sesión con la cuenta de <strong>Organizador</strong> (
            <code>organizador@gmail.com</code> / <code>123</code>) para gestionar
            eventos e inventario.
          </p>
          <Link to="/login" className="btn btn-gold btn-sm">
            Cambiar de cuenta
          </Link>
        </div>
      </div>
    );
  }

  function handleNewZoneChange(index, field, value) {
    setNewZones((prev) =>
      prev.map((z, idx) => {
        if (idx !== index) return z;
        const num = Number(value) || 0;
        if (field === 'capacity') {
          return { ...z, capacity: num, available: num };
        }
        return { ...z, [field]: field === 'name' ? value : num };
      })
    );
  }

  async function handleCreateEvent(e) {
    e.preventDefault();
    if (!title.trim() || !venue.trim() || !date) return;

    setCreating(true);
    try {
      const created = await kethicketsApi.createEvent({
        title,
        category,
        venue,
        city: 'San Salvador',
        date,
        time,
        featured: true,
        description:
          description.trim() ||
          `Función oficial de ${title.trim()} en ${venue.trim()}, San Salvador.`,
        zones: newZones,
      });

      setEvents((prev) => [created, ...prev]);
      setTitle('');
      setDescription('');
      setNewZones(DEFAULT_ZONES);
      notify(`Evento "${created.title}" publicado en la cartelera.`, 'success');
      if (typeof onDataChanged === 'function') onDataChanged();
    } catch (err) {
      notify(err.message || 'Error al crear el evento.', 'error');
    } finally {
      setCreating(false);
    }
  }

  function handleZoneEdit(eventId, zoneId, field, rawValue) {
    const val = Math.max(0, Number(rawValue) || 0);
    setEvents((prev) =>
      prev.map((evt) => {
        if (evt.id !== eventId) return evt;
        return {
          ...evt,
          zones: evt.zones.map((z) =>
            z.id === zoneId ? { ...z, [field]: val } : z
          ),
        };
      })
    );
  }

  async function handleSaveInventory(event) {
    setSavingId(event.id);
    try {
      const updated = await kethicketsApi.updateInventory(event.id, event.zones);
      setEvents((prev) =>
        prev.map((evt) => (evt.id === event.id ? updated : evt))
      );
      notify(`Inventario de "${event.title}" actualizado.`, 'success');
      if (typeof onDataChanged === 'function') onDataChanged();
    } catch (err) {
      notify(err.message || 'No se pudo guardar el inventario.', 'error');
    } finally {
      setSavingId('');
    }
  }

  return (
    <div className="page-container">
      <div className="page-header-card">
        <span className="section-kicker">GESTIÓN DE PRODUCCIÓN</span>
        <h1>Panel de Organizador</h1>
        <p>
          Publica nuevos eventos en sedes de El Salvador y administra los precios y
          boletos disponibles por localidad.
        </p>
      </div>

      <section className="panel-card">
        <h2>Publicar nuevo evento</h2>
        <form onSubmit={handleCreateEvent} className="org-form-grid">
          <div className="form-field">
            <label htmlFor="org-title">Título del evento</label>
            <input
              id="org-title"
              type="text"
              className="input-field"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Festival Sinfónico de Año Nuevo"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="org-cat">Categoría</label>
            <select
              id="org-cat"
              className="input-field"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="Conciertos">Conciertos</option>
              <option value="Teatro">Teatro</option>
              <option value="Deportes">Deportes</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="org-venue">Recinto / Sede</label>
            <select
              id="org-venue"
              className="input-field"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
            >
              <option value="Estadio Cuscatlán">Estadio Cuscatlán</option>
              <option value="Estadio Mágico González">Estadio Mágico González</option>
              <option value="Teatro Nacional">Teatro Nacional</option>
              <option value="Palacio Nacional">Palacio Nacional</option>
              <option value="Teatro Luis Poma">Teatro Luis Poma</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="org-date">Fecha</label>
            <input
              id="org-date"
              type="date"
              className="input-field"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="org-time">Hora</label>
            <input
              id="org-time"
              type="time"
              className="input-field"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
            />
          </div>

          <div className="form-field org-span-2">
            <label htmlFor="org-desc">Descripción breve</label>
            <input
              id="org-desc"
              type="text"
              className="input-field"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalles del espectáculo, artistas invitados o apertura de puertas"
            />
          </div>

          <div className="org-zones-builder org-span-2">
            <h3>Configuración inicial de zonas y tarifas</h3>
            <div className="zones-mini-grid">
              {newZones.map((z, idx) => (
                <div key={idx} className="zone-builder-item">
                  <input
                    type="text"
                    className="input-field"
                    value={z.name}
                    onChange={(e) =>
                      handleNewZoneChange(idx, 'name', e.target.value)
                    }
                    aria-label={`Nombre zona ${idx + 1}`}
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="input-field"
                    value={z.price}
                    onChange={(e) =>
                      handleNewZoneChange(idx, 'price', e.target.value)
                    }
                    aria-label={`Precio zona ${idx + 1}`}
                  />
                  <input
                    type="number"
                    min="1"
                    className="input-field"
                    value={z.capacity}
                    onChange={(e) =>
                      handleNewZoneChange(idx, 'capacity', e.target.value)
                    }
                    aria-label={`Capacidad zona ${idx + 1}`}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="org-span-2">
            <button
              type="submit"
              className="btn btn-gold"
              disabled={creating}
            >
              {creating ? 'Publicando...' : '+ Publicar evento en cartelera'}
            </button>
          </div>
        </form>
      </section>

      <section className="section-block">
        <h2>Control de inventario y precios por evento ({events.length})</h2>
        {loading ? (
          <div className="state-box">
            <div className="spinner" />
            <p>Cargando inventario...</p>
          </div>
        ) : (
          <div className="inventory-list">
            {events.map((evt) => (
              <article key={evt.id} className="panel-card">
                <div className="inv-card-header">
                  <div>
                    <span className="event-badge-cat">{evt.category}</span>
                    <h3>{evt.title}</h3>
                    <small>
                      📍 {evt.venue} · {evt.date} ({evt.time})
                    </small>
                  </div>
                  <button
                    type="button"
                    className="btn btn-gold btn-sm"
                    disabled={savingId === evt.id}
                    onClick={() => handleSaveInventory(evt)}
                  >
                    {savingId === evt.id ? 'Guardando...' : 'Guardar cambios'}
                  </button>
                </div>

                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Zona / Localidad</th>
                        <th>Precio (USD)</th>
                        <th>Capacidad</th>
                        <th>Disponibles</th>
                      </tr>
                    </thead>
                    <tbody>
                      {evt.zones.map((zone) => (
                        <tr key={zone.id}>
                          <td>
                            <strong>{zone.name}</strong>
                          </td>
                          <td>
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              className="input-field input-compact"
                              value={zone.price}
                              onChange={(e) =>
                                handleZoneEdit(
                                  evt.id,
                                  zone.id,
                                  'price',
                                  e.target.value
                                )
                              }
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              min="1"
                              className="input-field input-compact"
                              value={zone.capacity}
                              onChange={(e) =>
                                handleZoneEdit(
                                  evt.id,
                                  zone.id,
                                  'capacity',
                                  e.target.value
                                )
                              }
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              min="0"
                              max={zone.capacity}
                              className="input-field input-compact"
                              value={zone.available}
                              onChange={(e) =>
                                handleZoneEdit(
                                  evt.id,
                                  zone.id,
                                  'available',
                                  e.target.value
                                )
                              }
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}