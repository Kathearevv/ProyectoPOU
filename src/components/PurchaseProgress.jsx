const STEPS = [
  { step: 1, label: 'Selección' },
  { step: 2, label: 'Carrito' },
  { step: 3, label: 'Pago simulado' },
  { step: 4, label: 'Confirmación y QR' }
];

export default function PurchaseProgress({ currentStep }) {
  return (
    <nav
      aria-label="Progreso de compra"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
        gap: '0.5rem',
        marginBottom: '1.25rem'
      }}
    >
      {STEPS.map((item) => {
        const isActive = currentStep === item.step;
        const isCompleted = currentStep > item.step;

        return (
          <div
            key={item.step}
            style={{
              padding: '0.65rem 0.75rem',
              borderRadius: '8px',
              border: isActive
                ? '1px solid #d6b86a'
                : '1px solid rgba(214, 184, 106, 0.25)',
              backgroundColor: isActive
                ? '#0e5332'
                : isCompleted
                  ? '#13442f'
                  : '#17392b',
              color: '#f3f7f4',
              fontSize: '0.88rem',
              fontWeight: isActive ? 700 : 500
            }}
          >
            <span>
              {item.step}. {item.label}
            </span>
          </div>
        );
      })}
    </nav>
  );
}