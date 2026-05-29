# Language Learning App (Telegram Mini App)

> *Telegram Mini App для вивчення іноземних слів: користувач проходить уроки, складає тести, отримує XP, веде особистий словник та відкриває досягнення.*

---

## Автор

- **ПІБ**: Кацуба Марія Русланівна
- **Група**: ФЕП-42с
- **Керівник**: доц. Франів Володимир
- **Дата виконання**: 01.06.2026

---

## Загальна інформація

- **Тип проєкту**: Telegram Mini App (вебзастосунок усередині Telegram) + Telegram-бот
- **Мова програмування**: JavaScript (Node.js + React)
- **Фреймворки / Бібліотеки**:
  - **Backend**: Express 5, Telegraf 4, Mongoose 9 (MongoDB), dotenv, cors
  - **Frontend**: React 19, React Router 7, Vite 8, axios, framer-motion, @twa-dev/sdk, react-icons

---

## Опис функціоналу

- Авторизація без пароля через Telegram (`initData` + HMAC-SHA256 перевірка підпису)
- Уроки зі слів із рівнями складності (A1–C1)
- Тести з начисленням досвіду (XP) за правильні відповіді
- Особистий словник: вивчені слова та складні слова (розділяються автоматично)
- Система досягнень (за XP, кількістю вивчених слів та пройдених тестів)
- Профіль користувача зі статистикою (XP, серія, точність відповідей)
- Адмін-панель: керування уроками/словами, перегляд користувачів і статистики
- Telegram-бот, що відкриває застосунок кнопкою

---

## Опис основних класів / файлів

| Клас / Файл | Призначення |
|-------------|-------------|
| `backend/app.js` | Точка входу: підключає БД, запускає бота і сервер Express |
| `backend/src/config/db.js` | Підключення до MongoDB |
| `backend/src/bot/index.js` | Ініціалізація Telegram-бота (Telegraf) |
| `backend/src/bot/commands/start.js` | Обробка `/start`: створює/оновлює користувача за `telegramId` |
| `backend/src/middlewares/tgAuth.js` | Перевірка підпису Telegram (`tgAuth`) та прав адміна (`isAdmin`) |
| `backend/src/models/User.js` | Схема користувача (XP, словник, досягнення, ролі) |
| `backend/src/models/Lesson.js` | Схема уроку (масив посилань на слова) |
| `backend/src/models/Word.js` | Схема слова (оригінал, переклад, транскрипція, приклад) |
| `backend/src/models/Achievement.js` | Схема досягнення (тип і значення умови) |
| `backend/src/models/TestSession.js` | Запис сесії тесту (рахунок, XP) |
| `backend/src/controllers/userController.js` | Профіль, нарахування XP, словник, досягнення |
| `backend/src/controllers/lessonController.js` | Список уроків та урок зі словами |
| `backend/src/controllers/adminController.js` | CRUD уроків/слів, користувачі, статистика |
| `frontend/src/main.jsx` | Точка входу frontend (BrowserRouter → AuthProvider) |
| `frontend/src/context/AuthContext.jsx` | Ініціалізація Telegram WebApp та завантаження профілю |
| `frontend/src/services/api.js` | axios-інстанс і сервіси (`UserService`, `LessonService`, `AdminService`) |
| `frontend/src/pages/User/` | Сторінки користувача (Home, Lesson, Test, Dictionary, Profile) |
| `frontend/src/pages/Admin/` | Сторінки адміна (Dashboard, ManageContent, Users, Statistics …) |

---

## Як запустити проєкт "з нуля"

### 1. Встановлення інструментів

- Node.js v22+ + npm
- MongoDB (локально або MongoDB Atlas)
- Telegram-бот, створений через [@BotFather](https://t.me/BotFather) (для `BOT_TOKEN`)

### 2. Клонування репозиторію

```bash
git clone https://github.com/your-user/language-learning-app.git
cd language-learning-app
```

### 3. Встановлення залежностей

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 4. Створення `.env` файлу

#### Для backend (`backend/.env`):

```
MONGODB_URI=mongodb://localhost:27017/language-learning
BOT_TOKEN=123456:ABC-DEF_your_telegram_bot_token
PORT=3000
```

> `MONGODB_URI` та `BOT_TOKEN` обов'язкові. Якщо БД недоступна — сервер завершує роботу.

### 5. Запуск

```bash
# Backend (API + Telegram-бот разом)
cd backend
node app.js
# або для розробки з автоперезапуском:
npx nodemon app.js

# Frontend (Vite dev-сервер, проксіює /api → http://localhost:3000)
cd ../frontend
npm run dev
```

> Застосунок повноцінно працює лише всередині Telegram (або через HTTPS-тунель, який Telegram може відкрити), оскільки авторизація залежить від `window.Telegram.WebApp`.

---

## API приклади

> Усі маршрути захищені middleware `tgAuth`: заголовок `Authorization` має містити `Telegram.WebApp.initData`. Адмін-маршрути додатково перевіряються через `isAdmin`.

### Користувач

**GET /api/users/profile** — отримати профіль поточного користувача.

**POST /api/users/xp** — оновити прогрес після тесту.

```json
{
  "earnedXp": 50,
  "firstTryWordIds": ["652f...", "652a..."],
  "multiTryWordIds": ["6530..."],
  "totalQuestions": 10,
  "correctAnswers": 8,
  "lessonId": "652b..."
}
```

**Response:**

```json
{
  "message": "Прогрес та історію оновлено",
  "user": { "...": "оновлений об'єкт користувача" },
  "newSession": { "...": "запис сесії тесту" }
}
```

**POST /api/users/dictionary/toggle** — додати/прибрати слово зі словника.

```json
{ "wordId": "652f..." }
```

**GET /api/users/achievements** — список усіх досягнень.

---

### Уроки

**GET /api/lessons** — список усіх уроків.

**GET /api/lessons/:id** — урок разом зі словами.

---

### Адмін

**GET /api/admin/users** — список користувачів.

**GET /api/admin/stats** — загальна статистика.

**POST /api/admin/lessons** — створити урок.

```json
{
  "title": "Їжа та напої",
  "description": "Базова лексика про їжу",
  "difficulty": "A1"
}
```

**POST /api/admin/lessons/:lessonId/words** — додати слово до уроку.

```json
{
  "original": "Apple",
  "translation": "Яблуко",
  "transcription": "[ˈæpl]",
  "example": "I eat an apple every day."
}
```

**PUT /api/admin/lessons/:id** — оновити урок.
**DELETE /api/admin/lessons/:id** — видалити урок (каскадно видаляє його слова).
**PUT /api/admin/words/:wordId** — оновити слово.
**DELETE /api/admin/lessons/:lessonId/words/:wordId** — видалити слово з уроку.

### Приклади запитів (Postman)

| GET /api/users/achievements | POST /api/users/xp |
|-----------------------------|--------------------|
| ![GET achievements](screenshots/api-get-achievements.png) | ![POST xp](screenshots/api-post-xp.png) |

---

## Інструкція для користувача

1. **Запуск**: у Telegram відкрийте бота, надішліть `/start` і натисніть кнопку, що відкриває застосунок.

2. **Головна сторінка** — список доступних уроків:
   - Виберіть урок, щоб переглянути слова
   - Кнопка «Пройти тест» запускає тест по словах уроку

3. **Тест**:
   - Відповідайте на питання — за правильні відповіді нараховується XP
   - Слова, вгадані з першого разу, потрапляють у «вивчені», решта — у «складні»

4. **Словник** — перегляд вивчених і складних слів, можливість додавати/прибирати слова.

5. **Профіль** — XP, серія, точність відповідей та отримані досягнення.

6. **Адмін** (лише для користувачів з `role: 'admin'`):
   - Створення/редагування/видалення уроків і слів
   - Перегляд користувачів і загальної статистики

---

## Приклади / скриншоти

Скриншоти зберігаються у папці [`screenshots/`](./screenshots).

### Адмін-панель

| Головна адмін-панель | Статистика проєкту |
|----------------------|--------------------|
| ![Панель адміністратора](screenshots/admin-dashboard.png) | ![Статистика проєкту](screenshots/admin-statistics.png) |

| Створення уроку | Додавання слова |
|-----------------|-----------------|
| ![Додати урок](screenshots/admin-create-lesson.png) | ![Додати слово](screenshots/admin-add-word.png) |

**Керування контентом (редагування / видалення уроків і слів):**

![Управління контентом](screenshots/admin-manage-content.png)

---

## Проблеми і рішення

| Проблема | Рішення |
|----------|---------|
| Сервер не стартує / `process.exit(1)` | Перевірити `MONGODB_URI` та доступність MongoDB |
| Бот не запускається | Перевірити правильність `BOT_TOKEN` у `.env` |
| `401 Unauthorized` на API | Застосунок відкрито не в Telegram — немає валідного `initData` |
| Адмін-сторінки недоступні | У БД для користувача треба вручну виставити `role: 'admin'` |
| Досягнення не відкриваються | Досягнення треба попередньо засіяти (seed) у БД вручну |
| CORS помилка | Перевірити, що Vite-проксі `/api` спрямований на бекенд (порт 3000) |

---

## Використані джерела / література

- [React офіційна документація](https://react.dev/)
- [Express.js гайд](https://expressjs.com/)
- [Mongoose документація](https://mongoosejs.com/)
- [Telegraf (Telegram Bot Framework)](https://telegraf.js.org/)
- [Telegram Mini Apps / Web Apps](https://core.telegram.org/bots/webapps)
- [Vite документація](https://vite.dev/)
- StackOverflow

---

## Архітектура та діаграми

**Діаграма прецедентів (Use Case):**

![Use Case діаграма](screenshots/diagram-use-case.png)

**Структура бази даних (ER-схема):**

![ER-схема бази даних](screenshots/diagram-database-er.png)

**Логіка нарахування XP та перевірки досягнень (`addXp`):**

![Блок-схема addXp](screenshots/flow-add-xp.png)

**Отримання уроку зі словами / видалення уроку:**

| getLessonWithWords | deleteLesson (каскадне видалення слів) |
|--------------------|----------------------------------------|
| ![Блок-схема отримання уроку](screenshots/flow-get-lesson.png) | ![Блок-схема видалення уроку](screenshots/flow-delete-lesson.png) |
