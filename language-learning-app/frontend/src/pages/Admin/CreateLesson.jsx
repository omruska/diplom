// src/pages/Admin/CreateLesson.jsx

import { useState } from 'react';
import WebApp from '@twa-dev/sdk';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/Button';
import AnimatedPage from '../../components/AnimatedPage';

const CreateLesson = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ title: '', description: '', difficulty: 'A1' });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Імпортуйте { AdminService } зверху файлу (там де axios)
      const { AdminService } = await import('../../services/api');
      
      await AdminService.createLesson(formData);
      WebApp.showAlert?.('Урок успішно створено!'); 
      navigate('/admin');
    } catch (error) {
      console.error(error);
      WebApp.showAlert?.('Помилка створення уроку');
    }
  };

  const inputStyle = {
    width: '100%', padding: '10px', marginBottom: '15px', 
    borderRadius: '8px', border: '1px solid #ccc',
    backgroundColor: 'var(--tg-theme-bg-color, #fff)',
    color: 'var(--tg-theme-text-color, #000)'
  };

  return (
    <AnimatedPage>
      <h2>Додати урок</h2>
      <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
        
        <label>Назва теми</label>
        <input name="title" value={formData.title} onChange={handleChange} required style={inputStyle} placeholder="Напр: Їжа та напої" />

        <label>Опис</label>
        <textarea name="description" value={formData.description} onChange={handleChange} rows="3" style={inputStyle} placeholder="Короткий опис уроку"></textarea>

        <label>Складність</label>
        <select name="difficulty" value={formData.difficulty} onChange={handleChange} style={inputStyle}>
          <option value="A1">A1 (Початковий)</option>
          <option value="A2">A2 (Елементарний)</option>
          <option value="B1">B1 (Середній)</option>
        </select>

        <Button type="submit">Зберегти урок</Button>
        <Button variant="danger" style={{ marginTop: '10px' }} onClick={() => navigate(-1)}>Скасувати</Button>
      </form>
    </AnimatedPage>
  );
};

export default CreateLesson;