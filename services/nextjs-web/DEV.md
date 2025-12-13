# Development Mode для Next.js

## Два режима запуска

### 🔨 Development (с hot-reload)

Используйте `Dockerfile.dev` для разработки с автоматической перезагрузкой при изменении файлов.

```bash
# Запуск в dev режиме
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up --build

# Или только Next.js в dev режиме
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up nextjs_web --build
```

**Особенности dev режима:**
- ✅ Hot-reload - изменения в коде применяются мгновенно
- ✅ Source maps - удобная отладка
- ✅ Детальные ошибки в браузере
- ✅ Fast Refresh для React компонентов
- ⚠️ Медленнее production сборки
- ⚠️ Больше потребление памяти

### 🚀 Production (оптимизированный)

Используйте `Dockerfile` для production сборки с оптимизацией.

```bash
# Запуск в production режиме
docker-compose up --build

# Только Next.js в production
docker-compose up nextjs_web --build
```

**Особенности production режима:**
- ✅ Оптимизированный bundle
- ✅ Минификация кода
- ✅ Standalone output (минимальный размер образа)
- ✅ Быстрая загрузка страниц
- ⚠️ Нет hot-reload (нужен rebuild при изменениях)

## Volume Mounting в Dev режиме

В `docker-compose.dev.yml` настроены volumes для автоматической синхронизации:

```yaml
volumes:
  - ./services/nextjs-web/src:/app/src:delegated          # Исходный код
  - ./services/nextjs-web/public:/app/public:delegated    # Статические файлы
  - ./services/nextjs-web/next.config.js:/app/next.config.js:ro
  - ./services/nextjs-web/tsconfig.json:/app/tsconfig.json:ro
  - /app/node_modules    # Исключаем node_modules
  - /app/.next           # Исключаем .next кэш
```

## Порты

- **Dev & Production**: http://localhost:8082 (прямой доступ)
- **Через Nginx**: http://localhost:8080 (production-like)

## Полезные команды

```bash
# Остановить все контейнеры
docker-compose down

# Пересобрать только Next.js
docker-compose build nextjs_web

# Посмотреть логи
docker-compose logs -f nextjs_web

# Войти в контейнер
docker exec -it nextjs_web sh

# Очистить volumes и пересобрать
docker-compose down -v
docker-compose up --build
```

## Отладка

### Проблемы с hot-reload

Если изменения не применяются автоматически:

1. Проверьте, что используете `Dockerfile.dev`
2. Убедитесь, что volumes смонтированы правильно
3. Перезапустите контейнер: `docker-compose restart nextjs_web`

### TypeScript ошибки

Если видите TypeScript ошибки в IDE:

```bash
# Установите зависимости локально для IDE
cd services/nextjs-web
npm install
```

### Очистка кэша Next.js

```bash
# Внутри контейнера
docker exec nextjs_web rm -rf /app/.next

# Или пересоберите образ
docker-compose build --no-cache nextjs_web
```

## Рекомендации

### Для разработки
1. Используйте `Dockerfile.dev` с volume mounting
2. Держите порт 8082 открытым для прямого доступа
3. Используйте React DevTools в браузере

### Для production
1. Используйте стандартный `Dockerfile`
2. Тестируйте через Nginx на порту 8080
3. Проверяйте bundle size: `docker exec nextjs_web du -sh /app/.next`

## Переменные окружения

Все переменные настроены в `docker-compose.dev.yml` и совпадают с production:

- `RUST_BASE` - внутренний адрес Rust API
- `NEXT_PUBLIC_RUST_BASE` - публичный адрес для браузера
- `JWST_*` - креды для JWST API
- `ASTRO_*` - креды для AstronomyAPI
- `DB_*` - подключение к PostgreSQL

## Быстрый старт

```bash
# 1. Запустить все сервисы в dev режиме
docker-compose -f docker-compose.yml -f docker-compose.dev.yml up -d

# 2. Открыть в браузере
open http://localhost:8082

# 3. Редактировать файлы в services/nextjs-web/src/
# Изменения применятся автоматически!

# 4. Остановить
docker-compose down
```
