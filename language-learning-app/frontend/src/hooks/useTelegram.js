// src/hooks/useTelegram.js

import WebApp from '@twa-dev/sdk';

export function useTelegram() {
  return {
    tg: WebApp, // Повний об'єкт Telegram Web App
    user: WebApp.initDataUnsafe?.user, // Дані юзера (ім'я, id, мова), які віддає сам Telegram
    initData: WebApp.initData, // Зашифрований рядок для авторизації на бекенді
    queryId: WebApp.initDataUnsafe?.query_id,
    
    // Корисні методи
    onClose: () => WebApp.close(), // Закрити застосунок
    onExpand: () => WebApp.expand(), // Розгорнути на весь екран
    ready: () => WebApp.ready(), // Повідомити Telegram, що апка завантажилась

    // Дизайн та тема
    colorScheme: WebApp.colorScheme, // 'light' або 'dark'
    themeParams: WebApp.themeParams, // Кольори поточної теми
  };
}