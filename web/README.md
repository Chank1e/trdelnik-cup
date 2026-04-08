# Trdelnik Cup — Vue аналитика

Фронтенд на **Vue 3 + Vite + TypeScript + Chart.js**. Данные читаются из статических JSON в `public/data/` (ничего не считается на бэкенде — вся логика в `src/lib/analytics.ts`).

## Локально

```bash
# из корня репозитория: скопировать data → web/public/data
npm run sync-data --prefix web

cd web
npm install
npm run dev
```

Открой http://localhost:5173

## Сборка

```bash
cd web
npm run sync-data   # если data лежит в ../data
npm run build
```

Артефакт: `web/dist/`

## GitHub Pages

1. В репозитории: **Settings → Pages → Source: GitHub Actions**.
2. Пуш в `main` запускает workflow `.github/workflows/deploy-pages.yml`.
3. Базовый путь задаётся автоматически: `https://<user>.github.io/<repo>/`.

Если репозиторий называется иначе — ничего менять не нужно: `VITE_BASE_PATH` подставляется из имени репо.

### Свой домен / корень сайта

В `vite.config.ts` по умолчанию `base: '/'`. Для Pages в подпапке CI передаёт `VITE_BASE_PATH=/имя-репо/`.

Локально для проверки подпапки:

```bash
VITE_BASE_PATH=/trdelnik-cup/ npm run build && npm run preview
```

## Обновление данных

Сгенерируй JSON из матчей (в корне репо):

```bash
python3 scripts/parse_matches_to_json.py
python3 -c "..." # или скрипт для h2h если отдельный
```

Затем `npm run sync-data` в `web/` и коммит `data/` + `web/public/data/` (опционально — CI копирует из `data/` при деплое).
