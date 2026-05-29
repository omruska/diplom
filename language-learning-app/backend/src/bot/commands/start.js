// src/bot/commands/start.js

const User = require('../../models/User');
const { getWebAppKeyboard } = require('../keyboards');

const startCommand = async (ctx) => {
  try {
    const tgUser = ctx.from;

    // Перевіряємо, чи є користувач в базі
    let user = await User.findOne({ telegramId: tgUser.id.toString() });

    // Якщо немає — створюємо
    if (!user) {
      user = new User({
        telegramId: tgUser.id.toString(),
        username: tgUser.username || '',
        firstName: tgUser.first_name || '',
        // Перший користувач може стати адміном вручну через БД, інші за замовчуванням 'user'
      });
      await user.save();
    }

    // Відправляємо привітання і кнопку
    await ctx.reply(
      `Привіт, ${tgUser.first_name}! 👋\n\nЯ допоможу тобі вивчити іноземну мову.\nТисни кнопку нижче, щоб відкрити застосунок і почати навчання!`,
      getWebAppKeyboard()
    );
  } catch (error) {
    console.error('Помилка в startCommand:', error);
    ctx.reply('Сталася помилка. Спробуйте пізніше.');
  }
};

module.exports = startCommand;