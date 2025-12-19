# 📰 News Feed App (Курсова Робота)

![Ionic](https://img.shields.io/badge/Ionic-3880FF?style=for-the-badge&logo=ionic&logoColor=white)
![Capacitor](https://img.shields.io/badge/Capacitor-1199EE?style=for-the-badge&logo=capacitor&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Android](https://img.shields.io/badge/Android-3DDC84?style=for-the-badge&logo=android&logoColor=white)

Сучасний кросплатформний мобільний застосунок для перегляду новин, розроблений з використанням веб-технологій та нативних можливостей платформи Android.

## 📱 Про проєкт

**News Feed App** — це агрегатор новин, який дозволяє користувачам бути в курсі останніх подій у світі. Застосунок отримує дані через NewsAPI, підтримує фільтрацію за категоріями, збереження статей в "Обране" для читання офлайн (збереження посилань) та можливість ділитися новинами через нативні додатки.

### ✨ Основний функціонал

* **🔥 Актуальні новини:** Завантаження свіжих заголовків з API.
* **🏷️ Категорії:** Зручна навігація (Chips UI) по темах: Бізнес, Технології, Спорт, Наука, Розваги тощо.
* **❤️ Обране:** Можливість зберігати цікаві статті локально (використовується `@capacitor/preferences`).
* **🔗 Native Share:** Інтеграція з системним меню "Поділитися" (через `@capacitor/share`).
* **🌍 In-App Browser:** Перегляд повних версій статей без виходу з додатку (через `@capacitor/browser`).
* **🚀 Сучасний UI:** Використання Skeleton Loading (анімація завантаження) та адаптивна верстка.
* **🛡️ Error Handling:** Обробка відсутності інтернету та помилок API.

---

## 🛠️ Технологічний стек

* **Core:** JavaScript (ES6+), HTML5, CSS3
* **UI Framework:** Ionic Framework (Web Components)
* **Mobile Runtime:** Capacitor JS
* **Build Tool:** Vite
* **API:** [NewsAPI.org](https://newsapi.org/)

### Використані плагіни Capacitor:
1.  `@capacitor/share` — для шерингу контенту.
2.  `@capacitor/preferences` — для збереження даних (Local Storage).
3.  `@capacitor/browser` — для відкриття зовнішніх посилань.
4.  `@capacitor/android` — для компіляції під Android.

---

## 🚀 Як запустити проєкт

### 1. Попередні вимоги
Для запуску вам знадобиться:
* [Node.js](https://nodejs.org/) (версія 16+)
* Android Studio (для запуску на емуляторі/телефоні)

### 2. Встановлення залежностей
Відкрийте термінал у папці проєкту та виконайте:

```bash
npm install
```

### 3. Запуск у браузері (Web версія)
Для розробки та тестування інтерфейсу:
```bash
npm start
```
### 4. Запуск на Android
Для створення нативного додатку (.apk):
```bash
# 1. Збірка веб-частини
npm run build

# 2. Синхронізація з Android проєктом
npx cap sync

# 3. Відкриття в Android Studio
npx cap open android
```
У Android Studio натисніть кнопку "Run" (зелений трикутник).