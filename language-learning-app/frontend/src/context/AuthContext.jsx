// src/context/AuthContext.jsx

import { createContext, useContext, useState, useEffect } from 'react';
import { UserService } from '../services/api';
import WebApp from '@twa-dev/sdk';

// Створюємо контекст
const AuthContext = createContext({});

// Провайдер, який буде обгортати весь застосунок
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // Дані користувача з БД
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Використовуємо 100% надійний об'єкт напряму з Telegram
    const tg = window.Telegram.WebApp;

    tg.ready?.();
    tg.expand?.();

    // 2. Дістаємо користувача
    const tgUser = tg.initDataUnsafe?.user;

    const initAuth = async () => {
      if (tgUser) {
        try {
          // Якщо юзер є, робимо запит
          // НЕ ЗАБУДЬТЕ: тут має використовуватись ВАШ сервіс
          // В api.js ви додали тунельний токен? Для axios headers: { Authorization: tg.initData }
          const response = await UserService.getProfile();
          
          setUser(response.data);
        } catch (error) {
          window.alert('Помилка бекенду: ' + error.message);
        }
      } else {
        // ЯКЩО ТЕЛЕГРАМ НЕ ВІДДАВ ДАНІ, МИ ЦЕ ПОБАЧИМО!
        window.alert('КРИТИЧНО: Телеграм не передав дані користувача!');
      }
      
      setLoading(false);
    };

    initAuth();
  }, []);

    console.log('=== DEBUG ===');
    console.log('initData:', WebApp.initData);
    console.log('initDataUnsafe:', WebApp.initDataUnsafe);
    console.log('user state:', user);

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        setUser, 
        loading, 
        isAdmin: user?.role === 'admin' 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Хук для швидкого доступу до контексту
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);