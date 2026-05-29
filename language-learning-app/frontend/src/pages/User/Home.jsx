// src/pages/User/Home.jsx

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LessonService } from '../../services/api';
import Button from '../../components/Button';
import AnimatedPage from '../../components/AnimatedPage';

const Home = () => {
  const [lessons, setLessons] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Тепер використовуємо наш сервіс замість прямого axios
    LessonService.getAll()
      .then(response => setLessons(response.data))
      .catch(error => console.error("Помилка завантаження уроків:", error));
  }, []);

  return (
    <AnimatedPage>
      <h1>📚 Мої уроки</h1>
      <p style={{ color: 'var(--tg-theme-hint-color, #999)' }}>Оберіть тему для вивчення:</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>
        {lessons.length === 0 ? <p>Немає доступних уроків.</p> : lessons.map((lesson) => (
          <div key={lesson._id} style={{ 
            padding: '15px', 
            borderRadius: '10px', 
            backgroundColor: 'var(--tg-theme-secondary-bg-color, #f0f0f0)' 
          }}>
            <h3>{lesson.title}</h3>
            <p>{lesson.description}</p>
            <span style={{ fontSize: '12px', fontWeight: 'bold' }}>Рівень: {lesson.difficulty}</span>
            <Button 
              style={{ marginTop: '10px' }} 
              onClick={() => navigate(`/lesson/${lesson._id}`)}
            >
              Вчити слова
            </Button>
          </div>
        ))}
      </div>
    </AnimatedPage>
  );
};

export default Home;