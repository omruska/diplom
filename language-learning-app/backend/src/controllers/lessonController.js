// src/controllers/lessonController.js

const Lesson = require('../models/Lesson');

// Отримати всі активні уроки
exports.getAllLessons = async (req, res) => {
  try {
    const lessons = await Lesson.find({ isActive: true }).select('title description difficulty');
    res.status(200).json(lessons);
  } catch (error) {
    res.status(500).json({ message: 'Помилка завантаження уроків' });
  }
};

// Отримати конкретний урок разом з усіма його словами
exports.getLessonWithWords = async (req, res) => {
  try {
    const { id } = req.params;
    const lesson = await Lesson.findById(id).populate('words');
    if (!lesson) return res.status(404).json({ message: 'Урок не знайдено' });
    
    res.status(200).json(lesson);
  } catch (error) {
    res.status(500).json({ message: 'Помилка завантаження уроку' });
  }
};