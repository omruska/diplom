const mongoose = require('mongoose');

const testSessionSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  }, // Хто проходив
  lessonId: { 
    type: String, 
    required: true 
  }, // ID уроку або рядок 'dictionary'
  score: { type: Number, required: true },          // Правильних відповідей
  totalQuestions: { type: Number, required: true }, // Всього питань в тесті
  earnedXp: { type: Number, required: true }        // Отриманий досвід
}, { timestamps: true }); // Автоматично додасть поля createdAt та updatedAt (дата сесії)

module.exports = mongoose.model('TestSession', testSessionSchema);