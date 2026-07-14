# Introduction
Пример сторонних контролов для вебклиента с использованием Webpack Module Federation и React

# Build and Test

| Скрипт | Назначение |
|---|---|
| `npm run build:release` | Релизная сборка в `dist/` для загрузки через Dev Studio |
| `npm run build:dev:remote` | Dev-сборка remote-режима. Если задана `SUNGERO_DEV_OUTPUT` — пишет на сервер, иначе в `dist/` |
| `npm run build:dev:standalone` | Dev-сборка standalone-режима (локальная отладка с заглушками) |
| `npm run start:dev:remote` | Hot-reload: следит за исходниками, пересобирает в серверную папку (`SUNGERO_DEV_OUTPUT` обязательно задать) |
| `npm run start:dev:standalone` | Hot-reload локальной отладки: сборка + `serve` на `http://localhost:3001` |
| `npm run serve` | Хостинг собранного контрола из `dist/` на `http://localhost:3001` |
| `npm run check` | Полная проверка: typecheck + lint + build:dev:remote |
| `npm run format` | Автоформатирование: prettier + eslint --fix |

# Standalone-отладка

Запуск контрола без хоста с тестовыми заглушками — для быстрой разработки и отладки UI.

## Как запустить

```bash
npm run start:dev:standalone
```

Откроется `http://localhost:3001` с выпадашкой для переключения между всеми контролами на лету, без правки кода и пересборки.

## Заглушки

| Файл | Что эмулирует |
|---|---|
| `host-api-stub.ts` | `IRemoteComponentCardApi` + `IRemoteComponentCoverApi` — executeAction, getEntity, canExecuteAction, getActionsMetadata, getSettings |
| `host-context-stub.ts` | `IRemoteComponentContext` — userId, culture, theme, logger, лицензии |

## Доступные контролы в выпадашке

- CardApiDemo — демонстрация Card API
- CoverApiDemo — демонстрация Cover API
- PerformedWorkDetailsGrid — грид выполненных работ
- StringControl — редактор строкового свойства
- Gantt — диаграмма Ганта
- ActionsPanel — панель действий обложки

# Отладка с реальным хостом

Разработка контрола в контексте веб-клиента Sungero с автоматическим обновлением файлов на сервере при изменении кода.

## Однократная настройка

1. Собрать и загрузить компонент через Dev Studio (`npm run build:release` → загрузить `dist/`)
2. Найти папку компонента на сервере. Обычно это:
   ```
   {DirectumLauncher}/etc/_builds_bin/SungeroWebServer/AppliedModules/{SolutionName}.Components/{ComponentName}/
   ```
3. Задать переменную окружения (PowerShell):
   ```powershell
   $env:SUNGERO_DEV_OUTPUT = "D:/Projects/DirectumLauncher/etc/_builds_bin/SungeroWebServer/AppliedModules/{SolutionName}.Components/{ComponentName}"
   ```

## Hot-reload разработка

```bash
npm run start:dev:remote
```

Webpack следит за исходниками, при изменениях пересобирает бандл в папку компонента на сервере. Остаётся только обновить страницу в браузере (`F5`).

## Разовая dev-сборка на сервер

```bash
npm run build:dev:remote
```

Если переменная `SUNGERO_DEV_OUTPUT` не задана — сборка идёт в `dist/`.

## Важно

- Переменная действует только в dev-режиме и только для remote-сборки
- `build:release` всегда пишет в `dist/`, независимо от переменной
- Standalone-режим всегда пишет в `dist/`
- Путь к серверу остаётся локальным — не попадает в коммиты
