// src/models/Word.js

const mongoose = require('mongoose');

const wordSchema = new mongoose.Schema({
  original: { type: String, required: true }, // Наприклад: "Apple"
  translation: { type: String, required: true }, // Наприклад: "Яблуко"
  transcription: { type: String }, // Наприклад: "[ˈæpl]"
  example: { type: String } // Наприклад: "I eat an apple every day."
}, { timestamps: true });

module.exports = mongoose.model('Word', wordSchema);