# Introduction 
Пример сторонних контролов для вебклиента с использованием Webpack Module Federation и React

# Build and Test
npm run start:standalone - отладочная сборка контрола как отдельного приложения и хостинг (для отладки контрола)
npm run start:remote - отладочная сборка контрола для работы в контексте веб-клиента и хостинг (для отладки взаимодействия с веб-клиентом)
npm run build:release - релизная сборка для публикации
npm run serve - хостинг собранного контрола
npm run build:dev:standalone - отладочная сборка контрола как отдельного приложения
npm run build:dev:remote - отладочная сборка контрола для работы в контексте веб-клиента

# Standalone-отладка

Запуск контрола без хоста с тестовыми заглушками — для быстрой разработки и отладки UI.

## Как запустить

1. Проверить `index.js` — указан загрузчик нужного контрола:
```js
import loadApp from './src/loaders/performed-work-details-grid-card-loader';
```
2. `npm run build:dev:standalone` — сборка в `dist/`
3. `npm run serve` — хостинг, откроется на `http://localhost:3001`

## Заглушки

| Файл | Что эмулирует |
|---|---|
| `host-api-stub.ts` | `IRemoteComponentCardApi` — executeAction, getEntity, canExecuteAction с тестовыми данными |
| `host-context-stub.ts` | `IRemoteComponentContext` — userId, culture, theme, logger, лицензии |

## Смена контрола

Заменить импорт в `index.js` на нужный загрузчик:
```js
// Card API demo
import loadApp from './src/loaders/card-api-demo-card-loader';
// Cover API demo
import loadApp from './src/loaders/cover-api-demo-cover-loader';
```
