import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LessonService, AdminService } from '../../services/api';
import Button from '../../components/Button';
import AnimatedPage from '../../components/AnimatedPage';

const ManageContent = () => {
  const navigate = useNavigate();
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  // Функція для завантаження контенту (уроки разом зі словами)
  const fetchContent = () => {
    setLoading(true);
    LessonService.getAll().then(res => {
      // Щоб отримати слова для кожного уроку, доведеться зробити запити по ID
      // У реальному продакшені краще зробити окремий ендпоінт getAllLessonsWithWords
      Promise.all(res.data.map(l => LessonService.getById(l._id)))
        .then(lessonsWithWords => {
          setLessons(lessonsWithWords.map(res => res.data));
          setLoading(false);
        });
    });
  };

  useEffect(() => {
    // Відкладаємо перший виклик у макротаску, щоб розірвати синхронний ланцюжок
    setTimeout(() => {
      fetchContent();
    }, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- ЛОГІКА УРОКІВ ---
  const handleDeleteLesson = async (id, title) => {
    // Використовуємо нативний попап підтвердження Телеграму
    window.Telegram?.WebApp?.showConfirm(`Видалити урок "${title}" ТА ВСІ його слова?`, async (agreed) => {
      if (agreed) {
        try {
          await AdminService.deleteLesson(id);
          fetchContent(); // Оновлюємо список
          window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('success');
        } catch (error) {
          console.error(error);
          window.Telegram?.WebApp?.showAlert('Помилка видалення');
        }
      }
    });
  };

  const handleEditLesson = async (lesson) => {
    // Для простоти використовуємо стандартний prompt. 
    // Можна замінити на власну форму (як в AddWord.jsx)
    const newTitle = prompt('Нова назва уроку:', lesson.title);
    if (!newTitle) return;

    try {
      await AdminService.updateLesson(lesson._id, { ...lesson, title: newTitle });
      fetchContent();
    } catch (error) {
      console.error(error);
      alert('Помилка оновлення');
    }
  };

  const handleEditWord = async (word) => {
    // Почергово запитуємо нові дані. Якщо натиснуто "Скасувати" — виходимо
    const newOriginal = prompt('Оригінал:', word.original);
    if (newOriginal === null) return;

    const newTranslation = prompt('Переклад:', word.translation);
    if (newTranslation === null) return;

    try {
      await AdminService.updateWord(word._id, {
        ...word,
        original: newOriginal,
        translation: newTranslation
      });
      
      fetchContent(); // Оновлюємо список на екрані
      window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('success');
    } catch (error) {
      console.error(error);
      window.Telegram?.WebApp?.showAlert('Помилка при оновленні слова');
    }
  };

  // --- ЛОГІКА СЛІВ ---
  const handleDeleteWord = async (lessonId, wordId, original) => {
    window.Telegram?.WebApp?.showConfirm(`Видалити слово "${original}"?`, async (agreed) => {
      if (agreed) {
        try {
          await AdminService.deleteWord(lessonId, wordId);
          fetchContent();
        } catch (error) {
          console.error(error);
          alert('Помилка видалення');
        }
      }
    });
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>⏳ Завантаження...</div>;

  return (
    <AnimatedPage>
      <h2>⚙️ Управління контентом</h2>
      <p style={{ color: 'var(--tg-theme-hint-color, #999)', marginBottom: '20px' }}>Редагування та видалення уроків і слів.</p>

      {lessons.map(lesson => (
        <div key={lesson._id} style={{ 
          marginBottom: '20px', padding: '15px', borderRadius: '12px',
          backgroundColor: 'var(--tg-theme-secondary-bg-color, #f0f0f0)' 
        }}>
          {/* ХЕДЕР УРОКУ */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h3 style={{ margin: 0 }}>{lesson.title}</h3>
            <div>
              <span onClick={() => handleEditLesson(lesson)} style={{ fontSize: '20px', cursor: 'pointer', marginRight: '15px' }}>✏️</span>
              <span onClick={() => handleDeleteLesson(lesson._id, lesson.title)} style={{ fontSize: '20px', cursor: 'pointer' }}>🗑️</span>
            </div>
          </div>
          
          <hr style={{ border: 'none', borderTop: '1px solid #ccc' }} />

          {/* СПИСОК СЛІВ */}
          <div style={{ marginTop: '10px', display: 'grid', gap: '10px' }}>
            {lesson.words?.length === 0 ? <span style={{fontSize: '12px'}}>Немає слів</span> : null}
            
            {lesson.words?.map(word => (
            <div key={word._id} style={{
                display: 'flex', justifyContent: 'space-between', padding: '10px',
                backgroundColor: 'var(--tg-theme-bg-color, #fff)', borderRadius: '8px',
                alignItems: 'center'
            }}>
                <div style={{ flex: 1 }}>
                <strong>{word.original}</strong> - {word.translation}
                </div>
                
                <div style={{ display: 'flex', gap: '15px', marginLeft: '10px' }}>
                {/* Кнопка редагування */}
                <span 
                    onClick={() => handleEditWord(word)} 
                    style={{ cursor: 'pointer', fontSize: '16px' }}
                >
                    ✏️
                </span>
                
                {/* Кнопка видалення */}
                <span 
                    onClick={() => handleDeleteWord(lesson._id, word._id, word.original)} 
                    style={{ cursor: 'pointer', color: '#e53935', fontSize: '16px', fontWeight: 'bold' }}
                >
                    ✕
                </span>
                </div>
            </div>
            ))}
          </div>
        </div>
      ))}

      <Button variant="danger" style={{ marginTop: '20px' }} onClick={() => navigate('/admin')}>
        ⬅ Назад в Адмінку
      </Button>
    </AnimatedPage>
  );
};

export default ManageContent;