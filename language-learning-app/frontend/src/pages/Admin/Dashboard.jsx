// src/pages/Admin/Dashboard.jsx

import { useNavigate } from 'react-router-dom';
import Button from '../../components/Button';
import AnimatedPage from '../../components/AnimatedPage';

const AdminDashboard = () => {
  const navigate = useNavigate();

  return (
    <AnimatedPage>
      <h1>🛠 Панель адміністратора</h1>
      <p>Керування контентом застосунку</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '30px' }}>
        <Button onClick={() => navigate('/admin/create-lesson')}>
            ➕ Створити новий урок
        </Button>
        <Button style={{ backgroundColor: '#4caf50', color: '#fff' }} onClick={() => navigate('/admin/add-word')}>
            ✏️ Додати слова до уроку
        </Button>
        <Button variant="primary" style={{ backgroundColor: '#2196f3' }} onClick={() => navigate('/admin/manage')}>
            ⚙️ Керування (Редагувати / Видалити)
        </Button>
        <Button variant="primary" style={{ backgroundColor: '#ff9800' }} onClick={() => navigate('/admin/stats')}>
            📊 Статистика
        </Button>
        <Button variant="primary" style={{ backgroundColor: '#9c27b0', marginTop: '10px' }} onClick={() => navigate('/admin/users')}>
            👥 Користувачі
        </Button>
      </div>
    </AnimatedPage>
  );
};

export default AdminDashboard;