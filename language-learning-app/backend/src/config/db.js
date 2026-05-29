// src/config/db.js

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Підключення до БД використовуючи рядок з .env
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ База даних MongoDB успішно підключена');
  } catch (error) {
    console.error('❌ Помилка підключення до MongoDB:', error.message);
    process.exit(1); // Зупинити сервер, якщо немає БД
  }
};

module.exports = connectDB;