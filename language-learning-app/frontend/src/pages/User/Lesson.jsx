// src/pages/User/Lesson.jsx

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { LessonService } from '../../services/api';
import WordCard from '../../components/WordCard';
import Button from '../../components/Button';
import AnimatedPage from '../../components/AnimatedPage';

const Lesson = () => {
  const { id } = useParams(); // Беремо ID уроку з URL
  const navigate = useNavigate();
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Отримуємо дані уроку та його слова з бекенду
    LessonService.getById(id)
      .then((res) => {
        setLesson(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Помилка завантаження уроку:', err);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>⏳ Завантаження уроку...</div>;
  if (!lesson) return <div style={{ textAlign: 'center', marginTop: '50px' }}>Урок не знайдено 😢</div>;

  return (
    <AnimatedPage>
      <h1>{lesson.title}</h1>
      <p style={{ color: 'var(--tg-theme-hint-color, #999)', marginBottom: '20px' }}>
        {lesson.description}
      </p>

      {/* Рендеримо картки для кожного слова */}
      <div>
        {lesson.words.map((word) => (
          <WordCard key={word._id} word={word} />
        ))}
      </div>

      <div style={{ marginTop: '30px', display: 'flex', gap: '10px', flexDirection: 'column' }}>
        <Button 
          variant="primary" 
          onClick={() => navigate(`/test/${lesson._id}`)}
          style={{ backgroundColor: '#4caf50' }} // Зелена кнопка для тесту
        >
          📝 Пройти тест
        </Button>
        <Button onClick={() => navigate(-1)} variant="danger">
          ⬅ Повернутися назад
        </Button>
      </div>
    </AnimatedPage>
  );
};

export default Lesson;