# Справочник боевых сторонних компонентов Sungero

Эта инструкция — навигатор по реальным боевым RemoteControl-компонентам.
Используется для поиска образцов реализации при разработке новых контролов.

---

## Карта расположения

| Путь (относительно `D:\Projects\Remote components\`) | ComponentName         | Vendor   | Контролы                        | Scope        | Ключевые технологии                                                |
| ---------------------------------------------------- | --------------------- | -------- | ------------------------------- | ------------ | ------------------------------------------------------------------ |
| `ESM fork/`                                          | `ORPIRemoteControls`  | ORPI     | CategoryCatalogControl          | Cover        | MUI 7, ReactFlow, Redux Toolkit, react-query, dagre                |
| `history-viewer/`                                    | `HistoryComponent`    | Directum | History                         | Card         | styled-components, prosemirror, @rndx/common-components            |
| `timesheets-editor/`                                 | `TimesheetsComponent` | Directum | Timesheets                      | Card         | @rndx/common-components                                            |
| `Targets/period-control/`                            | `PeriodControl`       | Directum | CardApi                         | Card         | @rndx/common-components, @targets/ui, react-intl                   |
| `Targets/charts/`                                    | `ChartsControl`       | Directum | CardIntegrationService          | Card         | chart.js, react-chartjs-2, @rndx/common-components, @targets/ui    |
| `Targets/analytics-control/`                         | `AnalyticsControl`    | Directum | AnalyticsControl                | Card         | @targets/chart-component, @targets/table-component, @targets/utils |
| `Targets/goaltree/`                                  | `GoalsMap-Component`  | Directum | GoalsMap                        | Card + Cover | zustand, react-intl, @rndx/common-components                       |
| `Targets/table-control/`                             | `TableControl`        | Directum | CardIntegrationServicePublicApi | Card         | @handsontable, @rndx/common-components, @targets/ui                |

---

## Характеристика каждого компонента

### ESM fork/ — ORPIRemoteControls (ORPI)

Самый сложный по технологическому стеку: MUI v7, ReactFlow (визуализация графов), Redux Toolkit, react-query.
Структура: `src/controls/category-catalog/` (control.tsx, view.tsx, api.tsx, types.tsx, utils.tsx, constants.tsx, components/),
`src/loaders/category-catalog-loader.tsx`, `src/shared/`.
**Изучать для:** Cover-контрол, Redux Toolkit в контроле, сложный UI-композит (вкладки, дерево, список).

### history-viewer/ — HistoryComponent (Directum)

Просмотрщик истории сущностей Directum RX. styled-components (CSS-in-JS), prosemirror (форматированный текст).
Структура: `src/controls/`, `src/loaders/history-card-loader.tsx`, `src/shared/`.
**Изучать для:** Card-контрол, styled-components, отображение rich-контента.

### timesheets-editor/ — TimesheetsComponent (Directum)

Редактор табелей рабочего времени. Минималистичный: только `src/controls/` и `src/loaders/`.
Использует `@rndx/common-components` — стандартную библиотеку UI-компонентов Directum Rx.
**Изучать для:** Card-контрол на @rndx/common-components, простая структура без избыточности.

### Targets/period-control/ — PeriodControl (Directum)

Управление отчётными периодами KPI (KPI Table). FSD-архитектура (`app/`, `entities/`, `widgets/`, `shared/`).
Имеет тесты для загрузчика (`src/loaders/tests/`). Использует `react-intl` (альтернатива i18next).
**Изучать для:** FSD-архитектура контрола, тесты загрузчика, react-intl вместо i18next.

### Targets/charts/ — ChartsControl (Directum)

Визуализация графиков через chart.js + react-chartjs-2. Имеет `index.ts` — экспорт как пакет для других контролов.
Структура: `app/`, `entities/`, `features/`, `widgets/`, `shared/` + `loaders/`.
**Изучать для:** Контрол с графиками (chart.js), контрол-поставщик (библиотека для других контролов через rollup).

### Targets/analytics-control/ — AnalyticsControl (Directum)

Композитный контрол, использующий другие контролы как зависимости (`@targets/chart-component`, `@targets/table-component`).
**Изучать для:** Композитный контрол, переиспользование других контролов через npm-зависимости.

### Targets/goaltree/ — GoalsMap-Component (Directum)

Карта целей/дерево целей. **Единственный компонент с двумя scope'ами** — Card и Cover.
Имеет два загрузчика: `card-loader.tsx` и `cover-loader.tsx`. Использует zustand для state-менеджмента.
**Изучать для:** Контрол с Card + Cover, zustand вместо Redux, FSD-архитектура со `pages/`.

### Targets/table-control/ — TableControl (Directum)

Табличный контрол на базе Handsontable (электронные таблицы). Экспортируется как пакет для analytics-control.
Структура: `app/`, `features/`, `widgets/`, `types/`, `shared/` + `loaders/` + `index.ts`.
**Изучать для:** Handsontable в контроле, экспорт контрола как библиотеки.

---

## Карта примеров по задачам

| Задача                                      | Куда смотреть                                  | Что смотреть                                                                |
| ------------------------------------------- | ---------------------------------------------- | --------------------------------------------------------------------------- |
| **Cover-контрол**                           | `ESM fork/` (CategoryCatalogControl)           | `src/loaders/category-catalog-loader.tsx`, `src/controls/category-catalog/` |
| **Card + Cover в одном контроле**           | `Targets/goaltree/` (GoalsMap)                 | `src/loaders/card-loader.tsx` + `src/loaders/cover-loader.tsx`              |
| **Card-контрол (минимальный)**              | `timesheets-editor/` (Timesheets)              | Простейшая структура: `src/controls/` + `src/loaders/`                      |
| **Контрол с графиками**                     | `Targets/charts/` (ChartsControl)              | chart.js + react-chartjs-2                                                  |
| **Контрол с таблицами**                     | `Targets/table-control/` (TableControl)        | Handsontable                                                                |
| **FSD-архитектура (Feature-Sliced Design)** | `Targets/` (все компоненты)                    | `app/`, `entities/`, `features/`, `widgets/`, `shared/` — любой из Targets  |
| **Redux Toolkit в контроле**                | `ESM fork/`                                    | `@reduxjs/toolkit` + `react-redux`                                          |
| **zustand в контроле**                      | `Targets/goaltree/`                            | zustand как альтернатива Redux                                              |
| **Тесты загрузчика**                        | `Targets/period-control/`                      | `src/loaders/tests/`                                                        |
| **react-intl (не i18next)**                 | `Targets/period-control/`, `Targets/goaltree/` | Вместо стандартного i18next                                                 |
| **styled-components**                       | `history-viewer/`                              | CSS-in-JS подход вместо CSS-модулей                                         |
| **Контрол как npm-пакет для других**        | `Targets/charts/`, `Targets/table-control/`    | `index.ts` + rollup-сборка                                                  |
| **Композитный контрол (зависит от других)** | `Targets/analytics-control/`                   | `@targets/chart-component`, `@targets/table-component`                      |
| **Простые контролы без shared-библиотек**   | `timesheets-editor/`, `history-viewer/`        | Только `src/controls/` + `src/loaders/`, без FSD                            |

---

## Антипаттерны (верифицировано аудитом кода 8 контролов)

Основано на перекрёстном аудите исходного кода: ESM fork (ORPI), history-viewer, timesheets-editor,
Targets/period-control, Targets/charts, Targets/analytics-control, Targets/goaltree, Targets/table-control.

Данные паттерны **НЕ ДОПУСКАТЬ** в новом контроле. При обнаружении в существующем — исправлять.

### 2.1. Нарушение изоляции и влияние на хост (8/8 контролов)

| Антипаттерн                                                                                                                 | Контролы-нарушители                        | Как правильно                                                                                                                            |
| --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Глобальный CSS без CSS-модулей, глобальные селекторы                                                                        | Все 8                                      | Только CSS-модули; глобальные переменные с уникальным префиксом (`--ctrl-name-`); НЕ использовать `:global(:root)`, `:global(h1)` и т.п. |
| Хардкод классов хоста для тёмной темы (`html.night-theme`, `:global(.night-theme)`)                                         | Все кроме ESM fork                         | Тему брать из `initialContext.theme`                                                                                                     |
| Неуникальные ID элементов (`myChart`, `minimap`, `chartPreview*Grab`, `category-item-bar-input`)                            | charts, ESM fork, table-control            | Генерировать ID с префиксом контрола или использовать `useRef`                                                                           |
| Глобальные `window.*` (`INTEGRATION_SERVICE_PATH`, `PUBLIC_API_PATH`, `temp_superAppBridge`)                                | goals, timesheets, table-control, ESM fork | Только через `api.getSettings()`                                                                                                         |
| Прямой `localStorage` без префикса и tenant                                                                                 | analytics-control, goals, table-control    | Префикс компонента + ключ tenant из контекста                                                                                            |
| Глобальная шина событий (`TargetsGlobalEventBus`)                                                                           | analytics-control, table-control           | Передавать коллбэки через пропсы                                                                                                         |
| Порталы в `document.body` с `z-index` > 1500 (60001, 61000, 60005)                                                          | period-control, table-control, goals       | Согласовывать z-index с платформой; использовать портал внутри контейнера                                                                |
| Манипуляция хост-элементами (поиск кнопок, подмена обработчиков, переопределение стилей хоста)                              | table-control, timesheets, ESM fork        | Не трогать DOM хоста; вся функциональность — через API                                                                                   |
| Глобальный селектор `canvas` в CSS-модуле (влияет на все canvas страницы)                                                   | charts                                     | Обернуть в класс модуля, не использовать теговые селекторы глобально                                                                     |
| `document.body.setAttribute('theme', ...)` — прямая манипуляция body                                                        | history-viewer, timesheets                 | Устанавливать data-атрибут на контейнере контрола                                                                                        |
| Прямой поиск DOM хоста (`document.querySelector('.modal-view__body')`, `document.getElementsByClassName('navigation-bar')`) | table-control                              | Передавать параметры через props/контекст вместо обхода глобального DOM                                                                  |

### 2.2. Некорректное использование API хоста (6/8 контролов)

| Антипаттерн                                                                             | Контролы-нарушители                                                | Как правильно                                                                     |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| `executeAction` без проверки `canExecuteAction`                                         | table-control, ESM fork, timesheets, goals                         | Всегда: `if (await api.canExecuteAction(...)) { await api.executeAction(...); }`  |
| Отсутствие проверки `LockInfo` перед изменением сущности                                | table-control, ESM fork, timesheets, goals                         | Проверять `LockInfo`, делать контрол read-only при блокировке                     |
| Мутирование `api.onControlUpdate` (антипаттерн)                                         | period-control, table-control, timesheets, goals                   | Подписываться внутри `useEffect`, обновлять состояние; не заменять сам обработчик |
| Не используется штатный `onControlUpdate`                                               | analytics-control, charts, goals (cover), ESM fork, history-viewer | Реализовать в загрузчике: `args.onControlUpdate` для реакции на внешние изменения |
| Обращение к недокументированным методам хоста (`api['actions']`, `commonApi.post`)      | ESM fork, timesheets, table-control, goals                         | Только методы из типов `@directum/sungero-remote-component-types`                 |
| Хардкод имён действий и свойств (включая GUID-ы кнопок и ModuleId)                      | table-control, ESM fork, timesheets                                | Выносить в константы / конфиг / getSettings()                                     |
| `api.getSettings()` нигде не вызывается (настройки берутся из `window.*` или хардкодом) | timesheets, table-control, goals, history-viewer                   | Единственный правильный способ получения настроек — `api.getSettings()`           |
| `api['coverActionMetadata']` — обращение к недокументированному полю                    | ESM fork                                                           | Использовать документированные методы API                                         |

### 2.3. Проблемы React и утечки ресурсов (8/8 контролов)

| Антипаттерн                                                                | Контролы-нарушители                                       | Как правильно                                                                                              |
| -------------------------------------------------------------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Stale closure (устаревшие значения в замыканиях)                           | timesheets, period-control, goals, charts, history-viewer | Всегда указывать актуальные зависимости в `useEffect`/`useCallback`                                        |
| Накопление обработчиков / утечки памяти                                    | timesheets, table-control                                 | Вешать обработчики в `useEffect`, удалять в cleanup; не вешать на `document`/`window` глобально            |
| `ref.current` в массиве зависимостей `useEffect` (не работает в React)     | history-viewer, charts                                    | Заменить на `useState`; ref.current не отслеживается React                                                 |
| Пропущен cleanup для `addEventListener`                                    | timesheets (btnRefreshRef)                                | Каждый `addEventListener` должен иметь парный `removeEventListener` в cleanup                              |
| Принудительные ререндеры через фиктивный стейт (`setDummyValue`)           | charts                                                    | Использовать нормальные сигналы обновления                                                                 |
| Множественные `setState` подряд                                            | table-control                                             | Группировать в один вызов / использовать `useReducer`                                                      |
| `useMemo` / `useEffect` с пустым `[]` при использовании внешних переменных | goals, period-control, table-control, history-viewer      | Добавлять все используемые переменные в зависимости; ESLint `react-hooks/exhaustive-deps: warn` обязателен |
| Отладочный код в production (вызов API при каждом рендере)                 | ESM fork                                                  | Удалить или обернуть в `if (process.env.NODE_ENV === 'development')`                                       |

### 2.4. Конфликты Module Federation и зависимости (8/8 контролов)

| Антипаттерн                                                                          | Контролы-нарушители                                                                   | Как правильно                                                                                            |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `react` и `react-dom` без `singleton: true`                                          | **Все 8 контролов**                                                                   | `react`, `react-dom` всегда `singleton: true`, `eager: true` с версией хоста                             |
| `@emotion/react`, `@emotion/styled` не в `shared`                                    | ESM fork, table-control, timesheets, period-control, charts, analytics-control, goals | Добавлять в `shared` с `singleton: true` (MUI, react-select зависят от emotion)                          |
| Дублирование версий библиотек (i18next 22 vs 23, react-i18next vs react-intl)        | charts, table-control, period-control, goals                                          | Синхронизировать версии с хостом; использовать `requiredVersion`; один подход к локализации на компонент |
| Дублирующие webpack-правила (`url-loader` + `asset/resource`)                        | **Все 8 контролов**                                                                   | Использовать только `asset/resource` (webpack 5); удалить `url-loader`                                   |
| Мёртвый код / неиспользуемые зависимости                                             | Все кроме period-control                                                              | Регулярно чистить; CI-проверка на unused imports                                                         |
| Отсутствует `insert: prepend` для CSS в webpack (стили контрола переопределяют хост) | **Все 8 контролов**                                                                   | `insert: (linkTag) => document.head.prepend(linkTag)` в настройках `ModuleFederationPlugin`              |
| `moment` в shared без наличия в `dependencies`                                       | analytics-control, period-control, goals                                              | Удалить из shared, если не используется; иначе добавить в `dependencies` с явной версией                 |
| `metadata.json` содержит неверный `componentName` (копипаст из другого проекта)      | analytics-control, period-control, table-control                                      | Перегенерировать через `SungeroRemoteComponentMetadataPlugin` или обновить вручную                       |

### 2.5. Качество кода и тесты (7/8 контролов)

| Антипаттерн                                                                                        | Как правильно                                                                                                |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Отсутствие тестов (7 из 8; только period-control имеет 84% coverage)                               | Минимум 60% покрытия unit-тестами ключевой логики                                                            |
| ESLint не настроен (ESM fork) или критические правила отключены (все Targets)                      | ESLint + `react-hooks/exhaustive-deps: warn`, `@typescript-eslint/no-explicit-any: warn`, `no-console: warn` |
| Массовое `@ts-ignore` / `@ts-nocheck` / `any` (все 8)                                              | Запретить `@ts-ignore` без `@ts-expect-error` с пояснением; `any` только с явным комментарием-обоснованием   |
| `@ts-nocheck` на весь файл (451 строка без проверки типов в period-control)                        | Категорически запрещено; исправлять ошибки типов точечно                                                     |
| TODO без ссылок на задачи (7 из 8; goals — 17 шт, table-control — 13 шт, analytics-control — 6 шт) | `TODO(ISSUE-123): описание`                                                                                  |
| Уязвимости в npm (high/critical у всех 8)                                                          | Регулярное `npm audit fix`; обновление зависимостей                                                          |
| Неактуальный README (7 из 8)                                                                       | README с описанием сборки, деплоя, настроек                                                                  |
| Case-sensitive импорт с ошибкой (`'./Tile'` вместо `'./tile'`)                                     | ESM fork: сломает сборку на Linux; исправлять регистр имён файлов в импортах                                 |
| Закомментированные блоки кода в production (85 строк в ESM fork)                                   | Удалять или выносить в отдельную ветку                                                                       |

### 2.6. Производительность и обработка ошибок (8/8 контролов)

| Антипаттерн                                                                                            | Контролы-нарушители                                      | Как правильно                                                                       |
| ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `console.log/error` вместо `context.logger`                                                            | Все кроме analytics-control, частично period-control     | `initialContext.logger.info/warn/error`                                             |
| Отсутствие `try/catch` для асинхронных запросов (unhandled promise rejection)                          | charts, table-control, period-control, goals             | `try/catch` с UI-состоянием ошибки для всех асинхронных запросов                    |
| Тяжёлые операции в рендере (`createRoot` в ячейках таблицы, `getActionsMetadata()` при каждом рендере) | table-control, ESM fork                                  | Выносить из рендера; мемоизировать                                                  |
| Отсутствие `React.memo`, `useMemo`, `useCallback` на ключевых компонентах                              | period-control, table-control, timesheets, charts, goals | Применять для предотвращения лишних рендеров                                        |
| Множественные вызовы `api.getEntity()`                                                                 | timesheets (5 вызовов подряд), table-control (2 вызова)  | Кешировать результат одного вызова: `const entity = api.getEntity();`               |
| `try/finally` без `catch` (ошибка уходит в unhandled rejection)                                        | timesheets                                               | Добавлять блок `catch`: `try { ... } catch(e) { logger.error(e); } finally { ... }` |
| `useEffect` без cleanup для асинхронного запроса (setState на размонтированном компоненте)             | charts                                                   | Добавлять флаг `cancelled` в cleanup                                                |

### 2.7. Специфические баги, ломающие функциональность

| Баг                                                                  | Компонент      | Описание                                                                           | Уровень      |
| -------------------------------------------------------------------- | -------------- | ---------------------------------------------------------------------------------- | ------------ |
| `entityRef.current` в deps `useEffect`                               | history-viewer | `initControl()` никогда не вызывается — контрол всегда показывает лоадер           | 🔴 Критичный |
| `row.id` вместо `row.rowId`                                          | table-control  | `removeRowsInTable` и `getIdRows` не работают (поле `id` отсутствует в типе `Row`) | 🔴 Критичный |
| `console.log(getActionsMetadata())` при каждом рендере               | ESM fork       | Вызов API и вывод в консоль при каждом рендере, без условий                        | 🔴 Критичный |
| Закомментированный `runDialog`                                       | ESM fork       | Основной сценарий клика по подкатегории не работает                                | 🔴 Критичный |
| Импорт `'./Tile'` вместо `'./tile'`                                  | ESM fork       | Сборка упадёт на Linux из-за case-sensitive файловой системы                       | 🔴 Критичный |
| `CARD_BUTTON_IDS` — поиск host-кнопок по GUID и подмена обработчиков | timesheets     | Контрол перехватывает нативные кнопки карточки, подменяя их логику                 | 🔴 Критичный |
| Пропущен cleanup для `btnRefreshRef.addEventListener`                | timesheets     | Утечка обработчика при размонтировании                                             | 🟠 Важный    |
| `@ts-nocheck` на 451 строку                                          | period-control | Полное отключение проверки типов в файле со сложной логикой фильтрации             | 🟠 Важный    |

### Топ-10 «красных флагов» (верифицировано по 8 контролам)

1. **`react`/`react-dom` без `singleton: true` в Module Federation** — **8/8**
2. **Глобальные стили без изоляции / `:global()` без префикса** — 8/8
3. **Отсутствует `insert: prepend` для CSS в webpack** — **8/8**
4. **Хардкод классов хоста** (`html.night-theme`) — 7/8
5. **Дублирующие webpack-правила** (`url-loader` + `asset/resource`) — **8/8**
6. **Отсутствие тестов** — 7/8
7. **`console.*` вместо штатного логгера** — 7/8
8. **Мёртвый код / неиспользуемые зависимости** — 7/8
9. **`any` / `@ts-ignore` / `@ts-nocheck`** — 8/8
10. **TODO без ссылок на задачи** — 7/8

Эти 10 пунктов — **обязательный чек-лист** при приёмке любого нового контрола.

---

## Мусорные проекты — игнорировать

Все перечисленные ниже — копии/вариации одного учебного шаблона с `componentName: ReactExample` и `package.json`-описанием `"Example of remote component for DirectumRX."`. Не использовать как образцы:

- `sungero-remote-component-1/` — vendor=AlexArtsFromDirectum, личный учебный
- `sungero-remote-component-2/` — копия ReactExample
- `sungero-remote-component-3/` — копия ReactExample + EntityActionExecutor (Application)
- `sungero-remote-component-example-react/` — эталонный пример (текущий проект)
- `sungero-remote-component-with-app-context/` — копия ReactExample + Application-контекст

### Инфраструктурные (не контролы)

- `sungero-remote-component-types/` — пакет типов `@directum/sungero-remote-component-types`
- `Targets/targets-ui/` — shared UI-библиотека (`@targets/ui`), не RemoteControl
- `Targets/targets-utils/` — shared утилиты (`@targets/utils`), не RemoteControl
- `Targets/scripts/` — служебные скрипты монорепы
- `remote-controls.code-workspace` — файл VS Code workspace
