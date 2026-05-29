// src/routes/userRoutes.js

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { tgAuth } = require('../middlewares/tgAuth');

// Всі роути користувача захищені middleware tgAuth
router.get('/profile', tgAuth, userController.getProfile);
router.post('/xp', tgAuth, userController.addXp);
router.post('/dictionary/toggle', tgAuth, userController.toggleDictionaryWord);
router.get('/achievements', tgAuth, userController.getAllAchievements);

module.exports = router;