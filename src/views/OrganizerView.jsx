import { useState } from 'react';

export default function OrganizerView({
  events,
  onCreateEvent,
  onToggleEventStatus,
  onRestockZone
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Concierto');
  const [date, setDate] = useState('2026-12-20');
  const [venue, setVenue] = useState('El Coloso del Cuscatlán');
  const [description, setDescription] = useState('');
  const [generalPrice, setGeneralPrice] = useState(75);
  const [vipPrice, setVipPrice] = useState(115);
  const [platinumPrice, setPlatinumPrice] = useState(150);
  const [skyPrice, setSkyPrice] = useState(185);
  const [feedback, setFeedback] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    setFeedback('');

    if (!title.trim() || !venue.trim() || !date) {
      setFeedback('Completa al menos el título/tour, la fecha y la sede.');
      return;
    }

    onCreateEvent({
      title: title.trim(),
      category,
      date,
      venue: venue.trim(),
      description:
        description.trim() ||
        `Evento de ${category} en ${venue.trim()} con cuatro zonas disponibles.`,
      zones: [
        { id: 'z-general', name: 'General', price: Number(generalPrice) || 75, available: 120 },
        { id: 'z-vip', name: 'VIP', price: Number(vipPrice) || 115, available: 45 },
        { id: 'z-platinum', name: 'Platinum', price: Number(platinumPrice) || 150, available: 25 },
        { id: 'z-sky', name: 'Sky', price: Number(skyPrice) || 185, available: 12 }
      ]
    });

    setTitle('');
    setDescription('');
    setFeedback('Evento agregado a la cartelera.');
  };

  return (
    <section aria-label="Gestión de eventos">
      <div className="kt-page-head">
        <h2>Gestión de Eventos</h2>
        <p>Crea nuevos eventos con 4 zonas, cambia su estado o reabastece cupos.</p>
      </div>

      <form className="kt-panel" onSubmit={handleCreate} style={{ marginBottom: '1.5rem' }}>
        <h3>Nuevo evento</h3>

        <div className="kt-filters" style={{ marginTop: '0.85rem' }}>
          <div className="kt-field">
            <label htmlFor="org-title">Título / Tour</label>
            <input
              id="org-title"
              type="text"
              className="kt-input"
              placeholder="Ej. Artista — Tour Especial"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="kt-field">
            <label htmlFor="org-cat">Apartado</label>
            <select
              id="org-cat"
              className="kt-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="Concierto">Concierto</option>
              <option value="Teatro">Teatro</option>
              <option value="Deportes">Deportes</option>
            </select>
          </div>

          <div className="kt-field">
            <label htmlFor="org-date">Fecha</label>
            <input
              id="org-date"
              type="date"
              className="kt-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="kt-field">
            <label htmlFor="org-venue">Sede</label>
            <input
              id="org-venue"
              type="text"
              className="kt-input"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
            />
          </div>
        </div>

        <div className="kt-filters">
          <div className="kt-field">
            <label htmlFor="p-gen">General ($)</label>
            <input
              id="p-gen"
              type="number"
              className="kt-input"
              value={generalPrice}
              onChange={(e) => setGeneralPrice(e.target.value)}
            />
          </div>
          <div className="kt-field">
            <label htmlFor="p-vip">VIP ($)</label>
            <input
              id="p-vip"
              type="number"
              className="kt-input"
              value={vipPrice}
              onChange={(e) => setVipPrice(e.target.value)}
            />
          </div>
          <div className="kt-field">
            <label htmlFor="p-plat">Platinum ($)</label>
            <input
              id="p-plat"
              type="number"
              className="kt-input"
              value={platinumPrice}
              onChange={(e) => setPlatinumPrice(e.target.value)}
            />
          </div>
          <div className="kt-field">
            <label htmlFor="p-sky">Sky ($)</label>
            <input
              id="p-sky"
              type="number"
              className="kt-input"
              value={skyPrice}
              onChange={(e) => setSkyPrice(e.target.value)}
            />
          </div>
        </div>

        <div className="kt-field" style={{ marginTop: '0.75rem' }}>
          <label htmlFor="org-desc">Descripción</label>
          <input
            id="org-desc"
            type="text"
            className="kt-input"
            placeholder="Detalles del evento o gira..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {feedback && (
          <p style={{ marginTop: '0.75rem', fontWeight: 600 }}>{feedback}</p>
        )}

        <button type="submit" className="kt-btn" style={{ marginTop: '1rem' }}>
          + Publicar evento
        </button>
      </form>

      <div className="kt-table-wrap">
        <table className="kt-table">
          <thead>
            <tr>
              <th>Evento</th>
              <th>Apartado</th>
              <th>Fecha</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {events.map((evt) => (
              <tr key={evt.id}>
                <td>
                  <strong>{evt.title}</strong>
                  <div className="kt-meta">{evt.venue}</div>
                </td>
                <td>{evt.category}</td>
                <td>{evt.date}</td>
                <td>{evt.status}</td>
                <td style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="kt-btn kt-btn-secundario"
                    onClick={() => onToggleEventStatus(evt.id)}
                  >
                    {evt.status === 'Publicado' ? 'Pausar' : 'Publicar'}
                  </button>
                  <button
                    type="button"
                    className="kt-btn"
                    onClick={() => onRestockZone(evt.id, 20)}
                  >
                    +20 cupos
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}