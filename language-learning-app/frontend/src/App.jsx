// src/App.jsx

import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Імпортуємо сторінки
import Home from './pages/User/Home';
import AdminDashboard from './pages/Admin/Dashboard';
import CreateLesson from './pages/Admin/CreateLesson';
import Lesson from './pages/User/Lesson';
import Test from './pages/User/Test';
import AddWord from './pages/Admin/AddWord';
import Dictionary from './pages/User/Dictionary';
import Profile from './pages/User/Profile';
import Users from './pages/Admin/Users';
import Statistics from './pages/Admin/Statistics';
import ManageContent from './pages/Admin/ManageContent';

// Заглушка екрану завантаження
const Loader = () => (
  <div style={{ textAlign: 'center', marginTop: '50px', fontSize: '18px' }}>
    ⏳ Завантаження...
  </div>
);

function App() {
  // Дістаємо стан завантаження та роль з нашого контексту
  const { loading, isAdmin } = useAuth();

  // Поки чекаємо відповідь від бекенду — показуємо лоадер
  if (loading) {
    return <Loader />;
  }

  return (
    <div style={{ maxWidth: '100%', overflowX: 'hidden' }}>
      
      {/* Проста верхня навігація (можна згодом замінити на іконки знизу) */}
      <nav style={{ 
        display: 'flex', 
        gap: '20px', 
        padding: '15px 20px', 
        backgroundColor: 'var(--tg-theme-secondary-bg-color, #f0f0f0)',
        borderBottom: '1px solid var(--tg-theme-hint-color, #ccc)'
      }}>
        <Link to="/" style={{ fontWeight: 'bold' }}>📚 Головна</Link>
        <Link to="/dictionary" style={{ fontWeight: 'bold' }}>📖 Словник</Link>
        <Link to="/profile" style={{ fontWeight: 'bold' }}>👤 Профіль</Link>
        
        {/* Показуємо посилання на адмінку ТІЛЬКИ якщо користувач — адміністратор */}
        {isAdmin && (
          <Link to="/admin" style={{ fontWeight: 'bold', color: '#ff9800' }}>
            🛠 Адмін-панель
          </Link>
        )}
      </nav>

      {/* Основний контейнер для сторінок */}
      <div style={{ paddingBottom: '30px' }}>
        <Routes>
          {/* ----- МАРШРУТИ КОРИСТУВАЧА ----- */}
          <Route path="/" element={<Home />} />
          
          {/* Заглушки для майбутніх сторінок. Коли створите компоненти Lesson та Test, підключите їх тут: */}
          {/* <Route path="/lesson/:id" element={<Lesson />} /> */}
          {/* <Route path="/test/:lessonId" element={<Test />} /> */}
          <Route path="/" element={<Home />} />
          <Route path="/lesson/:id" element={<Lesson />} />
          <Route path="/test/:id" element={<Test />} />
          <Route path="/dictionary" element={<Dictionary />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/admin" element={isAdmin ? <AdminDashboard /> : <Navigate to="/" replace />} />
          <Route path="/admin/create-lesson" element={isAdmin ? <CreateLesson /> : <Navigate to="/" replace />} />
          <Route path="/admin/add-word" element={isAdmin ? <AddWord /> : <Navigate to="/" replace />} />
          <Route path="/admin/users" element={isAdmin ? <Users /> : <Navigate to="/" replace />} />
          <Route path="/admin/stats" element={isAdmin ? <Statistics /> : <Navigate to="/" replace />} />
          <Route path="/admin/manage" element={isAdmin ? <ManageContent /> : <Navigate to="/" replace />} />
          {/* ----- МАРШРУТИ АДМІНІСТРАТОРА (Захищені) ----- */}
          <Route 
            path="/admin" 
            element={isAdmin ? <AdminDashboard /> : <Navigate to="/" replace />} 
          />
          <Route 
            path="/admin/create-lesson" 
            element={isAdmin ? <CreateLesson /> : <Navigate to="/" replace />} 
          />

          {/* ----- CATCH-ALL ----- */}
          {/* Якщо користувач ввів неіснуючий URL, кидаємо його на головну сторінку */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

    </div>
  );
}

export default App;