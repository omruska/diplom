import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/Button';
import AnimatedPage from '../../components/AnimatedPage';

const Dictionary = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Стейт для активної вкладки: 'learned' (з 1-го разу) або 'difficult' (з 2+ разу)
  const [activeTab, setActiveTab] = useState('learned');

  const learnedWords = user?.learnedWords || [];
  const difficultWords = user?.difficultWords || [];

  // Обираємо масив залежно від активної вкладки
  const currentWords = activeTab === 'learned' ? learnedWords : difficultWords;

  const tabButtonStyle = (isActive) => ({
    flex: 1,
    padding: '10px',
    fontSize: '14px',
    fontWeight: 'bold',
    border: 'none',
    borderBottom: isActive ? '3px solid var(--tg-theme-button-color, #2481cc)' : '3px solid transparent',
    backgroundColor: 'transparent',
    color: isActive ? 'var(--tg-theme-button-color, #2481cc)' : 'var(--tg-theme-hint-color, #999)',
    cursor: 'pointer',
    transition: 'all 0.2s'
  });

  return (
    <AnimatedPage>
      <h1>📖 Мій словник</h1>
      <p style={{ color: 'var(--tg-theme-hint-color, #999)', marginBottom: '15px' }}>
        Усього пройдені слова: {learnedWords.length + difficultWords.length}
      </p>

      {/* Кнопка повторення загального словника */}
      {(learnedWords.length > 0 || difficultWords.length > 0) && (
        <Button 
          style={{ backgroundColor: '#9c27b0', marginBottom: '20px' }} 
          onClick={() => navigate('/test/dictionary')}
        >
          🧠 Повторити вивчені слова
        </Button>
      )}

      {/* НАВІГАЦІЯ ВКЛАДОК */}
      <div style={{ display: 'flex', borderBottom: '1px solid #ccc', marginBottom: '20px' }}>
        <button 
          style={tabButtonStyle(activeTab === 'learned')} 
          onClick={() => setActiveTab('learned')}
        >
          🟢 Вивчені слова ({learnedWords.length})
        </button>
        <button 
          style={tabButtonStyle(activeTab === 'difficult')} 
          onClick={() => setActiveTab('difficult')}
        >
          🟡 Не вивчені слова ({difficultWords.length})
        </button>
      </div>

      {/* ВІДОБРАЖЕННЯ СПИСКУ */}
      {currentWords.length === 0 ? (
        <div style={{ 
          textAlign: 'center', marginTop: '20px', padding: '20px', 
          backgroundColor: 'var(--tg-theme-secondary-bg-color, #f0f0f0)', borderRadius: '10px' 
        }}>
          <p>Цей список поки порожній.</p>
          <p style={{ fontSize: '13px', color: '#777' }}>
            {activeTab === 'learned' 
              ? 'Сюди потраплять слова, пройдені в тестах без жодної помилки!' 
              : 'Сюди потрапляють слова, де ви помилилися під час тесту.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {currentWords.map((word) => (
            <div key={word._id} style={{ 
              display: 'flex', justifyContent: 'space-between', padding: '15px', 
              borderRadius: '8px', backgroundColor: 'var(--tg-theme-bg-color, #fff)', 
              border: '1px solid var(--tg-theme-hint-color, #ccc)' 
            }}>
              <strong style={{ fontSize: '18px' }}>{word.original}</strong>
              <span style={{ color: 'var(--tg-theme-link-color, #2481cc)' }}>{word.translation}</span>
            </div>
          ))}
        </div>
      )}
    </AnimatedPage>
  );
};

export default Dictionary;