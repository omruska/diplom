// src/routes/adminRoutes.js

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { tgAuth, isAdmin } = require('../middlewares/tgAuth');

// Тут ми додаємо ДВА захисти: авторизація Telegram + перевірка на адміна
router.get('/users', tgAuth, isAdmin, adminController.getAllUsers);
router.get('/stats', tgAuth, isAdmin, adminController.getStats);
router.post('/lessons', tgAuth, isAdmin, adminController.createLesson);
router.post('/lessons/:lessonId/words', tgAuth, isAdmin, adminController.addWordToLesson);
// Додайте ці рядки в кінець файлу, перед module.exports = router;

router.put('/lessons/:id', tgAuth, isAdmin, adminController.updateLesson);
router.delete('/lessons/:id', tgAuth, isAdmin, adminController.deleteLesson);

router.put('/words/:wordId', tgAuth, isAdmin, adminController.updateWord);
// Передаємо і lessonId, і wordId, щоб витягти слово з масиву уроку
router.delete('/lessons/:lessonId/words/:wordId', tgAuth, isAdmin, adminController.deleteWord);

module.exports = router;