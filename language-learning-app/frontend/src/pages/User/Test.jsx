import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { LessonService, UserService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/Button';
import AnimatedPage from '../../components/AnimatedPage';

const QUESTION_TYPES = ['choice', 'input', 'scramble'];

const Test = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  
  const [words, setWords] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [initialCount, setInitialCount] = useState(0); 
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const [questionType, setQuestionType] = useState('choice');
  const [options, setOptions] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [scrambleLetters, setScrambleLetters] = useState([]);

  const [failedWordIds, setFailedWordIds] = useState([]);

  // --- НОВИЙ СТАН ДЛЯ ПАНЕЛІ ЗВОРОТНОГО ЗВ'ЯЗКУ ---
  // feedback може бути: null, { status: 'success' }, або { status: 'error', targetWord, correctText, word }
  const [feedback, setFeedback] = useState(null);

  const setupQuestion = (allWords, index) => {
    if (allWords.length === 0 || index >= allWords.length) return;
    
    const currentWord = allWords[index];
    const randomType = QUESTION_TYPES[Math.floor(Math.random() * QUESTION_TYPES.length)];
    setQuestionType(randomType);
    setInputValue('');

    if (randomType === 'choice') {
      let optionsArray = [currentWord.translation];
      const otherWords = allWords.filter((_, idx) => idx !== index);
      otherWords.slice(0, 3).forEach(w => optionsArray.push(w.translation));
      setOptions(optionsArray.sort(() => Math.random() - 0.5));
    } 
    else if (randomType === 'scramble') {
      const letters = currentWord.original.toLowerCase().split('').sort(() => Math.random() - 0.5);
      setScrambleLetters(letters);
    }
  };

  useEffect(() => {
    if (id === 'dictionary') {
      const dictWords = [...(user?.learnedWords || []), ...(user?.difficultWords || [])];
      
      if (dictWords.length === 0) {
        window.Telegram?.WebApp?.showAlert('Ваш словник порожній!');
        navigate('/dictionary');
        return;
      }
      
      setTimeout(() => {
        const shuffledDict = dictWords.sort(() => 0.5 - Math.random()).slice(0, 10);
        setWords(shuffledDict);
        setInitialCount(shuffledDict.length);
        setupQuestion(shuffledDict, 0);
      }, 0);
      
    } else {
      LessonService.getById(id).then((res) => {
        const lessonWords = res.data.words;
        setWords(lessonWords);
        setInitialCount(lessonWords.length);
        setupQuestion(lessonWords, 0);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, navigate]);

  const processTestCompletion = (currentWordsList, currentFailedIds) => {
      const uniqueWordIds = [...new Set(currentWordsList.map(w => w._id))];
      const firstTryIds = uniqueWordIds.filter(wId => !currentFailedIds.includes(wId));
      finishTest(firstTryIds.length, firstTryIds, currentFailedIds);
  };

  // Функція для переходу до наступного кроку
  const proceed = (isCorrect, word) => {
      const nextIndex = currentIndex + 1;
      let updatedWords = [...words];
      let updatedFailedIds = [...failedWordIds];

      if (!isCorrect) {
          if (!updatedFailedIds.includes(word._id)) {
              updatedFailedIds.push(word._id);
              setFailedWordIds(updatedFailedIds);
          }
          updatedWords.push(word);
          setWords(updatedWords);
      }

      if (nextIndex < updatedWords.length) {
          setCurrentIndex(nextIndex);
          setupQuestion(updatedWords, nextIndex);
      } else {
          processTestCompletion(updatedWords, updatedFailedIds);
      }
  };

  const submitAnswer = (userAnswer) => {
    const currentWord = words[currentIndex];
    let isCorrect = false;

    if (questionType === 'choice') {
      isCorrect = userAnswer === currentWord.translation;
    } else if (questionType === 'input' || questionType === 'scramble') {
      isCorrect = userAnswer.toLowerCase().trim() === currentWord.original.toLowerCase().trim();
    }

    if (isCorrect) {
      window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('success');
      
      if (!failedWordIds.includes(currentWord._id)) {
        setScore(prev => prev + 1);
      }

      setFeedback({ status: 'success' });

      // Успіх автоматично перемикається через 1.5 секунди
      setTimeout(() => {
          setFeedback(null);
          proceed(true, currentWord);
      }, 1500);

    } else {
      window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('error');
      
      // Динамічний текст помилки
      let targetWord = questionType === 'choice' ? currentWord.original : currentWord.translation;
      let correctText = questionType === 'choice' ? currentWord.translation : currentWord.original;

      setFeedback({ 
          status: 'error', 
          targetWord, 
          correctText, 
          word: currentWord 
      });
    }
  };

  const handleContinueAfterError = () => {
      const wordToProcess = feedback.word;
      setFeedback(null);
      proceed(false, wordToProcess);
  };

  const finishTest = async (finalScore, firstTryIds, multiTryIds) => {
    setIsFinished(true);
    const earnedXp = firstTryIds.length * 10;
    
    try {
      const res = await UserService.updateProgress({
        earnedXp,
        firstTryWordIds: firstTryIds,
        multiTryWordIds: multiTryIds,
        totalQuestions: initialCount,
        correctAnswers: firstTryIds.length,
        lessonId: id
      });
      setUser(res.data.user);
    } catch (error) {
      console.error('Помилка збереження прогресу:', error);
    }
  };

  if (words.length === 0) return <div style={{ textAlign: 'center', marginTop: '50px' }}>⏳ Завантаження...</div>;

  if (isFinished) {
    return (
      <AnimatedPage>
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '32px', marginBottom: '10px' }}>🎉 Урок завершено!</h1>
          <p style={{ fontSize: '20px', color: 'var(--tg-theme-hint-color, #999)' }}>
            Результат: {score} з {initialCount}
          </p>
          <div style={{ 
            backgroundColor: '#e8f5e9', padding: '20px', borderRadius: '16px', 
            margin: '30px 0', color: '#4caf50', fontWeight: 'bold', fontSize: '32px' 
          }}>
            +{score * 10} XP
          </div>
          <Button onClick={() => navigate(id === 'dictionary' ? '/dictionary' : '/')}>
            Завершити
          </Button>
        </div>
      </AnimatedPage>
    );
  }

  const currentWord = words[currentIndex];

  return (
    <AnimatedPage>
      <div style={{ padding: '20px', textAlign: 'center', paddingBottom: '120px' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--tg-theme-hint-color, #999)', marginBottom: '15px', fontWeight: 'bold' }}>
          <span>Залишилось: {words.length - currentIndex}</span>
          <span style={{ color: 'var(--tg-theme-button-color, #2481cc)' }}>XP: {score * 10}</span>
        </div>
        
        <div style={{ padding: '40px 20px', backgroundColor: 'var(--tg-theme-secondary-bg-color, #f0f0f0)', borderRadius: '20px', marginBottom: '30px' }}>
          {questionType === 'input' || questionType === 'scramble' ? (
             <div>
               <h2 style={{ fontSize: '18px', color: 'var(--tg-theme-hint-color, #999)', margin: '0 0 10px 0' }}>Як перекладається:</h2>
               <h2 style={{ fontSize: '36px', color: 'var(--tg-theme-button-color, #2481cc)', margin: 0 }}>{currentWord.translation}</h2>
             </div>
          ) : (
            <h2 style={{ fontSize: '36px', margin: 0 }}>{currentWord.original}</h2>
          )}
        </div>

        <div style={{ display: 'grid', gap: '15px' }}>
          {questionType === 'choice' && options.map((opt, i) => (
            <Button key={i} variant="primary" onClick={() => submitAnswer(opt)} disabled={feedback !== null}>{opt}</Button>
          ))}

          {questionType === 'input' && (
            <form onSubmit={(e) => { e.preventDefault(); submitAnswer(inputValue); }}>
              <input 
                type="text" 
                value={inputValue} 
                onChange={(e) => setInputValue(e.target.value)} 
                placeholder="Введіть слово англійською" 
                disabled={feedback !== null}
                style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '2px solid var(--tg-theme-hint-color, #ccc)', fontSize: '18px', marginBottom: '15px', outline: 'none' }} 
                autoFocus 
              />
              <Button type="submit" style={{backgroundColor: '#4caf50'}} disabled={feedback !== null}>Перевірити</Button>
            </form>
          )}

          {questionType === 'scramble' && (
            <div>
              <div style={{ fontSize: '28px', letterSpacing: '8px', marginBottom: '25px', fontWeight: 'bold', color: 'var(--tg-theme-text-color, #000)' }}> 
                {scrambleLetters.join(' ')} 
              </div>
              <form onSubmit={(e) => { e.preventDefault(); submitAnswer(inputValue); }}>
                <input 
                  type="text" 
                  value={inputValue} 
                  onChange={(e) => setInputValue(e.target.value)} 
                  placeholder="Зберіть слово з літер вище" 
                  disabled={feedback !== null}
                  style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '2px solid var(--tg-theme-hint-color, #ccc)', fontSize: '18px', marginBottom: '15px', textAlign: 'center', outline: 'none' }} 
                />
                <Button type="submit" style={{backgroundColor: '#ff9800'}} disabled={feedback !== null}>Перевірити</Button>
              </form>
            </div>
          )}
        </div>

        {/* --- ПАНЕЛЬ ЗВОРОТНОГО ЗВ'ЯЗКУ (Bottom Sheet) --- */}
        {feedback && (
          <div style={{
            position: 'fixed', bottom: 0, left: 0, right: 0,
            backgroundColor: feedback.status === 'success' ? '#d4edda' : '#fdecea',
            padding: 'calc(env(safe-area-inset-bottom, 0px) + 20px) 20px 20px 20px',
            borderTopLeftRadius: '24px', borderTopRightRadius: '24px',
            boxShadow: '0 -10px 25px rgba(0,0,0,0.15)',
            zIndex: 1000, display: 'flex', flexDirection: 'column', gap: '15px',
            animation: 'slideUp 0.3s ease-out'
          }}>
            {feedback.status === 'success' ? (
               <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#2e7d32' }}>
                 <div style={{ fontSize: '28px' }}>🟢</div>
                 <div>
                   <div style={{ fontSize: '22px', fontWeight: 'bold' }}>Правильно!</div>
                   <div style={{ fontSize: '16px', opacity: 0.9 }}>Чудова робота</div>
                 </div>
               </div>
            ) : (
               <div>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#c62828', marginBottom: '15px' }}>
                   <div style={{ fontSize: '28px' }}>❌</div>
                   <div style={{ fontSize: '22px', fontWeight: 'bold' }}>Неправильно</div>
                 </div>
                 <div style={{ fontSize: '16px', color: '#c62828', marginBottom: '5px' }}>
                   Для <strong>{feedback.targetWord}</strong> правильна відповідь:
                 </div>
                 <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#b71c1c', marginBottom: '20px' }}>
                   {feedback.correctText}
                 </div>
                 <Button variant="danger" onClick={handleContinueAfterError} style={{ backgroundColor: '#d32f2f' }}>
                   Зрозуміло
                 </Button>
               </div>
            )}
          </div>
        )}

      </div>
    </AnimatedPage>
  );
};

export default Test;