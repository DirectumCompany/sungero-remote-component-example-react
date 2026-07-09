# Пайплайн загрузки Remote Control: от исходников до веб-клиента

Эта инструкция описывает полный путь прохождения кода стороннего контрола от сборки webpack до отображения в браузере пользователя.

---

## Этап 1: Сборка remote-компонента (webpack)

### Входные файлы

| Файл                    | Назначение                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------- |
| `component.manifest.js` | Описание компонента: vendorName, componentName, controls[], loaders[], displayNames[] |
| `component.loaders.ts`  | Реестр загрузчиков: `Record<string, IRemoteControlLoader>` (словарь имя → модуль)     |
| `src/loaders/*.tsx`     | Загрузчики контролов (монтируют React-компонент в DOM)                                |
| `src/controls/*/`       | Сами React-контролы                                                                   |
| `public-path.js`        | Скрипт установки `__webpack_public_path__` из `document.currentScript['publicPath']`  |
| `package.json`          | dependencies (react, i18next) — для Module Federation shared-зависимостей             |

### Шаг 1.1: Плагин `SungeroRemoteComponentMetadataPlugin`

**Файл:** `node_modules/@directum/sungero-remote-component-metadata-plugin/index.js`

- **`getPublicName()`** — генерирует имя контейнера: `VendorName_ComponentName_ComponentVersion` (например `Directum_ReactExample_1_0`). Спецсимволы (`.` `-` `+`) заменяются на `_`.
- **`getHostApiVersion()`** — читает версию из `package.json` пакета `@directum/sungero-remote-component-types`.
- **`getMetadataFromManifest()`** — берёт `component.manifest.js`, добавляет поля `publicName` и `hostApiVersion`.
- **`apply(compiler)`** — эмитит `metadata.json` как ассет сборки.

### Шаг 1.2: Плагин `ModuleFederationPlugin`

**Конфиг в `webpack.config.mjs`:**

```js
new ModuleFederationPlugin({
  name: publicName, // "Directum_ReactExample_1_0"
  filename: 'remoteEntry.js', // точка входа для хоста
  exposes: {
    loaders: './component.loaders.ts', // реестр загрузчиков
    publicPath: './public-path.js' // скрипт __webpack_public_path__
  },
  shared: {
    'react': { requiredVersion: '18.2.0' },
    'react-dom': { requiredVersion: '18.2.0' },
    'i18next': { eager: false, singleton: true, requiredVersion: '23.11.5' }
  }
});
```

### Выходная директория сборки (`dist/`)

```
dist/
├── remoteEntry.js                            # Module Federation entry (содержит бутстрап + shared)
├── metadata.json                             # Метаданные (manifest + publicName + hostApiVersion)
├── Directum_ReactExample_1_0_1.0.js          # Точка входа public-path.js
├── index_1.0_[hash].js                       # Основной бандл (standalone)
└── chunks/                                   # Code-split чанки
    ├── src_loaders_*.js
    └── node_modules_*.js
```

### Что делает remoteEntry.js

- При загрузке регистрирует контейнер в глобальной области видимости: `window[publicName]` = объект контейнера.
- Контейнер реализует `IRemoteComponentContainer`:
  - `init(shareScope)` — принимает shared scope хоста (чтобы использовать react из хоста)
  - `get('loaders')` — возвращает асинхронную фабрику: `() => { default: Record<string, IRemoteControlLoader> }`
  - Для каждого чанка (загрузчика) создаётся отдельный async чанк

---

## Этап 2: Публикация собранных файлов на веб-сервер

### Структура на диске сервера

Файлы компонента размещаются в папке:

```
AppliedModules\{SolutionFullName}.RemoteComponents\{ComponentName}\
```

Например:

```
AppliedModules\MySolution.RemoteComponents\ReactExample\
├── remoteEntry.js
├── metadata.json
├── Directum_ReactExample_1_0_1.0.js
└── chunks/
```

### Серверная инфраструктура раздачи

| Файл                                                                                               | Назначение                                                                                                                                                   |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `SungeroServer.WebAPI/ApplicationServices/RemoteComponentsFilesProvider.cs`                        | Парсит URL `/remote-components/{name}/{id}/**`, по `id` ищет `RemoteComponentMetadata` в `MetadataService`, строит путь к папке через `PhysicalFileProvider` |
| `SungeroServer.WebAPI/App_Start/StaticContentExtensions.cs` — `ConfigureRemoteComponentsRouting()` | Регистрирует `UseFileServer` на path `/remote-components`                                                                                                    |
| `PublicAPI/Sungero.PublicAPI.V2/Controllers/RemoteComponentsController.cs`                         | Проксирует запросы с PublicAPI на WebAPI                                                                                                                     |
| `PublicAPI/Sungero.PublicAPI/Services/RemoteComponentsUriProvider.cs`                              | Формирует URL: `{WebApiHostUri}/{tenant}/remote-components/{name}/{id}/remoteEntry.js`                                                                       |

---

## Этап 3: Загрузка метаданных модулей при старте веб-клиента

### Шаг 3.1: Redux-хранилище (старый клиент)

- **`MetadataLoadedAction`** — action для сохранения метаданных всех модулей
- Редьюсер сохраняет `Array<IModuleMetadata>` в `state.explorer.modules`

### Шаг 3.2: C# → TypeScript модели

**C# серверная модель:** `SungeroServer.WebAPI/Models/Metadata/Remote/WebRemoteComponentMetadata.cs`

- Поля: `Id`, `Name`, `PublicName`, `ComponentVersion`, `Controls[]`, `HostApiVersion`

**TypeScript клиентская модель (генерируется):** `SungeroClient.Web/src/types/generated/models.ts`

- `IRemoteComponentMetadata`: `Id`, `Name`, `PublicName`, `ComponentVersion`, `Controls: Array<IRemoteControlMetadata>`, `HostApiVersion`
- `IRemoteControlMetadata`: `Id`, `Name`, `DisplayName`, `Loaders: Record<string, RemoteControlScope>`
- `RemoteControlScope`: `Card`, `Cover`, `Application`

### Шаг 3.3: Селекторы

- `SungeroClient.Web/src/modules/metadata/metadata-selectors.ts`
- **`getRemoteComponents`** — извлекает все `IRemoteComponentMetadata` из всех модулей
- **`getRemoteControls`** — извлекает все `IRemoteControlMetadata` из всех компонентов

---

## Этап 4: Инициализация контрола на обложке / в карточке

### Шаг 4.1: Компонент `<RemoteControl />`

Файл: `SungeroClient.Web/src/controls/remote-component/remote-control/remote-control.tsx`

Получает пропсы:

- `controlId: Guid` — идентификатор контрола (соответствует `IRemoteControlMetadata.Id`)
- `height`, `maxHeight`, `minHeight`, `needExpand` — размеры
- `propertyMetadata?: IPropertyMetadata` — для Card-контролов
- `entityCard?: IEntityCard` — сущность карточки
- `customParameters?: Record<string, CustomParameterValue>` — кастомные параметры (из обложки)
- `rawCustomParameters?: Array<RemoteControlCustomParameter>` — сырые параметры с AuthorizationPass

### Шаг 4.2: Хуки инициализации

Все хуки находятся в файле: `SungeroClient.Web/src/controls/remote-component/hooks.ts`

| Хук                                                         | Назначение                                                                                          |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `useRemoteComponentMetadataByControlId(controlId)`          | Поиск `IRemoteComponentMetadata` в Redux по `controlId` контрола                                    |
| `useContextRuntimeScope()`                                  | Определение scope (Card/Cover) по текущему контексту                                                |
| `useRemoteComponentContext(componentMetadata, logger)`      | Сборка `IRemoteComponentContext` (userId, culture, theme, clientId, tenant, moduleLicenses, logger) |
| `useRemoteControlHostApi(componentMetadata)`                | Создание `CardApiV1` или `CoverApiV1` через `RemoteComponentApiFactory`                             |
| `useRemoteControlLoaderArgumentsFactory(componentMetadata)` | Создание `LoaderArgumentsFactory` для формирования `ILoaderArgs`                                    |

---

## Этап 5: Загрузка remoteEntry.js

### Формирование URL и внедрение скрипта

Файл: `SungeroClient.Web/src/controls/remote-component/utils.ts`

```typescript
const publicPath = `${getCurrentOriginAndPathname()}/api/remote-components/${Name}/${Id}/`;
loadRemoteEntryScript(publicPath, componentVersion);
```

Функция `loadRemoteEntryScript()`:

1. Формирует URL: `${publicPath}remoteEntry.js?version=${version}`
2. Проверяет кеш — не загружен ли уже такой скрипт
3. **КРИТИЧЕСКИЙ ХАК:** `script['publicPath'] = publicPath` — передаёт URL для `__webpack_public_path__`
4. Создаёт `<script async>` и добавляет в `<head>`
5. Кеширует промис загрузки в `remoteEntryScriptLoadersCache[componentId]`

После загрузки:

- `public-path.js` выполняет: `__webpack_public_path__ = document.currentScript['publicPath']`
- Контейнер доступен: `window[PublicName]` (например `window.Directum_ReactExample_1_0`)

---

## Этап 6: Инициализация Module Federation и получение загрузчика

Хук `useRemoteControlLoader()` в `hooks.ts`:

```typescript
// 1. Инициализация sharing scope ХОСТА
await __webpack_init_sharing__('default');

// 2. Передача share scope в контейнер компонента
await remoteContainer.init(__webpack_share_scopes__.default);

// 3. Получение модуля 'loaders' — загружает code-split чанк component.loaders.ts
const controlLoaders = (
  await remoteContainer.get<Record<string, IRemoteControlLoader>>('loaders')
)().default;

// 4. Извлечение конкретного загрузчика по имени
const controlLoader = controlLoaders[loaderName];
```

**Выбор имени загрузчика** (`useLoaderName()`):

- По `controlId` находит контрол в `componentMetadata.Controls`
- В `Loaders: Record<string, RemoteControlScope>` ищет запись с scope == `runtimeScope`
- Возвращает ключ словаря — строку (например `"string-control-card-loader"`)

---

## Этап 7: Вызов `loader.default()` — финальный шаг

### Формирование `ILoaderArgs`

Файл: `SungeroClient.Web/src/controls/remote-component/api/loader-arguments-factory.ts`

```typescript
{
  container,                     // HTMLDivElement
  initialContext,                // IRemoteComponentContext (userId, culture, theme, ...)
  api,                           // IRemoteComponentApi (CardApiV1 или CoverApiV1)
  controlInfo: {
    propertyName,                // имя свойства (для Card)
    customParameters             // типизированный словарь (из обложки)
  }
}
```

### Вызов загрузчика

```typescript
cleanupCallback = await loader.default(args);
```

Загрузчик (со стороны компонента) монтирует React в DOM:

```typescript
export default (args: ILoaderArgs): Promise<ControlCleanupCallback> => {
  const root = createRoot(args.container);
  root.render(<MyControl initialContext={...} api={...} controlInfo={...} />);
  return Promise.resolve(() => root.unmount());
};
```

---

## Связывание имён: manifest → webpack → хост

```
component.manifest.js
  controls[0].loaders[0].name = "string-control-card-loader"
  controls[0].loaders[0].scope = "Card"
         │
         ▼
SungeroRemoteComponentMetadataPlugin → metadata.json
         │
         ▼
Сервер: WebRemoteComponentMetadata.Controls[0].Loaders = { "string-control-card-loader": Card }
         │
         ▼
Клиент: IRemoteControlMetadata.Loaders: Record<string, RemoteControlScope>
  useLoaderName() → по scope "Card" выбирает ключ "string-control-card-loader"
         │
         ▼
ModuleFederationPlugin.exposes: { loaders: './component.loaders.ts' }
         │
         ▼
component.loaders.ts: { 'string-control-card-loader': StringControlCardLoader }
         │
         ▼
container.get('loaders') → loaders['string-control-card-loader'] → loader.default(args)
```

---

## Shared-зависимости

Хост и remote-компонент используют **одни и те же экземпляры** библиотек через Module Federation shared scope:

| Библиотека | Версия   | Механизм                            |
| ---------- | -------- | ----------------------------------- |
| react      | ^18.2.0  | MF shared                           |
| react-dom  | ^18.2.0  | MF shared                           |
| i18next    | ^23.11.5 | MF shared (singleton, eager: false) |

**Как работает:** хост инициализирует `__webpack_init_sharing__('default')` → передаёт `__webpack_share_scopes__.default` в `container.init()` → при `import React` remote-компонент берёт модуль из хоста.

---

## Ключевые файлы хоста (Sungero)

### Клиент (SungeroClient.Web)

| Файл                                                                    | Назначение                                                                         |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `src/controls/remote-component/hooks.ts`                                | Все хуки загрузки                                                                  |
| `src/controls/remote-component/utils.ts`                                | `loadRemoteEntryScript()`, `getRemoteComponentContainer()`                         |
| `src/controls/remote-component/types.ts`                                | `IRemoteComponentContainer`, `WebpackShareScope`, `IRemoteControlUpdateDispatcher` |
| `src/controls/remote-component/remote-control/remote-control.tsx`       | React-компонент RemoteControl                                                      |
| `src/controls/remote-component/api/loader-arguments-factory.ts`         | `LoaderArgumentsFactory.createArguments()`                                         |
| `src/controls/remote-component/api/remote-component-api-factory.ts`     | `RemoteComponentApiFactory`                                                        |
| `src/controls/remote-component/api/remote-component-context-factory.ts` | `RemoteComponentContextFactory`                                                    |
| `src/controls/remote-component/api/v1/remote-component-api.ts`          | Базовый `RemoteComponentApiV1`                                                     |
| `src/controls/remote-component/api/v1/remote-component-cover-api.ts`    | `RemoteComponentCoverApiV1`                                                        |
| `src/controls/remote-component/api/v1/remote-component-card-api.ts`     | `RemoteComponentCardApiV1`                                                         |
| `src/controls/remote-component/api/v1/types.ts`                         | `IInternalRemoteComponentCoverApiV1`, `IInternalRemoteComponentCardApiV1`          |
| `src/modules/metadata/metadata-selectors.ts`                            | `getRemoteComponents`, `getRemoteControls`                                         |
| `src/modules/explorer/explorer-actions.ts`                              | `loadMetadata()` — загрузка метаданных при старте                                  |
| `src/types/generated/models.ts`                                         | `IRemoteComponentMetadata`, `IRemoteControlMetadata`, `RemoteControlScope`         |
| `src/utils/location-utils.ts`                                           | `getCurrentOriginAndPathname()`                                                    |

### Сервер (SungeroServer.WebAPI / PublicAPI)

| Файл                                                                         | Назначение                                               |
| ---------------------------------------------------------------------------- | -------------------------------------------------------- |
| `SungeroServer.WebAPI/App_Start/StaticContentExtensions.cs`                  | `ConfigureRemoteComponentsRouting` — регистрация раздачи |
| `SungeroServer.WebAPI/ApplicationServices/RemoteComponentsFilesProvider.cs`  | `RemoteComponentsFilesProvider` — поиск файлов на диске  |
| `SungeroServer.WebAPI/Models/Metadata/Remote/WebRemoteComponentMetadata.cs`  | API-модель метаданных                                    |
| `SungeroServer.WebAPI/Converters/RemoteComponentMetadataToDtoConverter.cs`   | Конвертер метаданных                                     |
| `PublicAPI/Sungero.PublicAPI.V2/Controllers/RemoteComponentsController.cs`   | Прокси-контроллер                                        |
| `PublicAPI/Sungero.PublicAPI/Services/RemoteComponentsUriProvider.cs`        | Формирование URL для remoteEntry                         |
| `PublicAPI/Sungero.PublicAPI.V2/Converters/CoverConverter.cs`                | `links.remoteEntry` для обложки                          |
| `PublicAPI/Sungero.PublicAPI.V2/Converters/WebInplaceFormLayoutConverter.cs` | `links.remoteEntry` для карточки                         |
