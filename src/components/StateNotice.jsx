export default function StateNotice({ type = 'empty', message, onRetry }) {
  if (type === 'loading') {
    return (
      <section className="kt-card" role="status" aria-live="polite">
        <span className="kt-badge">Cargando</span>
        <p style={{ margin: 0 }}>{message || 'Procesando información simulada...'}</p>
      </section>
    );
  }

  if (type === 'error') {
    return (
      <section className="kt-card" role="alert">
        <div className="kt-alerta-error">
          {message || 'Ocurrió un inconveniente durante la operación simulada.'}
        </div>
        {onRetry && (
          <div>
            <button type="button" className="kt-btn" onClick={onRetry}>
              Reintentar
            </button>
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="kt-card" role="status" aria-live="polite">
      <span className="kt-badge">Sin resultados</span>
      <p style={{ margin: 0, color: '#c7d6ce' }}>
        {message || 'No hay elementos disponibles para mostrar en este momento.'}
      </p>
    </section>
  );
}