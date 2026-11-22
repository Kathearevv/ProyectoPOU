import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/kethickets.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);