import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

// Імпортуємо головний компонент та контекст
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';

// Глобальні стилі адаптовані під Telegram
import './assets/global.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* BrowserRouter дозволяє використовувати роутінг (переходи між сторінками) */}
    <BrowserRouter>
      {/* AuthProvider глобально керує станом користувача та ініціалізацією Telegram */}
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);