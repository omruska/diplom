// app.js

require('dotenv').config();
const express = require('express');
const cors = require('cors');

// Імпорт налаштувань
const connectDB = require('./src/config/db');
const initBot = require('./src/bot/index');

// Імпорт маршрутів
const userRoutes = require('./src/routes/userRoutes');
const lessonRoutes = require('./src/routes/lessonRoutes');
const adminRoutes = require('./src/routes/adminRoutes');

const app = express();

// Middleware для безпеки та парсингу JSON
app.use(cors()); // Дозволяє запити з інших доменів (необхідно для розробки фронтенду)
app.use(express.json()); // Дозволяє серверу розуміти формат JSON у тілі запиту

// Підключення маршрутів API
app.use('/api/users', userRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/admin', adminRoutes);

// Функція запуску всього бекенду
const startServer = async () => {
  try {
    // 1. Підключаємось до бази даних
    await connectDB();

    // 2. Ініціалізуємо Telegram-бота
    initBot();

    // 3. Запускаємо HTTP сервер Express
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`🚀 Сервер Express працює на порту ${PORT}`);
    });
  } catch (error) {
    console.error('❌ Помилка під час запуску сервера:', error);
  }
};

// Запуск
startServer();