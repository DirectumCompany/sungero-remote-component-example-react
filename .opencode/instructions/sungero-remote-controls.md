# Sungero Remote Control Project

## Что за проект перед тобой

Проект — это **сторонний контрол (RemoteControl)** для платформы Sungero (Directum RX).
Он разрабатывается как самостоятельное React-приложение и встраивается в веб-клиент Sungero
через микрофронтендную архитектуру (Webpack Module Federation).

## Архитектурные принципы

- **Разделение на контролы и загрузчики.**
  Контрол (Control) — это React-компонент с бизнес-логикой и UI.
  Загрузчик (Loader) — это адаптер, который встраивает контрол в DOM,
  связывает его с контекстом и API платформы, преобразует пропсы.
  В проекте всегда присутствуют оба слоя.
- **Контрол не знает о платформе.**
  Контрол получает все данные через пропсы и callback-и.
  Он не должен напрямую обращаться к глобальным объектам Sungero,
  API или DOM вне своего контейнера.
- **Загрузчик — единственная точка связи с платформой.**
  Загрузчик получает `initialContext`, `api`, `container`, `controlInfo`
  и передаёт в контрол только то, что нужно для UI/логики.
- **Рантайм-контекст (Scope).**
  Контрол может работать в одном из контекстов:
  - `Card` — карточка сущности
  - `Cover` — обложка модуля
  - `Application` — уровень приложения (редко)
    Для разных контекстов используются разные интерфейсы API
    (`RemoteComponentCardApiV1`, `RemoteComponentCoverApiV1`, `RemoteApplicationApiV1`).
- **Прокси для изменения свойств.**
  Для контролов в контексте карточки хост передаёт прокси-объект
  с перехваченным сеттером. Изменение свойств через этот прокси
  обрабатывается аналогично изменению свойств в веб-клиенте.
  Контрол не должен мутировать свойства напрямую в обход прокси.

## Ограничения

- **CSS не изолирован.**
  Стили контрола могут влиять на стили веб-клиента и наоборот.
  Shadow DOM не используется. Следует обеспечивать изоляцию через:
  CSS-модули, префиксную нотацию (BEM, уникальный префикс) или аналоги.
  Запрещено обнуление глобальных стилей (* { margin: 0; padding: 0; }).
- **Module Federation.**
  Проект собирается как удалённый модуль. Импорты из хоста
  (например, React) обычно расшарены и не должны дублироваться в бандл.
  В webpack.config.js необходима корректная настройка shared.
- **Манифест (`component.manifest.js`).**
  Содержит vendorName, componentName, componentVersion, controls,
  имена загрузчиков. Имена загрузчиков в манифесте должны совпадать
  с фактическими именами экспортируемых загрузчиков из `component.loaders.ts`.
- **Типизация через `@directum/sungero-remote-component-types`.**
  Все загрузчики и контролы должны использовать типы из этого пакета.
  Не должно быть самодельных типов, дублирующих описанные ниже.

## Типы из пакета @directum/sungero-remote-component-types

### Common (общие)

```typescript
namespace Common {
  export interface ILogger {
    info(message: string): void;
    warn(message: string): void;
    error(message: string): void;
  }

  export interface IModuleLicense {
    moduleName: string;
    isLicensed: boolean;
  }

  export type Theme = 'light' | 'dark';

  export interface IRemoteControlInfo {
    controlId: string;
    controlName: string;
    // дополнительные поля при необходимости
  }

  export interface ILoaderArgsBase {
    // базовая информация, общая для всех загрузчиков
  }
}
```

## Контекст (IRemoteComponentContext)

```typescript
interface IRemoteComponentContext {
  userId: number | null;
  currentCulture: string | null;
  theme: Common.Theme;
  clientId: string | null;
  tenant: string | null;
  moduleLicenses: Common.IModuleLicense[];
  logger: Common.ILogger;
}
```

## API хостового приложения

```typescript
interface IRemoteComponentApi {
  // базовые методы могут быть пустыми, конкретные реализации для scope
}

interface RemoteComponentCardApiV1 extends IRemoteComponentApi {
  // методы для работы в контексте карточки
}

interface RemoteComponentCoverApiV1 extends IRemoteComponentApi {
  // методы для работы в контексте обложки
}

interface RemoteApplicationApiV1 extends IRemoteComponentApi {
  // методы для работы на уровне приложения
}
```

## Загрузчик

```typescript
interface ILoaderArgs {
  container: HTMLElement;
  initialContext: IRemoteComponentContext;
  api: IRemoteComponentApi; // будет уточнён до конкретного API в зависимости от scope
  controlInfo: Common.IRemoteControlInfo;
}

interface IRemoteControlLoader {
  // загрузчик контрола, сигнатура может варьироваться
  load(args: ILoaderArgs): void;
}
```

## Метаданные

```typescript
interface IRemoteControlLoaderMetadata {
  name: string; // имя загрузчика
  // возможно другие поля
}

interface IRemoteControlMetadata {
  id: string; // Guid
  name: string;
  loaders: IRemoteControlLoaderMetadata[];
}

interface IRemoteComponentMetadata {
  vendorName: string;
  componentName: string;
  componentVersion: string;
  controls: IRemoteControlMetadata[];
  hostApiVersion?: string;
}
```

## Области встраивания (enum)

```typescript
enum RemoteControlScope {
  APPLICATION = 'Application',
  CARD = 'Card',
  COVER = 'Cover'
}
```

## Настройки RemoteComponent (getSettings)

Контрол может получить настройки от хоста через `api.getSettings()`, который возвращает `Promise<Record<string, string>>`.

### Источники настроек на бэкенде

Бэкенд-логика находится в `SungeroServer.WebAPI/Settings/RemoteComponentSettings.cs` (индексатор `this[componentName]`).
Настройки собираются из двух источников:

### 1. Глобальные настройки (доступны всем контролам)

Читаются как отдельные ключи верхнего уровня из `config.yaml`:

- `PUBLIC_API_HOST_URL` — URL публичного API
- `INTEGRATION_SERVICE_URL` — URL сервиса интеграции

Эти настройки **всегда** добавляются в ответ `getSettings()` для любого компонента, независимо от наличия покомпонентных настроек.

### 2. Покомпонентные настройки (для конкретного контрола)

Читаются из XML-блока `REMOTE_COMPONENT_SETTINGS` в `config.yaml`. Формат:

```yaml
REMOTE_COMPONENT_SETTINGS:
  - name: MyComponent
    someSetting: value1
    anotherSetting: value2
```

Фильтрация происходит по атрибуту `name`, который должен совпадать с именем компонента (из манифеста).

### Правило для контролов

Контрол **не должен** обращаться к глобальным объектам (`window`, `window.parent`) для получения `PUBLIC_API_HOST_URL`, `INTEGRATION_SERVICE_URL` или любых других настроек. Единственный правильный способ — использовать `api.getSettings()`.

Любое React-приложение в данной кодовой базе является сторонним контролом и должно
соответствовать описанной архитектуре.
