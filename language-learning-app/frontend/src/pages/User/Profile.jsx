import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTelegram } from '../../hooks/useTelegram';
import { UserService } from '../../services/api';
import Button from '../../components/Button';
import AnimatedPage from '../../components/AnimatedPage';

const Profile = () => {
  const { user } = useAuth();
  const { user: tgUser, onClose } = useTelegram();
  const [allAchievements, setAllAchievements] = useState([]);

  // Завантажуємо всі наявні в базі досягнення
  useEffect(() => {
    UserService.getAchievements()
      .then(res => setAllAchievements(res.data))
      .catch(err => console.error('Помилка завантаження нагород:', err));
  }, []);

  // Рахуємо точність
  const accuracy = user?.totalAnswers > 0 
    ? Math.round((user.correctAnswers / user.totalAnswers) * 100) 
    : 0;

  return (
    <AnimatedPage>
      <div>
        <h1 style={{ textAlign: 'center', marginBottom: '25px' }}>👤 Профіль</h1>

        {/* Секція Аватара */}
        <div style={{ 
          display: 'flex', alignItems: 'center', gap: '15px', 
          padding: '20px', backgroundColor: 'var(--tg-theme-secondary-bg-color, #f0f0f0)', 
          borderRadius: '16px', marginBottom: '20px' 
        }}>
          <div style={{
            width: '60px', height: '60px', borderRadius: '50%',
            backgroundColor: 'var(--tg-theme-button-color, #2481cc)',
            color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '24px', fontWeight: 'bold'
          }}>
            {tgUser?.first_name?.charAt(0) || 'U'}
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '20px' }}>{tgUser?.first_name}</h2>
            <p style={{ margin: 0, color: 'var(--tg-theme-hint-color, #999)', fontSize: '14px' }}>
              {tgUser?.username ? `@${tgUser.username}` : `ID: ${tgUser?.id || '—'}`}
            </p>
          </div>
        </div>

        {/* СІТКА СТАТИСТИКИ 2х2 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '25px' }}>
          <div style={statCardStyle('#e3f2fd', '#1976d2')}>
            <h3 style={statValueStyle}>⭐ {user?.xp || 0}</h3>
            <span style={statLabelStyle}>Досвід (XP)</span>
          </div>
          
          <div style={statCardStyle('#fff3e0', '#f57c00')}>
            <h3 style={statValueStyle}>🔥 {user?.streak || 0}</h3>
            <span style={statLabelStyle}>Днів поспіль</span>
          </div>

          <div style={statCardStyle('#e8f5e9', '#388e3c')}>
            <h3 style={statValueStyle}>📖 {user?.learnedWords?.length || 0}</h3>
            <span style={statLabelStyle}>Слів вивчено</span>
          </div>

          <div style={statCardStyle('#f3e5f5', '#7b1fa2')}>
            <h3 style={statValueStyle}>🎯 {accuracy}%</h3>
            <span style={statLabelStyle}>Точність</span>
          </div>
        </div>

        {/* --- НОВА СЕКЦІЯ: СПИСОК ДОСЯГНЕНЬ --- */}
        <div style={{ 
          backgroundColor: 'var(--tg-theme-secondary-bg-color, #f0f0f0)', 
          padding: '20px', borderRadius: '16px', marginBottom: '25px' 
        }}>
          <h3 style={{ margin: '0 0 15px 0', textAlign: 'left', fontSize: '18px' }}>🏆 Мої досягнення</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {allAchievements.map((ach) => {
              // Перевіряємо, чи є ID цього досягнення в масиві користувача
              const isEarned = user?.achievements?.some(a => a._id === ach._id || a === ach._id);

              return (
                <div key={ach._id} style={{
                  display: 'flex', alignItems: 'center', gap: '15px',
                  padding: '12px', borderRadius: '12px',
                  backgroundColor: 'var(--tg-theme-bg-color, #fff)',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  // Якщо не досягнуто — робимо картку трохи прозорішою
                  opacity: isEarned ? 1 : 0.6 
                }}>
                  {/* ІКОНКА (ЕМОДЗІ) */}
                  <div style={{
                    fontSize: '32px',
                    width: '50px',
                    height: '50px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isEarned ? 'var(--tg-theme-secondary-bg-color, #f5f5f5)' : '#e0e0e0',
                    borderRadius: '10px',
                    // КРИТИЧНИЙ РЯДОК: якщо не вивчено — знебарвлюємо в сірий колір
                    filter: isEarned ? 'none' : 'grayscale(100%)'
                  }}>
                    {ach.icon}
                  </div>

                  {/* ТЕКСТОВА ІНФОРМАЦІЯ */}
                  <div style={{ textAlign: 'left', flex: 1 }}>
                    <h4 style={{ margin: 0, fontSize: '15px', color: isEarned ? 'var(--tg-theme-text-color, #000)' : '#777' }}>
                      {ach.title} {isEarned ? '✅' : '🔒'}
                    </h4>
                    <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: 'var(--tg-theme-hint-color, #999)' }}>
                      {ach.description}
                    </p>
                  </div>
                </div>
              );
            })}

            {allAchievements.length === 0 && (
              <span style={{ fontSize: '14px', color: '#999' }}>⏳ Завантаження нагород...</span>
            )}
          </div>
        </div>

        <Button onClick={onClose} variant="danger">
          🚪 Закрити застосунок
        </Button>
      </div>
    </AnimatedPage>
  );
};

// Допоміжні стилі
const statCardStyle = (bgColor, textColor) => ({
  padding: '15px',
  textAlign: 'center',
  backgroundColor: bgColor,
  borderRadius: '14px',
  color: textColor,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
});

const statValueStyle = { margin: 0, fontSize: '22px', fontWeight: 'bold' };
const statLabelStyle = { fontSize: '12px', marginTop: '4px', opacity: 0.8 };

export default Profile;