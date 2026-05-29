// src/middlewares/tgAuth.js

const crypto = require('crypto');
const User = require('../models/User');

// Middleware для авторизації через Telegram
const tgAuth = async (req, res, next) => {
  // Frontend має передавати initData у заголовку Authorization
  const initData = req.headers.authorization;
  
  if (!initData) {
    return res.status(401).json({ message: 'Немає даних авторизації' });
  }

  try {
    const urlParams = new URLSearchParams(initData);
    const hash = urlParams.get('hash');
    urlParams.delete('hash');
    urlParams.sort(); // Сортуємо параметри за алфавітом

    // Формуємо рядок для перевірки
    let dataCheckString = '';
    for (const [key, value] of urlParams.entries()) {
      dataCheckString += `${key}=${value}\n`;
    }
    dataCheckString = dataCheckString.slice(0, -1); // Видаляємо останній \n

    // Генеруємо секретний ключ з BOT_TOKEN
    const secretKey = crypto.createHmac('sha256', 'WebAppData').update(process.env.BOT_TOKEN).digest();
    
    // Хешуємо рядок і порівнюємо з отриманим hash
    const calculatedHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

    if (calculatedHash !== hash) {
      return res.status(403).json({ message: 'Недійсний підпис Telegram' });
    }

    // Якщо підпис вірний, дістаємо дані користувача
    const userStr = urlParams.get('user');
    const tgUser = JSON.parse(userStr);

    // Знаходимо користувача в нашій БД, щоб отримати його поточну роль
    const dbUser = await User.findOne({ telegramId: tgUser.id.toString() });
    
    console.log("Авторизація користувача:", dbUser);

    if (!dbUser) {
      return res.status(404).json({ message: 'Користувача не знайдено в базі' });
    }

    // Зберігаємо дані користувача у об'єкті запиту для використання в контролерах
    req.user = {
      telegramId: dbUser.telegramId,
      role: dbUser.role
    };

    next(); // Переходимо до наступної функції (контролера)
  } catch (error) {
    console.error('Помилка авторизації:', error);
    return res.status(403).json({ message: 'Помилка авторизації' });
  }
};

// Middleware для перевірки прав адміністратора
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Доступ заборонено: Тільки для адміністраторів' });
  }
};

module.exports = { tgAuth, isAdmin };