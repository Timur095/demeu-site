# DEMEU Trading and Logistics – новый сайт

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Three.js + React Three Fiber, GSAP ScrollTrigger.

## Запуск
Нужен Node.js 20 или новее.

    npm install
    cp .env.example .env.local   # впишите токен Telegram
    npm run dev                  # http://localhost:3000

`npm run build` собирает сайт, `npm run preview` (после сборки) упаковывает его в один файл `preview/demeu-preview.html`.

## Перед публикацией
1. В @BotFather выпустите новый токен для бота.
2. На хостинге задайте `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `NEXT_PUBLIC_WEB3FORMS_KEY`, `NEXT_PUBLIC_SITE_URL`.
3. Отправьте тестовую заявку и убедитесь, что она пришла и в Telegram, и на почту.
4. На Vercel после подключения домена запустите сборку еще раз (Redeploy): до этого `robots.txt` закрывает сайт от поисковиков.

## Где что менять
| Что | Файл |
|---|---|
| Тексты RU / KK / EN | `src/lib/i18n.ts` |
| Телефоны, адрес, партнеры | `src/lib/company.ts` |
| Маршруты на карте (только подтвержденные) | `src/lib/routes.ts`, города – `scripts/build-map.mjs` |
| Правила формы и текст заявки | `src/lib/lead.ts` |
| Прием заявок | `src/app/api/lead/route.ts` |
| 3D-сцены | `src/components/three/` |
| 3D-модели | `scripts/models/build.mjs`, затем `npm run assets:models` |

## Графика
Уровень (`high`, `mid`, `low`, `none`) выбирается по устройству и снижается, если кадров мало. Для проверки: `?gfx=low`.
Без WebGL, при экономии трафика и на программном рендере показываются снимки из `public/posters`.
Если меняете сцену, обновите и ее снимок.

## Лицензии
3D-модели созданы для этого проекта. Контуры стран: Natural Earth (общественное достояние). Шрифт Geologica: SIL OFL 1.1.
Логотипы партнеров перенесены с прежнего сайта.
