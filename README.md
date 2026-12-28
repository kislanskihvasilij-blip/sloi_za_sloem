# Слой за слоем — лендинг
Статический сайт 3D-мастерской. Откройте site/index.html напрямую или раздайте каталог site через HTTP. Не нужен npm или сервер, внешние зависимости отсутствуют.

## Содержание
Два точных одноцветных проекта, собственные 3D-визуализации из исходных 3MF, карточки, FAQ, форма локальной подготовки текста в MAX/ВК. Физическая печать и посадка ещё не проверены. Цены не публикуются до согласования. Никаких платежей, серверной обработки, аналитики, cookies или сохранения заполненных данных.

## Контакты
Рабочий профиль MAX BariPrint +7 964 894-38-38 проверен в Google Chrome; ссылка взята из официального публичного сайта bari-print.ru; при недоступности ссылки есть номер и ВК. ВК и технический Instagram указаны владельцем.

## Бесплатный хостинг
Код хранится в GitHub. GitHub Pages не подходит для коммерческой воронки: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
Netlify Free допускает коммерческие проекты в пределах лимитов: https://www.netlify.com/solutions/web-applications/. Подключить только этот репозиторий; конфиг netlify.toml и site/_headers уже готовы. Не включать платные услуги. При production-сборке скрипт tools/build.mjs использует реальный URL Netlify и автоматически добавляет абсолютный canonical, og:url, og:image, robots.txt и sitemap.xml. Предпросмотр без URL имеет noindex. Проверить доступность из РФ и MAX/ВК на мобильном. Не заявлять, что сайт опубликован, пока live URL не подтверждён.

## Проверки
node tools/check.mjs
node tools/build.mjs
Для браузерной проверки (изолированный локальный HTTP-сервер): python tools/browser_check.py (Playwright и Chrome).

## Vercel
Для импортированного репозитория подготовлен vercel.json: сборка node tools/build.mjs, итоговый каталог dist, заголовки безопасности и перенаправление старого /site/index.html. При production-сборке canonical и sitemap используют VERCEL_PROJECT_PRODUCTION_URL либо подтверждённый адрес sloizasloem.vercel.app. Для другого домена задайте SITE_URL (Production). Vercel Hobby только для некоммерческих проектов: https://vercel.com/pricing.
