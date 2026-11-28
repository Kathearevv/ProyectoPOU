import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { kethicketsApi } from '../api/kethicketsApi';
import { useApp } from '../context/AppContext';

export default function AdminPage({ refreshSignal, onDataChanged }) {
  const { user, notify } = useApp();
  const [events, setEvents] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    Promise.all([
      kethicketsApi.getEvents({ signal: controller.signal }),
      kethicketsApi.getOrders({ signal: controller.signal }),
      kethicketsApi.getUsers({ signal: controller.signal }),
    ])
      .then(([evData, ordData, usrData]) => {
        setEvents(evData);
        setOrders(ordData);
        setUsers(usrData);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setLoading(false);
      });

    return () => controller.abort();
  }, [refreshSignal]);

  if (user?.role !== 'administrador') {
    return (
      <div className="page-container">
        <div className="state-box is-error">
          <h2>Acceso restringido a Administradores</h2>
          <p>
            Inicia sesión con la cuenta de <strong>Administrador</strong> (
            <code>administrador@gmail.com</code> / <code>123</code>) para acceder
            al panel global.
          </p>
          <Link to="/login" className="btn btn-gold btn-sm">
            Cambiar de cuenta
          </Link>
        </div>
      </div>
    );
  }

  const totalRevenue = Number(
    orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0).toFixed(2)
  );
  const totalTicketsIssued = orders.reduce(
    (sum, o) => sum + (o.tickets?.length || 0),
    0
  );
  const totalAvailableTickets = events.reduce(
    (sum, evt) =>
      sum +
      (evt.zones || []).reduce((zSum, z) => zSum + (Number(z.available) || 0), 0),
    0
  );

  async function handleRoleChange(userId, nextRole) {
    try {
      const updatedUser = await kethicketsApi.updateUserRole(userId, nextRole);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? updatedUser : u))
      );
      notify(
        `Rol de ${updatedUser.name} actualizado a ${updatedUser.role}.`,
        'success'
      );
    } catch (err) {
      notify(err.message || 'No se pudo actualizar el rol.', 'error');
    }
  }

  async function handleToggleFeatured(event) {
    try {
      const updated = await kethicketsApi.updateEvent(event.id, {
        featured: !event.featured,
      });
      setEvents((prev) =>
        prev.map((e) => (e.id === event.id ? updated : e))
      );
      notify(
        `"${updated.title}" ${
          updated.featured ? 'marcado como destacado' : 'quitado de destacados'
        }.`,
        'info'
      );
      if (typeof onDataChanged === 'function') onDataChanged();
    } catch (err) {
      notify(err.message || 'No se pudo actualizar el evento.', 'error');
    }
  }

  async function handleDeleteEvent(event) {
    try {
      await kethicketsApi.deleteEvent(event.id);
      setEvents((prev) => prev.filter((e) => e.id !== event.id));
      notify(`Evento "${event.title}" eliminado.`, 'success');
      if (typeof onDataChanged === 'function') onDataChanged();
    } catch (err) {
      notify(err.message || 'No se pudo eliminar el evento.', 'error');
    }
  }

  return (
    <div className="page-container">
      <div className="page-header-card">
        <span className="section-kicker">CENTRO DE CONTROL GLOBAL</span>
        <h1>Panel de Administrador</h1>
        <p>
          Supervisa ingresos, boletos emitidos, disponibilidad de recintos,
          usuarios y cartelera de Kethickets.
        </p>
      </div>

      <section className="kpi-grid" aria-label="Indicadores clave">
        <div className="kpi-card">
          <small>Ingresos acumulados</small>
          <strong>${totalRevenue.toFixed(2)}</strong>
        </div>
        <div className="kpi-card">
          <small>Boletos emitidos (QR)</small>
          <strong>{totalTicketsIssued}</strong>
        </div>
        <div className="kpi-card">
          <small>Eventos activos</small>
          <strong>{events.length}</strong>
        </div>
        <div className="kpi-card">
          <small>Boletos disponibles</small>
          <strong>{totalAvailableTickets}</strong>
        </div>
      </section>

      {loading ? (
        <div className="state-box">
          <div className="spinner" />
          <p>Cargando métricas y registros del sistema...</p>
        </div>
      ) : (
        <>
          <section className="panel-card">
            <h2>Gestión de usuarios y roles</h2>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Correo</th>
                    <th>Rol actual</th>
                    <th>Cambiar rol</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <strong>{u.name}</strong>
                      </td>
                      <td>{u.email}</td>
                      <td>
                        <span className="role-pill">{u.role}</span>
                      </td>
                      <td>
                        <select
                          className="input-field input-compact"
                          value={u.role}
                          onChange={(e) =>
                            handleRoleChange(u.id, e.target.value)
                          }
                          aria-label={`Rol de ${u.name}`}
                        >
                          <option value="cliente">cliente</option>
                          <option value="organizador">organizador</option>
                          <option value="administrador">administrador</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel-card">
            <h2>Cartelera y eventos ({events.length})</h2>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Evento</th>
                    <th>Categoría</th>
                    <th>Sede</th>
                    <th>Fecha</th>
                    <th>Destacado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((evt) => (
                    <tr key={evt.id}>
                      <td>
                        <strong>{evt.title}</strong>
                      </td>
                      <td>{evt.category}</td>
                      <td>{evt.venue}</td>
                      <td>{evt.date}</td>
                      <td>{evt.featured ? 'Sí ★' : 'No'}</td>
                      <td className="actions-cell">
                        <button
                          type="button"
                          className="btn btn-outline btn-xs"
                          onClick={() => handleToggleFeatured(evt)}
                        >
                          {evt.featured ? 'Quitar ★' : 'Destacar ★'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-xs"
                          onClick={() => handleDeleteEvent(evt)}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel-card">
            <h2>Órdenes registradas ({orders.length})</h2>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Orden</th>
                    <th>Comprador</th>
                    <th>Boletos</th>
                    <th>Total</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td>
                        <strong>{ord.id}</strong>
                      </td>
                      <td>
                        {ord.buyerName} <br />
                        <small>{ord.buyerEmail}</small>
                      </td>
                      <td>{ord.tickets?.length || 0}</td>
                      <td>
                        <strong>${Number(ord.total || 0).toFixed(2)}</strong>
                      </td>
                      <td>{ord.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}