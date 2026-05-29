// src/routes/lessonRoutes.js

const express = require('express');
const router = express.Router();
const lessonController = require('../controllers/lessonController');
const { tgAuth } = require('../middlewares/tgAuth');

// Отримання уроків доступне всім авторизованим в Telegram
router.get('/', tgAuth, lessonController.getAllLessons);
router.get('/:id', tgAuth, lessonController.getLessonWithWords);

module.exports = router;