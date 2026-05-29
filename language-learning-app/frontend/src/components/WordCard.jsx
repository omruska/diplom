import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserService } from '../services/api';

const WordCard = ({ word }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const { user, setUser } = useAuth();

  // Перевіряємо, чи є слово в словнику
  const isLearned = user?.learnedWords?.some(w => w._id === word._id);

  const handleStarClick = async (e) => {
    e.stopPropagation(); // Зупиняємо клік, щоб картка не перегорталась
    try {
      // Відправляємо запит
      const res = await UserService.toggleDictionaryWord(word._id);
      // Оновлюємо глобальний стан (зірочка миттєво змінить колір)
      setUser(res.data.user);
      
      // Вібрація Telegram для крутого UX
      window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('light');
    } catch (error) {
      console.error('Помилка словника:', error);
    }
  };

  const cardStyle = {
    width: '100%', height: '200px', perspective: '1000px',
    marginBottom: '20px', cursor: 'pointer', position: 'relative'
  };

  const innerStyle = {
    width: '100%', height: '100%', textAlign: 'center',
    transition: 'transform 0.6s', transformStyle: 'preserve-3d',
    transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
    position: 'relative'
  };

  const faceStyle = {
    width: '100%', height: '100%', position: 'absolute',
    backfaceVisibility: 'hidden', display: 'flex', flexDirection: 'column',
    justifyContent: 'center', alignItems: 'center', padding: '20px',
    borderRadius: '12px', backgroundColor: 'var(--tg-theme-secondary-bg-color, #f0f0f0)',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
  };

  const backStyle = {
    ...faceStyle, transform: 'rotateY(180deg)',
    backgroundColor: 'var(--tg-theme-bg-color, #fff)',
    border: '2px solid var(--tg-theme-button-color, #2481cc)'
  };

  // Стиль для зірочки
  const starStyle = {
    position: 'absolute', top: '15px', right: '15px',
    fontSize: '24px', cursor: 'pointer', zIndex: 10,
    color: isLearned ? '#ffc107' : '#ccc', // Жовта, якщо в словнику
    textShadow: isLearned ? '0 0 5px rgba(255,193,7,0.5)' : 'none'
  };

  return (
    <div style={cardStyle} onClick={() => setIsFlipped(!isFlipped)}>
      {/* ЗІРОЧКА (Додана поверх карток) */}
      <div style={starStyle} onClick={handleStarClick}>
        {isLearned ? '⭐' : '☆'}
      </div>

      <div style={innerStyle}>
        <div style={faceStyle}>
          <h2 style={{ fontSize: '28px' }}>{word.original}</h2>
          <p style={{ color: 'var(--tg-theme-hint-color, #999)' }}>{word.transcription}</p>
        </div>
        
        <div style={backStyle}>
          <h2 style={{ fontSize: '24px', color: 'var(--tg-theme-button-color, #2481cc)' }}>
            {word.translation}
          </h2>
          {word.example && <p style={{ fontStyle: 'italic', marginTop: '10px' }}>{word.example}</p>}
        </div>
      </div>
    </div>
  );
};

export default WordCard;