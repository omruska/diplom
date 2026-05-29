// src/models/Lesson.js

const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true }, // Наприклад: "Їжа та напої"
  description: { type: String },
  difficulty: { type: String, enum: ['A1', 'A2', 'B1', 'B2', 'C1'], default: 'A1' },
  words: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Word' }], // Зв'язок зі словами
  isActive: { type: Boolean, default: true } // Чи видно урок користувачам
}, { timestamps: true });

module.exports = mongoose.model('Lesson', lessonSchema);