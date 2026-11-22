import { useMemo, useState } from 'react';
import EventCard from '../components/EventCard.jsx';
import StateNotice from '../components/StateNotice.jsx';

export default function EventsView({ events, onSelectEvent, onQuickBuy }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [selectedDate, setSelectedDate] = useState('');

  const categories = ['Todas', 'Concierto', 'Teatro', 'Deportes'];

  const visibleEvents = useMemo(() => {
    return events.filter((evt) => {
      if (evt.status !== 'Publicado') return false;

      const matchesCategory =
        selectedCategory === 'Todas' || evt.category === selectedCategory;

      const matchesDate = !selectedDate || evt.date === selectedDate;

      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !q ||
        evt.title.toLowerCase().includes(q) ||
        evt.venue.toLowerCase().includes(q) ||
        evt.description.toLowerCase().includes(q) ||
        evt.date.toLowerCase().includes(q);

      return matchesCategory && matchesDate && matchesSearch;
    });
  }, [events, searchTerm, selectedCategory, selectedDate]);

  return (
    <section aria-label="Cartelera de eventos">
      <div className="kt-page-head">
        <h2>Cartelera de Eventos</h2>
        <p>
          Filtra por Concierto, Teatro o Deportes, revisa fechas y tours, y selecciona tu zona.
        </p>
      </div>

      <div className="kt-filters">
        <div className="kt-field">
          <label htmlFor="buscar-evento">Buscar por tour, artista, sede o fecha</label>
          <input
            id="buscar-evento"
            type="text"
            className="kt-input"
            placeholder="Ej. Osmar Cortés, Teatro, Cuscatlán..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="kt-field">
          <label htmlFor="filtro-categoria">Apartado</label>
          <select
            id="filtro-categoria"
            className="kt-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'Todas' ? 'Todos los apartados' : cat}
              </option>
            ))}
          </select>
        </div>

        <div className="kt-field">
          <label htmlFor="filtro-fecha">Fecha</label>
          <input
            id="filtro-fecha"
            type="date"
            className="kt-input"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
      </div>

      {visibleEvents.length === 0 ? (
        <StateNotice
          type="empty"
          title="No hay eventos con esos filtros"
          message="Prueba limpiando la búsqueda, cambiando la fecha o eligiendo otro apartado."
          actionLabel="Limpiar filtros"
          onAction={() => {
            setSearchTerm('');
            setSelectedCategory('Todas');
            setSelectedDate('');
          }}
        />
      ) : (
        <div className="kt-grid">
          {visibleEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onSelectEvent={onSelectEvent}
              onQuickBuy={onQuickBuy}
            />
          ))}
        </div>
      )}
    </section>
  );
}