// src/pages/Admin/AddWord.jsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LessonService, AdminService } from '../../services/api';
import Button from '../../components/Button';
import AnimatedPage from '../../components/AnimatedPage';

const AddWord = () => {
  const navigate = useNavigate();
  const [lessons, setLessons] = useState([]);
  const [formData, setFormData] = useState({
    lessonId: '',
    original: '',
    translation: '',
    transcription: '',
    example: ''
  });

  // Завантажуємо список доступних уроків
  useEffect(() => {
    LessonService.getAll()
      .then(res => {
        setLessons(res.data);
        // За замовчуванням обираємо перший урок зі списку
        if (res.data.length > 0) {
          setFormData(prev => ({ ...prev, lessonId: res.data[0]._id }));
        }
      })
      .catch(err => console.error("Помилка завантаження уроків:", err));
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Відокремлюємо lessonId від інших даних слова
      const { lessonId, ...wordData } = formData;
      
      // Відправляємо запит на бекенд
      await AdminService.addWord(lessonId, wordData);
      
      window.Telegram?.WebApp?.showAlert?.('✅ Слово успішно додано!');
      
      // Очищаємо поля форми (крім обраного уроку), щоб швидко додати наступне слово
      setFormData(prev => ({
        ...prev,
        original: '',
        translation: '',
        transcription: '',
        example: ''
      }));
    } catch (error) {
      console.error(error);
      window.Telegram?.WebApp?.showAlert?.('❌ Помилка: ' + (error.response?.data?.message || error.message));
    }
  };

  const inputStyle = {
    width: '100%', padding: '10px', marginBottom: '15px', 
    borderRadius: '8px', border: '1px solid #ccc',
    backgroundColor: 'var(--tg-theme-bg-color, #fff)',
    color: 'var(--tg-theme-text-color, #000)'
  };

  if (lessons.length === 0) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <h2>Спочатку створіть урок!</h2>
        <Button onClick={() => navigate('/admin/create-lesson')}>Створити урок</Button>
      </div>
    );
  }

  return (
    <AnimatedPage>
      <h2>✏️ Додати слово</h2>
      <p style={{ color: 'var(--tg-theme-hint-color, #999)' }}>Наповніть урок новими картками</p>

      <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
        <label style={{ fontWeight: 'bold' }}>Оберіть урок</label>
        <select name="lessonId" value={formData.lessonId} onChange={handleChange} style={inputStyle}>
          {lessons.map(l => (
            <option key={l._id} value={l._id}>{l.title}</option>
          ))}
        </select>

        <label style={{ fontWeight: 'bold' }}>Оригінал (напр. Apple)</label>
        <input name="original" value={formData.original} onChange={handleChange} required style={inputStyle} />

        <label style={{ fontWeight: 'bold' }}>Переклад (напр. Яблуко)</label>
        <input name="translation" value={formData.translation} onChange={handleChange} required style={inputStyle} />

        <label style={{ fontWeight: 'bold' }}>Транскрипція (опціонально)</label>
        <input name="transcription" value={formData.transcription} onChange={handleChange} style={inputStyle} placeholder="[ˈæpl]" />

        <label style={{ fontWeight: 'bold' }}>Приклад речення (опціонально)</label>
        <textarea name="example" value={formData.example} onChange={handleChange} rows="2" style={inputStyle} placeholder="I eat an apple."></textarea>

        <Button variant="primary" type="submit" style={{ backgroundColor: '#4caf50' }}>➕ Зберегти слово</Button>
        <Button variant="danger" style={{ marginTop: '10px' }} onClick={() => navigate('/admin')}>⬅ Повернутися</Button>
      </form>
    </AnimatedPage>
  );
};

export default AddWord;