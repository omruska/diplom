// src/services/api.js

import axios from 'axios';

// Базовий URL нашого бекенду
const API_URL = '/api';

// Створюємо інстанс axios
const $api = axios.create({
  baseURL: API_URL,
});

// Інтерцептор запитів: автоматично додаємо Telegram initData у заголовки
$api.interceptors.request.use((config) => {
  // Беремо токен напряму з вікна Телеграму
  if (window.Telegram?.WebApp?.initData) {
    config.headers.Authorization = window.Telegram.WebApp.initData;
  }
  return config;
});

// Об'єкт для роботи з користувачем
export const UserService = {
  getProfile: () => $api.get('/users/profile'),
  // Тепер приймаємо об'єкт з балами та масивом слів
  updateProgress: (data) => $api.post('/users/xp', data),
  toggleDictionaryWord: (wordId) => $api.post('/users/dictionary/toggle', { wordId }),
  getAchievements: () => $api.get('/users/achievements'),
};

// Об'єкт для роботи з уроками
export const LessonService = {
  getAll: () => $api.get('/lessons'),
  getById: (id) => $api.get(`/lessons/${id}`),
};

// Об'єкт для роботи адміністратора
export const AdminService = {
  createLesson: (data) => $api.post('/admin/lessons', data),
  addWord: (lessonId, wordData) => $api.post(`/admin/lessons/${lessonId}/words`, wordData),
  // ДОДАЙТЕ ЦІ ДВА РЯДКИ:
  getUsers: () => $api.get('/admin/users'),
  getStats: () => $api.get('/admin/stats'),
  updateLesson: (id, data) => $api.put(`/admin/lessons/${id}`, data),
  deleteLesson: (id) => $api.delete(`/admin/lessons/${id}`),
  updateWord: (wordId, data) => $api.put(`/admin/words/${wordId}`, data),
  deleteWord: (lessonId, wordId) => $api.delete(`/admin/lessons/${lessonId}/words/${wordId}`),
};



export default $api;