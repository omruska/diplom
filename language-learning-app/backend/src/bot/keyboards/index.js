// src/bot/keyboards/index.js

const { Markup } = require('telegraf');

// Кнопка для запуску Web App (URL беремо з налаштувань)
const getWebAppKeyboard = () => {
  const webAppUrl = process.env.WEB_APP_URL || 'https://t.me/your_bot_name/app';
  
  return Markup.inlineKeyboard([
    Markup.button.webApp('🚀 Почати навчання', webAppUrl)
  ]);
};

module.exports = { getWebAppKeyboard };