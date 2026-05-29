// src/pages/Admin/Users.jsx

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminService } from '../../services/api';
import Button from '../../components/Button';
import AnimatedPage from '../../components/AnimatedPage';

const Users = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Отримуємо список всіх користувачів з бекенду
    AdminService.getUsers()
      .then((res) => {
        setUsers(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Помилка завантаження користувачів:', err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div style={{ textAlign: 'center', marginTop: '50px' }}>⏳ Завантаження бази...</div>;

  return (
    <AnimatedPage>
      <h2>👥 Користувачі ({users.length})</h2>
      <p style={{ color: 'var(--tg-theme-hint-color, #999)', marginBottom: '20px' }}>
        Список усіх учнів у застосунку
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {users.map((u) => (
          <div key={u._id} style={{
            padding: '15px', borderRadius: '10px',
            backgroundColor: 'var(--tg-theme-secondary-bg-color, #f0f0f0)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center'
          }}>
            <div>
              <strong style={{ fontSize: '16px', display: 'block' }}>
                {u.firstName || 'Без імені'} {u.role === 'admin' && '👑'}
              </strong>
              <span style={{ fontSize: '12px', color: 'var(--tg-theme-hint-color, #999)' }}>
                @{u.username || u.telegramId}
              </span>
            </div>
            
            <div style={{ textAlign: 'right' }}>
              <div style={{ color: '#4caf50', fontWeight: 'bold' }}>{u.xp} XP</div>
              <div style={{ fontSize: '12px' }}>🔥 {u.streak} днів</div>
            </div>
          </div>
        ))}
      </div>

      <Button variant="danger" style={{ marginTop: '20px' }} onClick={() => navigate('/admin')}>
        ⬅ Назад в Адмінку
      </Button>
    </AnimatedPage>
  );
};

export default Users;