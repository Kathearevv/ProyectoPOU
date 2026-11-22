# Arquitectura de Componentes y Flujo de Estado — Kethickets

## 1. Organización del proyecto

* **`src/data/kethicketsData.js` (Capa de datos y utilidades):** Define los datos iniciales (`INITIAL_EVENTS`, `INITIAL_ORDERS`, `DEMO_USERS`), la tasa del cargo por servicio (`SERVICE_FEE_RATE = 0.08`), las claves de `localStorage` (`STORAGE_KEYS`), la función de cálculo (`calculateOrderAmounts`) y las funciones de persistencia (`loadState`, `saveState`).
* **`src/App.jsx` (Capa de interfaz, estado y flujo de compra):** Controla la navegación entre vistas (`Eventos`, `Detalle`, `Carrito`, `Mis boletos`, `Perfil` y `Admin / Reportes`), el componente `TicketQrBadge` para visualizar el código de cada boleto, la validación de entradas, la compra simulada y la emisión de boletos.
* **`src/styles/kethickets.css` (Capa visual):** Define los colores, tarjetas, tablas, menú lateral y diseño adaptable a distintos anchos de pantalla.

## 2. Flujo de estado en React

1. **Carga inicial desde `localStorage`:** Al iniciar `App`, los estados `events`, `cart`, `orders` y `currentUserKey` leen su clave correspondiente mediante `loadState(...)`; si no hay datos guardados aún, toman los valores iniciales de `kethicketsData.js`.
2. **Datos derivados con `useMemo`:**
   * `filteredEvents` filtra los eventos en tiempo real según la categoría (`Todos`, `Concierto`, `Teatro`, `Deportes`) y el texto buscado.
   * `cartSummary` calcula subtotal, **8 %** de cargo por servicio y total.
   * `salesByCategory` agrupa las ventas por categoría para el panel de administración y reportes.
3. **Persistencia automática con `useEffect`:** Cada vez que cambian `events`, `cart`, `orders` o `currentUserKey`, se guardan en `localStorage` con `saveState(...)` para mantener los cambios al recargar.
4. **Flujo de compra:** Se valida que la zona tenga cupo (`available > 0`) y que la cantidad sea válida. Al confirmar el pago simulado, se genera la orden con su código, se descuenta el cupo en `events`, se limpia `cart` y se guarda la orden en `orders`.