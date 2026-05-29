// src/controllers/userController.js

const User = require('../models/User');
const Achievement = require('../models/Achievement');
const TestSession = require('../models/TestSession');

// Отримання профілю користувача
exports.getProfile = async (req, res) => {
  try {
    // telegramId ми будемо брати з auth-middleware пізніше
    const { telegramId } = req.user; 
    const user = await User.findOne({ telegramId }).populate('learnedWords difficultWords');
        
    if (!user) return res.status(404).json({ message: 'Користувача не знайдено' });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Помилка сервера', error });
  }
};

// Оновлення прогресу (після проходження тесту)
exports.addXp = async (req, res) => {
  try {
    const { telegramId } = req.user;
    const { 
      earnedXp, 
      firstTryWordIds = [], 
      multiTryWordIds = [], 
      totalQuestions = 0, 
      correctAnswers = 0,
      lessonId // Передаємо ID уроку з фронтенду
    } = req.body;

    const user = await User.findOne({ telegramId });
    if (!user) return res.status(404).json({ message: 'Користувача не знайдено' });

    // 1. Оновлюємо базові показники користувача
    user.xp += earnedXp;
    user.totalAnswers += totalQuestions;
    user.correctAnswers += correctAnswers;
    user.lastActive = Date.now();

    // Розподіляємо слова по масивах словника
    firstTryWordIds.forEach(id => {
      if (!user.learnedWords.includes(id)) user.learnedWords.push(id);
      user.difficultWords.pull(id);
    });

    multiTryWordIds.forEach(id => {
      if (!user.difficultWords.includes(id)) user.difficultWords.push(id);
      user.learnedWords.pull(id);
    });

    await user.save();

    // 2. ЗБЕРЕЖЕННЯ СЕСІЇ (Нова колекція №1)
    const newSession = new TestSession({
      userId: user._id,
      lessonId: lessonId || 'unknown',
      score: correctAnswers,
      totalQuestions: totalQuestions,
      earnedXp: earnedXp
    });
    await newSession.save();

    // 3. АВТОМАТИЧНА ПЕРЕВІРКА ДОСЯГНЕНЬ (Нова колекція №2)
    // Рахуємо загальну кількість пройдених тестів користувачем
    const totalTestsPassed = await TestSession.countDocuments({ userId: user._id });

    // Отримуємо ВСІ наявні досягнення в системі
    const allAchievements = await Achievement.find();

    // Фільтруємо ті досягнення, яких у користувача ще НЕМАЄ
    const unearnedAchievements = allAchievements.filter(
      ach => !user.achievements.includes(ach._id)
    );

    let earnedNewBadge = false;

    // Перевіряємо умови для кожного заблокованого досягнення
    for (const ach of unearnedAchievements) {
      let isConditionMet = false;

      if (ach.conditionType === 'xp' && user.xp >= ach.conditionValue) {
        isConditionMet = true;
      } else if (ach.conditionType === 'words_learned' && user.learnedWords.length >= ach.conditionValue) {
        isConditionMet = true;
      } else if (ach.conditionType === 'tests_passed' && totalTestsPassed >= ach.conditionValue) {
        isConditionMet = true;
      }

      // Якщо умову виконано — додаємо ID досягнення користувачу
      if (isConditionMet) {
        user.achievements.push(ach._id);
        earnedNewBadge = true;
      }
    }

    // Якщо в цьому тесті отримано нові медалі, зберігаємо користувача знову
    if (earnedNewBadge) {
      await user.save();
    }

    // Підтягуємо об'єкти для всіх пов'язаних колекцій
    await user.populate('learnedWords difficultWords achievements');

    res.status(200).json({ 
      message: 'Прогрес та історію оновлено', 
      user,
      newSession 
    });
  } catch (error) {
    console.error('Помилка збереження прогресу:', error);
    res.status(500).json({ message: 'Помилка сервера', error });
  }
};

// Тогл (додати/видалити) слова в особистому словнику
exports.toggleDictionaryWord = async (req, res) => {
  try {
    const { telegramId } = req.user;
    const { wordId } = req.body;

    const user = await User.findOne({ telegramId });
    if (!user) return res.status(404).json({ message: 'Користувача не знайдено' });

    // Перевіряємо, чи є вже це слово в масиві
    const hasWord = user.learnedWords.includes(wordId);

    if (hasWord) {
      user.learnedWords.pull(wordId); // Видаляємо, якщо є
    } else {
      user.learnedWords.push(wordId); // Додаємо, якщо немає
    }

    await user.save();
    // Підтягуємо об'єкти слів, щоб фронтенд отримав повний словник
    await user.populate('learnedWords'); 

    res.status(200).json({ message: 'Словник оновлено', user });
  } catch (error) {
    res.status(500).json({ message: 'Помилка сервера', error });
  }
};

// Отримання всіх досягнень системи
exports.getAllAchievements = async (req, res) => {
  try {
    const achievements = await Achievement.find();
    res.status(200).json(achievements);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Помилка сервера при отриманні нагород' });
  }
};