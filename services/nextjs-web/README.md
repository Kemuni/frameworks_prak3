# Next.js Space Dashboard

Веб-приложение на Next.js 14 с Bootstrap 5 - альтернатива PHP/Laravel версии.

## Технологический стек

- **Next.js 14** - React фреймворк с App Router
- **TypeScript** - типизация
- **Bootstrap 5.3.3** - UI фреймворк
- **Leaflet** - интерактивные карты для отображения МКС
- **Chart.js** - графики скорости и высоты МКС
- **PostgreSQL** - база данных (через pg)

## Функциональность

Полностью повторяет функциональность PHP/Laravel версии:

### Страницы

1. **Dashboard (`/dashboard`)** - главная страница с:
   - Картой положения МКС в реальном времени
   - Графиками скорости и высоты МКС
   - Галереей изображений JWST с фильтрами
   - Таблицей астрономических событий (AstronomyAPI)

2. **OSDR (`/osdr`)** - данные NASA Open Science Data Repository

### API Endpoints

- `GET /api/iss/last` - последние данные МКС (проксирует rust_iss)
- `GET /api/iss/trend?limit=240` - траектория МКС (проксирует rust_iss)
- `GET /api/jwst/feed` - галерея изображений JWST с фильтрами
- `GET /api/astro/events` - астрономические события

## Архитектура

```
src/
├── app/                    # App Router
│   ├── layout.tsx         # Корневой layout с навигацией
│   ├── page.tsx           # Редирект на /dashboard
│   ├── dashboard/         # Главная страница
│   ├── osdr/              # Страница OSDR
│   └── api/               # API Routes
│       ├── iss/
│       ├── jwst/
│       └── astro/
├── components/            # React компоненты
│   ├── DashboardMap.tsx   # Карта МКС (Leaflet)
│   ├── DashboardCharts.tsx # Графики Chart.js
│   └── BootstrapClient.tsx # Bootstrap JS инициализация
└── lib/                   # Утилиты
    ├── db.ts              # PostgreSQL клиент
    ├── rustApi.ts         # Клиент для rust_iss API
    ├── jwstApi.ts         # Клиент для JWST API
    └── astroApi.ts        # Клиент для AstronomyAPI
```

## Отличия от PHP версии

### Преимущества

1. **Server Components** - серверный рендеринг по умолчанию
2. **API Routes** - встроенный API без отдельного сервера
3. **TypeScript** - полная типизация
4. **Модульность** - разделение на компоненты
5. **Производительность** - оптимизация Next.js (ISR, SSG)
6. **Нет Nginx** - Next.js работает standalone

### Сохранено

- Все API эндпоинты и их контракты
- Все страницы и функциональность
- Bootstrap для консистентного UI
- Те же внешние API (JWST, AstronomyAPI, rust_iss)

## Переменные окружения

```env
# Rust ISS API
RUST_BASE=http://rust_iss:3000
NEXT_PUBLIC_RUST_BASE=http://localhost:8081

# JWST API
JWST_HOST=https://api.jwstapi.com
JWST_API_KEY=your_key
JWST_EMAIL=your_email

# AstronomyAPI
ASTRO_APP_ID=your_app_id
ASTRO_APP_SECRET=your_secret

# PostgreSQL
DB_HOST=db
DB_PORT=5432
DB_DATABASE=monolith
DB_USERNAME=monouser
DB_PASSWORD=monopass
```

## Запуск

### 🔨 Development режим (с hot-reload)

**Рекомендуется для разработки**. Изменения в коде применяются автоматически.

```bash
# Запуск всего проекта в dev режиме
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up --build

# Только Next.js в dev режиме
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up nextjs_web --build
```

- Приложение: http://localhost:8082
- Через Nginx: http://localhost:8080
- **Hot-reload** активен - изменения применяются мгновенно
- Source maps и детальные ошибки включены

📖 **Подробнее**: см. [DEV.md](./DEV.md)

### 🚀 Production режим (оптимизированный)

**Рекомендуется для production**. Оптимизированная сборка с минификацией.

```bash
# Запуск всего проекта в production
docker-compose up --build

# Только Next.js в production
docker-compose up nextjs_web --build
```

- Приложение: http://localhost:8082
- Через Nginx: http://localhost:8080
- Минимальный размер образа (standalone output)
- Быстрая загрузка страниц

### Локальная разработка (без Docker)

```bash
cd services/nextjs-web

# Установка зависимостей
npm install

# Запуск dev сервера
npm run dev

# Сборка production
npm run build
npm start
```

## Порты

- **8080** - Next.js через Nginx (основной доступ)
- **8082** - Next.js напрямую (прямой доступ к контейнеру)
- **8081** - Rust ISS API
- **5432** - PostgreSQL

## Особенности реализации

### Динамическая загрузка карт и графиков

Компоненты `DashboardMap` и `DashboardCharts` используют `dynamic import` с `ssr: false` для клиентского рендеринга библиотек Leaflet и Chart.js.

### Прокси к Rust API

API роуты `/api/iss/*` проксируют запросы к rust_iss сервису, обеспечивая единую точку входа и избегая CORS проблем.

### Кэширование

- JWST API - кэш 1 час (`revalidate: 3600`)
- AstronomyAPI - кэш 1 час
- ISS данные - без кэша (реальное время)

## Будущие улучшения

- [ ] SSR для страницы dashboard с pre-fetch данных
- [ ] React Server Components для OSDR страницы
- [ ] Кэширование в Redis вместо Next.js cache
- [ ] WebSocket для real-time обновлений МКС
- [ ] Оптимизация изображений через next/image
- [ ] Добавление тестов (Jest, React Testing Library)
