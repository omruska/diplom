// src/pages/Admin/Statistics.jsx

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminService } from '../../services/api';
import Button from '../../components/Button';
import AnimatedPage from '../../components/AnimatedPage';

const Statistics = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AdminService.getStats()
      .then((res) => {
        setStats(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Помилка завантаження статистики:', err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>⏳ Завантаження цифр...</div>;

  return (
    <AnimatedPage>
      <h2>📊 Статистика проєкту</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '20px' }}>
        
        <div style={{ 
          padding: '20px', borderRadius: '12px', textAlign: 'center',
          backgroundColor: '#e3f2fd', color: '#1976d2' 
        }}>
          <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{stats?.totalUsers || 0}</div>
          <div style={{ fontSize: '14px' }}>Всього учнів</div>
        </div>

        <div style={{ 
          padding: '20px', borderRadius: '12px', textAlign: 'center',
          backgroundColor: '#e8f5e9', color: '#388e3c' 
        }}>
          <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{stats?.totalLessons || 0}</div>
          <div style={{ fontSize: '14px' }}>Створено уроків</div>
        </div>

        <div style={{ 
          padding: '20px', borderRadius: '12px', textAlign: 'center',
          backgroundColor: '#fff3e0', color: '#f57c00', gridColumn: '1 / -1' 
        }}>
          <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{stats?.totalXPEarned || 0}</div>
          <div style={{ fontSize: '14px' }}>Загалом зароблено XP всіма</div>
        </div>

      </div>

      <Button variant="danger" style={{ marginTop: '30px' }} onClick={() => navigate('/admin')}>
        ⬅ Назад в Адмінку
      </Button>
    </AnimatedPage>
  );
};

export default Statistics;