// Точка входа для отладки контролов в режиме standalone (отдельное приложение, без веб клиента Sungero).
//
// Запуск: npm run start:dev:standalone  →  http://localhost:3001
//   Или: npm run build:dev:standalone && npm run serve
//
// Чтобы протестировать другой контрол — замените импорт загрузчика
// на один из списка ниже и пересоберите проект:
//
//   src/loaders/card-api-demo-card-loader.tsx              — CardApiDemo
//   src/loaders/cover-api-demo-cover-loader.tsx            — CoverApiDemo
//   src/loaders/performed-work-details-grid-card-loader.tsx — PerformedWorkDetailsGrid
//   src/loaders/string-control-card-loader.tsx             — StringControl
//   src/loaders/gantt-cover-loader.tsx                     — Gantt
//   src/loaders/actions-panel-cover-loader.tsx             — ActionsPanel

import api from './host-api-stub';
import context from './host-context-stub';
import loadApp from '.src/loaders/card-api-demo-card-loader';

loadApp({ container: document.getElementById('app'), initialContext: context, api });
