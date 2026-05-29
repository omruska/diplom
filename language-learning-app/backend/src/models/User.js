// src/models/User.js

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  telegramId: { type: String, required: true, unique: true },
  username: { type: String },
  firstName: { type: String },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  xp: { type: Number, default: 0 },
  streak: { type: Number, default: 0 },
  
  // Слова, вивчені з першого разу
  learnedWords: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Word' }], 
  // Слова, пройдені з 2-го або більше разу
  difficultWords: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Word' }], 
  
  totalAnswers: { type: Number, default: 0 },
  correctAnswers: { type: Number, default: 0 },
  achievements: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Achievement' 
  }],
  lastActive: { type: Date, default: Date.now }

}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);