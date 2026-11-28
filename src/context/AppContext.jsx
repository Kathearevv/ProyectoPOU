import React, { createContext, useContext, useEffect, useReducer } from 'react';

const SESSION_KEY = 'kethickets_session_v3';
const CART_KEY = 'kethickets_cart_v3';

function loadSavedSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function loadSavedCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const initialState = {
  user: loadSavedSession(),
  isGuest: false,
  cart: loadSavedCart(),
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  updateReady: false,
  toast: null,
};

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_USER': {
      return {
        ...state,
        user: action.payload,
        isGuest: false,
      };
    }
    case 'CONTINUE_AS_GUEST': {
      return {
        ...state,
        user: null,
        isGuest: true,
      };
    }
    case 'LOGOUT': {
      return {
        ...state,
        user: null,
        isGuest: false,
        cart: [],
      };
    }
    case 'ADD_TO_CART': {
      const incoming = action.payload;
      const existingIndex = state.cart.findIndex(
        (item) =>
          item.eventId === incoming.eventId && item.zoneId === incoming.zoneId
      );

      let nextCart;
      if (existingIndex >= 0) {
        nextCart = state.cart.map((item, idx) => {
          if (idx !== existingIndex) return item;
          const nextQty = Math.min(
            item.maxAvailable,
            item.quantity + incoming.quantity
          );
          return { ...item, quantity: nextQty };
        });
      } else {
        nextCart = [
          ...state.cart,
          {
            ...incoming,
            quantity: Math.min(incoming.maxAvailable, incoming.quantity),
          },
        ];
      }

      return {
        ...state,
        cart: nextCart,
      };
    }
    case 'UPDATE_CART_QTY': {
      const { eventId, zoneId, quantity } = action.payload;
      if (quantity <= 0) {
        return {
          ...state,
          cart: state.cart.filter(
            (item) => !(item.eventId === eventId && item.zoneId === zoneId)
          ),
        };
      }
      return {
        ...state,
        cart: state.cart.map((item) => {
          if (item.eventId === eventId && item.zoneId === zoneId) {
            return {
              ...item,
              quantity: Math.min(item.maxAvailable, Math.max(1, quantity)),
            };
          }
          return item;
        }),
      };
    }
    case 'REMOVE_FROM_CART': {
      const { eventId, zoneId } = action.payload;
      return {
        ...state,
        cart: state.cart.filter(
          (item) => !(item.eventId === eventId && item.zoneId === zoneId)
        ),
      };
    }
    case 'CLEAR_CART': {
      return {
        ...state,
        cart: [],
      };
    }
    case 'SET_ONLINE_STATUS': {
      return {
        ...state,
        isOnline: action.payload,
      };
    }
    case 'SET_UPDATE_READY': {
      return {
        ...state,
        updateReady: action.payload,
      };
    }
    case 'SHOW_TOAST': {
      return {
        ...state,
        toast: action.payload,
      };
    }
    case 'HIDE_TOAST': {
      return {
        ...state,
        toast: null,
      };
    }
    default:
      return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    try {
      if (state.user) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(state.user));
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignorar errores de almacenamiento privado
    }
  }, [state.user]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
    } catch {
      // Ignorar errores de almacenamiento privado
    }
  }, [state.cart]);

  useEffect(() => {
    function handleOnline() {
      dispatch({ type: 'SET_ONLINE_STATUS', payload: true });
    }
    function handleOffline() {
      dispatch({ type: 'SET_ONLINE_STATUS', payload: false });
    }

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (!state.toast) return;
    const timer = setTimeout(() => {
      dispatch({ type: 'HIDE_TOAST' });
    }, 3600);
    return () => clearTimeout(timer);
  }, [state.toast]);

  const subtotal = Number(
    state.cart
      .reduce((acc, item) => acc + item.unitPrice * item.quantity, 0)
      .toFixed(2)
  );
  const serviceFee = Number((subtotal * 0.08).toFixed(2));
  const total = Number((subtotal + serviceFee).toFixed(2));
  const cartCount = state.cart.reduce((acc, item) => acc + item.quantity, 0);

  function notify(message, type = 'info') {
    dispatch({
      type: 'SHOW_TOAST',
      payload: { id: Date.now(), message, type },
    });
  }

  const value = {
    ...state,
    dispatch,
    subtotal,
    serviceFee,
    total,
    cartCount,
    notify,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp debe utilizarse dentro de AppProvider');
  }
  return ctx;
}