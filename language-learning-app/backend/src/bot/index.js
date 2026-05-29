// src/bot/index.js

const { Telegraf } = require('telegraf');
const startCommand = require('./commands/start');

const initBot = () => {
  // Токен передається через змінні оточення (.env)
  const bot = new Telegraf(process.env.BOT_TOKEN);

  // Реєстрація команд
  bot.start(startCommand);

  // Можна додати команду /help
  bot.help((ctx) => ctx.reply('Надішліть /start, щоб запустити застосунок.'));

  // Запуск бота
  bot.launch()
    .then(() => console.log('✅ Telegram Бот успішно запущений'))
    .catch((err) => console.error('❌ Помилка запуску бота:', err));

  // Безпечна зупинка бота
  process.once('SIGINT', () => bot.stop('SIGINT'));
  process.once('SIGTERM', () => bot.stop('SIGTERM'));

  return bot;
};

module.exports = initBot;