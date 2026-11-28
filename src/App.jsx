import React, { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import { AppProvider, useApp } from './context/AppContext';
import AdminPage from './pages/AdminPage';
import AuthPage from './pages/AuthPage';
import CalendarPage from './pages/CalendarPage';
import CartPage from './pages/CartPage';
import EventDetailPage from './pages/EventDetailPage';
import EventsPage from './pages/EventsPage';
import HomePage from './pages/HomePage';
import MyTicketsPage from './pages/MyTicketsPage';
import OrganizerPage from './pages/OrganizerPage';
import ProfilePage from './pages/ProfilePage';

function ToastBanner() {
  const { toast, dispatch } = useApp();
  if (!toast) return null;

  return (
    <div
      className={`toast-floating is-${toast.type || 'info'}`}
      role="status"
      aria-live="polite"
    >
      <span>{toast.message}</span>
      <button
        type="button"
        className="toast-close"
        aria-label="Cerrar notificación"
        onClick={() => dispatch({ type: 'CLEAR_TOAST' })}
      >
        ✕
      </button>
    </div>
  );
}

function KethicketsShell() {
  const { dispatch, notify } = useApp();
  const [refreshSignal, setRefreshSignal] = useState(0);
  const [updateSWFn, setUpdateSWFn] = useState(null);

  const triggerRefresh = useCallback(() => {
    setRefreshSignal((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let updateSW;
    updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        setUpdateSWFn(() => () => updateSW(true));
        dispatch({ type: 'SET_UPDATE_READY', payload: true });
      },
      onOfflineReady() {
        notify('Kethickets lista para funcionar sin conexión.', 'info');
      },
    });
  }, [dispatch, notify]);

  async function handleApplyUpdate() {
    if (typeof updateSWFn === 'function') {
      await updateSWFn();
    } else {
      window.location.reload();
    }
  }

  return (
    <div className="app-shell">
      <Navbar onApplyUpdate={handleApplyUpdate} />
      <ToastBanner />

      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage refreshSignal={refreshSignal} />} />
          <Route
            path="/eventos"
            element={<EventsPage refreshSignal={refreshSignal} />}
          />
          <Route
            path="/calendario"
            element={<CalendarPage refreshSignal={refreshSignal} />}
          />
          <Route
            path="/eventos/:id"
            element={<EventDetailPage refreshSignal={refreshSignal} />}
          />
          <Route
            path="/carrito"
            element={<CartPage onDataChanged={triggerRefresh} />}
          />
          <Route
            path="/mis-boletos"
            element={<MyTicketsPage refreshSignal={refreshSignal} />}
          />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/perfil" element={<ProfilePage />} />
          <Route
            path="/organizador"
            element={
              <OrganizerPage
                refreshSignal={refreshSignal}
                onDataChanged={triggerRefresh}
              />
            }
          />
          <Route
            path="/admin"
            element={
              <AdminPage
                refreshSignal={refreshSignal}
                onDataChanged={triggerRefresh}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer onDataReset={triggerRefresh} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter basename="/ProyectoPOU">
      <AppProvider>
        <KethicketsShell />
      </AppProvider>
    </BrowserRouter>
  );
}