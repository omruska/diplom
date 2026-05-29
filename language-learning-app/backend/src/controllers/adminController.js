// src/controllers/adminController.js

const Lesson = require('../models/Lesson');
const Word = require('../models/Word');
const User = require('../models/User');

// Отримати всіх користувачів
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-__v').sort({ xp: -1 }).limit(50); // Сортуємо від найуспішніших
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: 'Помилка' });
  }
};

// Отримати статистику
exports.getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalLessons = await Lesson.countDocuments();
    
    // Рахуємо сумарний XP всіх користувачів
    const users = await User.find();
    const totalXPEarned = users.reduce((acc, curr) => acc + curr.xp, 0);

    res.status(200).json({ totalUsers, totalLessons, totalXPEarned });
  } catch (error) {
    res.status(500).json({ message: 'Помилка' });
  }
};

// Створення нового уроку
exports.createLesson = async (req, res) => {
  try {
    const { title, description, difficulty } = req.body;
    if (!title) {
      return res.status(400).json({ message: 'Назва уроку обов\'язкова' });
    }
    const newLesson = new Lesson({ title, description, difficulty });
    await newLesson.save();
    
    res.status(201).json({ message: 'Урок створено успішно', lesson: newLesson });
  } catch (error) {
    res.status(500).json({ message: 'Помилка створення уроку' });
  }
};

// Додавання слова та миттєва прив'язка його до уроку
exports.addWordToLesson = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const { original, translation, transcription, example } = req.body;

    // 1. Створюємо слово
    const newWord = new Word({ original, translation, transcription, example });
    await newWord.save();

    // 2. Додаємо ID слова в масив уроку
    await Lesson.findByIdAndUpdate(lessonId, {
      $push: { words: newWord._id }
    });

    res.status(201).json({ message: 'Слово додано до уроку', word: newWord });
  } catch (error) {
    res.status(500).json({ message: 'Помилка додавання слова' });
  }
};

// 1. Оновлення уроку
exports.updateLesson = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, difficulty } = req.body;
    
    const updatedLesson = await Lesson.findByIdAndUpdate(
      id, 
      { title, description, difficulty }, 
      { new: true } // Повертає оновлений об'єкт
    );
    res.status(200).json({ message: 'Урок оновлено', lesson: updatedLesson });
  } catch (error) {
    res.status(500).json({ message: 'Помилка оновлення уроку' });
  }
};

// 2. Видалення уроку (Каскадне: видаляє і сам урок, і всі його слова)
exports.deleteLesson = async (req, res) => {
  try {
    const { id } = req.params;
    const lesson = await Lesson.findById(id);
    
    if (!lesson) return res.status(404).json({ message: 'Урок не знайдено' });

    // Видаляємо всі слова, чиї ID є в масиві words цього уроку
    if (lesson.words && lesson.words.length > 0) {
      await Word.deleteMany({ _id: { $in: lesson.words } });
    }
    
    // Видаляємо сам урок
    await Lesson.findByIdAndDelete(id);

    res.status(200).json({ message: 'Урок та його слова видалено' });
  } catch (error) {
    res.status(500).json({ message: 'Помилка видалення уроку' });
  }
};

// 3. Оновлення конкретного слова
exports.updateWord = async (req, res) => {
  try {
    const { wordId } = req.params;
    const { original, translation, transcription, example } = req.body;
    
    const updatedWord = await Word.findByIdAndUpdate(
      wordId, 
      { original, translation, transcription, example }, 
      { new: true }
    );
    res.status(200).json({ message: 'Слово оновлено', word: updatedWord });
  } catch (error) {
    res.status(500).json({ message: 'Помилка оновлення слова' });
  }
};

// 4. Видалення слова
exports.deleteWord = async (req, res) => {
  try {
    const { lessonId, wordId } = req.params;
    
    // 1. Видаляємо саме слово
    await Word.findByIdAndDelete(wordId);
    
    // 2. Видаляємо його ID з масиву уроку
    await Lesson.findByIdAndUpdate(lessonId, {
      $pull: { words: wordId }
    });

    res.status(200).json({ message: 'Слово видалено' });
  } catch (error) {
    res.status(500).json({ message: 'Помилка видалення слова' });
  }
};