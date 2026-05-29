const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
  title: { type: String, required: true },       // Назва (напр. "Перші кроки")
  description: { type: String, required: true }, // Опис умови
  icon: { type: String, required: true },        // Піксельна іконка або емодзі (напр. "🏅")
  conditionType: { 
    type: String, 
    enum: ['xp', 'words_learned', 'tests_passed'], 
    required: true 
  }, // Тип умови для перевірки
  conditionValue: { type: Number, required: true } // Числове значення умови
}, { timestamps: true });

module.exports = mongoose.model('Achievement', achievementSchema);