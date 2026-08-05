import React from 'react';
import {
  ControlUpdateHandler,
  IChildEntity,
  IChildEntityCollection,
  IEntity,
  IRemoteComponentCardApi,
  IRemoteComponentContext,
  IRemoteControlInfo
} from '@directum/sungero-remote-component-types';
import { useTranslation } from 'react-i18next';

import { useToast } from '../../shared/hooks/use-toast';
import { setLoggerName } from '../../shared/utils/set-logger-name';
import { IVersionEntity } from './types/child-entity-types';

const DEFAULT_CULTURE = 'en';

/**
 * Действия, у которых хост не поддерживает проверку CanExecute.
 *
 * ⚠️ ВАЖНО: Save — нестандартное действие. Метод `canExecuteAction('Save')`
 * может вернуть непредсказуемое значение или вызвать ошибку хоста.
 * В реальном коде всегда проверяйте `canExecuteAction` для ВСЕХ остальных
 * действий — без проверки хост отклонит выполнение из-за прав доступа
 * или состояния сущности.
 */
const ACTIONS_WITHOUT_CAN_EXECUTE = new Set(['Save']);

interface IKnownCollectionRow {
  [columnKey: string]: string | number;
}

/** Конфиг известной коллекции — универсальное описание колонок, извлечения строк и code-sample. */
interface IKnownCollectionConfig {
  columns: { key: string; labelKey: string }[];
  extractRows: (
    collection: IChildEntityCollection<IEntityWithProperties, IChildEntityWithProperties>
  ) => IKnownCollectionRow[];
  codeSample: (collectionName: string) => string;
  readOnly: boolean;
}

/** Данные известной коллекции, передаваемые в секцию. */
export interface IKnownCollectionData {
  name: string;
  columns: { key: string; labelKey: string }[];
  rows: IKnownCollectionRow[];
  codeSample: string;
  readOnly: boolean;
}

const KNOWN_COLLECTION_CONFIGS: Record<string, IKnownCollectionConfig> = {
  Versions: {
    columns: [
      { key: 'id', labelKey: 'demo.versionTable.id' },
      { key: 'number', labelKey: 'demo.versionTable.number' },
      { key: 'author', labelKey: 'demo.versionTable.author' },
      { key: 'created', labelKey: 'demo.versionTable.created' },
      { key: 'associatedApp', labelKey: 'demo.versionTable.associatedApp' }
    ],
    extractRows: collection =>
      collection.map((item: unknown) => {
        const v = item as IVersionEntity;
        return {
          id: v.Id,
          number: v.Number,
          author: v.Author?.DisplayValue ?? '',
          created: String(v.Created ?? ''),
          associatedApp: v.AssociatedApplication?.DisplayValue ?? ''
        };
      }),
    codeSample:
      collectionName => `// ❌ Нет универсального способа прочитать поля дочерней сущности.
// Дочерние сущности — прокси-объекты хоста. Доступ к свойствам
// возможен только через прямое обращение entity.SomeField.
// entity['SomeField'], Object.keys() и for...in не работают.
// Единственный правильный подход — статический TypeScript-интерфейс,
// расширяющий IChildEntity. Контрол должен знать структуру
// коллекции на этапе сборки.
//
// Пример статического интерфейса для Версий:
interface IVersion extends IChildEntity<IEntity> {
  Number: number;
  Author: INavigationPropertyValue;
  Created: Date;
}
const col = entity.${collectionName} as IChildEntityCollection<IEntity, IVersion>;

// С коллекцией работают все стандартные методы:
col.length;  // количество элементов
col.forEach(v => console.log(v.Number, v.Author.DisplayValue));
col.filter(v => v.Number > 1);
col.find(v => v.Author?.DisplayValue === 'Иванов');
col.map(v => v.Id);
col.sort((a, b) => b.Number - a.Number);

// ⚠️ Свойство-коллекция ${collectionName} управляется хостом —
// добавление и удаление элементов недоступно для стороннего контрола.
// Методы API показаны для ознакомления, мутации отключены.`,
    readOnly: true
  }
};

const ActionStatus = {
  Idle: 'idle',
  Pending: 'pending',
  Success: 'success',
  Error: 'error'
} as const;

type ActionStatusValue = (typeof ActionStatus)[keyof typeof ActionStatus];

/**
 * Расширение IEntity индексной сигнатурой для динамического доступа к свойствам.
 * Хост возвращает прокси-объект, свойства которого известны только в рантайме —
 * строгая типизация через дженерик возможна, но для демо нужен универсальный доступ.
 */
export interface IEntityWithProperties extends IEntity {
  [property: string]: unknown;
}

export interface IChildEntityWithProperties extends IChildEntity<IEntityWithProperties> {
  [property: string]: unknown;
}

/** Результат хука useCardApi — все данные и обработчики для демонстрации Card API. */
export interface ICardApiResult {
  context: IRemoteComponentContext;
  updateCount: number;
  lastUpdateTime: string | null;
  toasts: ReturnType<typeof useToast>['toasts'];
  entity: IEntityWithProperties;
  propertyName: string;
  propertyValue: string;
  isPropertyEnabled: boolean;
  onChangeProperty: (value: string) => Promise<void>;
  logCount: { info: number; warn: number; error: number };
  onLog: (level: 'info' | 'warn' | 'error') => void;
  settings: Record<string, string> | null;
  settingsLoading: boolean;
  onLoadSettings: () => Promise<void>;
  actionName: string;
  onActionNameChange: (name: string) => void;
  canExecute: boolean | null;
  isNonStandardAction: boolean;
  actionStatus: ActionStatusValue;
  onExecuteAction: () => Promise<void>;
  renderCrash: boolean;
  onThrowRenderError: () => void;
  onThrowAsyncError: () => void;
  onSafeAsyncCall: () => Promise<void>;
  safeAsyncResult: 'idle' | 'success' | 'error';
  collectionName: string | null;
  collectionNames: string[];
  onCollectionNameChange: (name: string) => void;
  collectionLength: number;
  knownCollectionData: IKnownCollectionData | null;
  collResult: string;
  onCollectionAddNew: () => Promise<void>;
  onCollectionRemoveLast: () => Promise<void>;
  onCollectionForEach: () => void;
  onCollectionFilter: () => void;
  onCollectionFind: () => void;
  onCollectionMap: () => void;
  onCollectionSort: () => void;
}

/**
 * Хук, инкапсулирующий всю логику демонстрации Card API.
 *
 * Покрывает: получение сущности, изменение свойств, дочерние коллекции,
 * выполнение действий, логирование, настройки, обработку ошибок,
 * подписку на onControlUpdate.
 *
 * Важно: прокси сущности инвалидируется хостом при каждом onControlUpdate —
 * всегда перезапрашивайте entity через api.getEntity(), не сохраняйте ссылку.
 */
export function useCardApi(
  initialContext: IRemoteComponentContext,
  api: IRemoteComponentCardApi,
  controlInfo: IRemoteControlInfo
): ICardApiResult {
  const [context, setContext] = React.useState(initialContext);
  const [entity, setEntity] = React.useState<IEntityWithProperties>(() =>
    api.getEntity<IEntityWithProperties>()
  );

  const currentCulture = context.currentCulture ?? DEFAULT_CULTURE;
  const { i18n } = useTranslation();

  setLoggerName(context.logger, 'CardApiDemo');

  React.useEffect(() => {
    i18n.changeLanguage(currentCulture);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentCulture]);

  const [updateCount, setUpdateCount] = React.useState(0);
  const [lastUpdateTime, setLastUpdateTime] = React.useState<string | null>(null);

  const { toasts, addToast } = useToast();

  // Счётчик через useRef — не триггерит пересоздание handleControlUpdate,
  // в отличие от updateCount в стейте (избегаем лишних перерендеров).
  const uiUpdateCountRef = React.useRef(0);

  const handleControlUpdate: ControlUpdateHandler = React.useCallback(
    updatedContext => {
      uiUpdateCountRef.current++;
      setEntity(api.getEntity<IEntityWithProperties>());
      setContext(updatedContext);
      setUpdateCount(uiUpdateCountRef.current);
      setLastUpdateTime(new Date().toLocaleTimeString());
      addToast('info', `onControlUpdate #${uiUpdateCountRef.current}`);
    },
    [api, addToast]
  );
  // Подписка с очисткой: без cleanup обработчик останется на api после размонтирования,
  // что приведёт к утечке памяти и попыткам обновить состояние несуществующего компонента.
  React.useEffect(() => {
    api.onControlUpdate = handleControlUpdate;
    return () => {
      api.onControlUpdate = undefined;
    };
  }, [handleControlUpdate, api]);

  const propertyName = React.useMemo(() => {
    // Если хост передал propertyName через controlInfo — используем его.
    // Иначе автоопределяем: берём первое enabled-свойство из State.Properties.
    if (controlInfo.propertyName) return controlInfo.propertyName;
    const stateMap = new Map(entity.State.Properties?.map(s => [s.Name, s]) ?? []);
    for (const prop of entity.Info.properties) {
      const state = stateMap.get(prop.name);
      if (state?.IsEnabled) return prop.name;
    }
    return '';
  }, [controlInfo.propertyName, entity.Info.properties, entity.State.Properties]);

  const propertyState = entity.State.Properties?.find(p => p.Name === propertyName);
  const isLocked =
    entity.LockInfo &&
    entity.LockInfo.IsLocked &&
    (!entity.LockInfo.IsLockedByMe || !entity.LockInfo.IsLockedHere);
  const isPropertyEnabled =
    entity.State.IsEnabled && (propertyState?.IsEnabled ?? false) && !isLocked;

  const [propertyValue, setPropertyValue] = React.useState(
    () => (entity[propertyName] as string | undefined) ?? ''
  );
  React.useEffect(() => {
    setPropertyValue((entity[propertyName] as string | undefined) ?? '');
  }, [entity, propertyName]);

  const onChangeProperty = React.useCallback(
    async (newValue: string) => {
      if (!propertyName) return;
      // Прямое присваивание entity[propertyName] = value не работает:
      // сущность — прокси, изменения должны идти только через changeProperty.
      await entity.changeProperty(propertyName, newValue);
    },
    [entity, propertyName]
  );

  const [logCount, setLogCount] = React.useState({
    info: 0,
    warn: 0,
    error: 0
  });
  const onLog = React.useCallback(
    (level: 'info' | 'warn' | 'error') => {
      const message = `CardApiDemo: test ${level} message at ${new Date().toISOString()}`;
      if (level === 'error') {
        context.logger.error(new Error(message), message);
      } else if (level === 'warn') {
        context.logger.warning(message);
      } else {
        context.logger.info(message);
      }
      setLogCount(c => ({ ...c, [level]: c[level] + 1 }));
    },
    [context.logger]
  );

  const [settings, setSettings] = React.useState<Record<string, string> | null>(null);
  const [settingsLoading, setSettingsLoading] = React.useState(false);
  const onLoadSettings = React.useCallback(async () => {
    setSettingsLoading(true);
    try {
      const result = await api.getSettings();
      setSettings(result);
    } finally {
      setSettingsLoading(false);
    }
  }, [api]);

  const [actionName, setActionName] = React.useState('');
  const [actionStatus, setActionStatus] = React.useState<ActionStatusValue>(ActionStatus.Idle);

  const isNonStandardAction = actionName ? ACTIONS_WITHOUT_CAN_EXECUTE.has(actionName) : false;
  // Для нестандартных действий canExecuteAction не вызывается — вместо boolean отображается null.
  const canExecute = actionName && !isNonStandardAction ? api.canExecuteAction(actionName) : null;

  const onActionNameChange = React.useCallback((name: string) => {
    setActionName(name);
    setActionStatus(ActionStatus.Idle);
  }, []);

  const onExecuteAction = React.useCallback(async () => {
    if (!actionName) return;
    // canExecuteAction обязателен для всех действий, кроме нестандартных
    if (!isNonStandardAction && !api.canExecuteAction(actionName)) {
      setActionStatus(ActionStatus.Error);
      return;
    }
    setActionStatus(ActionStatus.Pending);
    try {
      await api.executeAction(actionName);
      setActionStatus(ActionStatus.Success);
    } catch {
      setActionStatus(ActionStatus.Error);
    }
  }, [api, actionName, isNonStandardAction]);

  const [renderCrash, setRenderCrash] = React.useState(false);

  const onThrowRenderError = React.useCallback(() => {
    setRenderCrash(true);
  }, []);

  const onThrowAsyncError = React.useCallback(() => {
    setTimeout(() => {
      throw new Error('Async error: not caught by ErrorBoundary');
    }, 0);
  }, []);

  const [safeAsyncResult, setSafeAsyncResult] = React.useState<'idle' | 'success' | 'error'>(
    'idle'
  );

  const onSafeAsyncCall = React.useCallback(async () => {
    setSafeAsyncResult('idle');
    try {
      await Promise.reject(new Error('Caught async error'));
    } catch (error) {
      context.logger.error(error as Error, 'Safe async call caught an error');
      setSafeAsyncResult('error');
      return;
    }
    setSafeAsyncResult('success');
  }, [context.logger]);

  // Коллекции определяются по метаданным: свойство считается коллекцией,
  // если его тип содержит 'collection' (регистронезависимо).
  const collectionNames = React.useMemo(() => {
    return entity.Info.properties.reduce<string[]>((names, p) => {
      if (p.type.toLowerCase().includes('collection')) names.push(p.name);
      return names;
    }, []);
  }, [entity.Info.properties]);

  const [collectionName, setCollectionName] = React.useState<string | null>(null);

  // Автовыбор первой коллекции при инициализации.
  // Если controlInfo.propertyName совпадает с коллекцией — используем её,
  // иначе берём первую из списка. Не перезаписываем уже выбранную коллекцию.
  React.useEffect(() => {
    if (collectionNames.length > 0 && !collectionName) {
      const propName = controlInfo.propertyName;
      const known = collectionNames.find(n => n in KNOWN_COLLECTION_CONFIGS);
      setCollectionName(
        propName && collectionNames.includes(propName) ? propName : (known ?? collectionNames[0])
      );
    }
  }, [collectionNames, collectionName, controlInfo.propertyName]);

  const collection = collectionName
    ? (entity[collectionName] as
        IChildEntityCollection<IEntityWithProperties, IChildEntityWithProperties> | undefined)
    : undefined;
  const collectionLength = collection?.length ?? 0;

  const knownCollectionData = React.useMemo((): IKnownCollectionData | null => {
    if (!collectionName || !collection) return null;
    const config = KNOWN_COLLECTION_CONFIGS[collectionName];
    if (!config) return null;
    return {
      name: collectionName,
      columns: config.columns,
      rows: config.extractRows(collection),
      codeSample: config.codeSample(collectionName),
      readOnly: config.readOnly
    };
  }, [collectionName, collection]);

  const [collResult, setCollResult] = React.useState('');

  // После мутирующих операций (addNew, remove) необходимо перезапросить сущность —
  // коллекция внутри прокси обновляется только через getEntity.
  const onCollectionAddNew = React.useCallback(async () => {
    if (!collection) return;
    try {
      await collection.addNew();
      setEntity(api.getEntity<IEntityWithProperties>());
      setCollResult('addNew: success');
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      context.logger.error(error instanceof Error ? error : new Error(message), message);
      addToast('error', `collection.addNew failed: ${message}`);
      setCollResult(`addNew error: ${message}`);
    }
  }, [collection, api, context.logger, addToast]);

  const onCollectionRemoveLast = React.useCallback(async () => {
    if (!collection || collection.length === 0) return;
    try {
      const items = collection.filter(() => true);
      const lastItem = items.at(-1);
      if (lastItem) {
        await collection.remove(lastItem);
      }
      setEntity(api.getEntity<IEntityWithProperties>());
      setCollResult('remove: success');
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      context.logger.error(error instanceof Error ? error : new Error(message), message);
      addToast('error', `collection.remove failed: ${message}`);
      setCollResult(`remove error: ${message}`);
    }
  }, [collection, api, context.logger, addToast]);

  const onCollectionForEach = React.useCallback(() => {
    if (!collection) return;

    setCollResult(`forEach: ${collection.length} elements`);
  }, [collection]);

  const onCollectionFilter = React.useCallback(() => {
    if (!collection) return;
    const filtered = collection.filter((_item, i) => i % 2 === 0);
    setCollResult(
      `filter((_, i) => i % 2 === 0): ${filtered.length} of ${collection.length} matched`
    );
  }, [collection]);

  const onCollectionFind = React.useCallback(() => {
    if (!collection) return;
    const found = collection.find((_item, i) => i > 0);
    setCollResult(
      found ? `find((_, i) => i > 0): Id = ${found.Id}` : 'find((_, i) => i > 0): not found'
    );
  }, [collection]);

  const onCollectionMap = React.useCallback(() => {
    if (!collection) return;
    const indices = collection.map((_item, i) => i);
    setCollResult(`map((_, i) => i): [${indices.join(', ')}]`);
  }, [collection]);

  const onCollectionSort = React.useCallback(() => {
    if (!collection) return;
    const shuffled = collection.sort(() => Math.random() - 0.5);
    const ids = shuffled.map(item => item.Id);
    setCollResult(`sort(() => random): [${ids.join(', ')}]`);
  }, [collection]);

  return {
    context,
    updateCount,
    lastUpdateTime,
    toasts,
    entity,
    propertyName,
    propertyValue,
    isPropertyEnabled,
    onChangeProperty,
    logCount,
    onLog,
    settings,
    settingsLoading,
    onLoadSettings,
    actionName,
    onActionNameChange,
    canExecute,
    isNonStandardAction,
    actionStatus,
    onExecuteAction,
    renderCrash,
    onThrowRenderError,
    onThrowAsyncError,
    onSafeAsyncCall,
    safeAsyncResult,
    collectionName,
    collectionNames,
    onCollectionNameChange: setCollectionName,
    collectionLength,
    knownCollectionData,
    collResult,
    onCollectionAddNew,
    onCollectionRemoveLast,
    onCollectionForEach,
    onCollectionFilter,
    onCollectionFind,
    onCollectionMap,
    onCollectionSort
  };
}
