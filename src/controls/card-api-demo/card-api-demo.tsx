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
import { ErrorBoundary, FallbackProps } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';

import '../../../i18n';

import CardApiDemoView from './card-api-demo-view';
import ToastContainer, { IToast } from '../../shared/components/toast';

const DEFAULT_CULTURE = 'en';

interface IEntityWithProperties extends IEntity {
  [property: string]: unknown;
}

interface IChildEntityWithProperties extends IChildEntity<IEntityWithProperties> {
  [property: string]: unknown;
}

interface IProps {
  initialContext: IRemoteComponentContext;
  api: IRemoteComponentCardApi;
  controlInfo: IRemoteControlInfo;
}

const CardApiDemo: React.FC<IProps> = ({ initialContext, api, controlInfo }) => {
  const [context, setContext] = React.useState(initialContext);
  const [entity, setEntity] = React.useState<IEntityWithProperties>(
    () => api.getEntity<IEntityWithProperties>()
  );

  const currentCulture = context.currentCulture ?? DEFAULT_CULTURE;
  const { i18n } = useTranslation();
  React.useEffect(() => {
    i18n.changeLanguage(currentCulture);
  }, [currentCulture, i18n]);

  const [updateCount, setUpdateCount] = React.useState(0);
  const [lastUpdateTime, setLastUpdateTime] = React.useState<string | null>(null);

  let toastIdCounter = 0;
  const [toasts, setToasts] = React.useState<IToast[]>([]);

  const addToast = React.useCallback((type: IToast['type'], message: string) => {
    const id = String(++toastIdCounter);
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const handleControlUpdate: ControlUpdateHandler = React.useCallback(
    updatedContext => {
      const newCount = updateCount + 1;
      setEntity(api.getEntity<IEntityWithProperties>());
      setContext(updatedContext);
      setUpdateCount(newCount);
      setLastUpdateTime(new Date().toLocaleTimeString());
      addToast('info', `onControlUpdate #${newCount}`);
    },
    [api, updateCount, addToast]
  );
  api.onControlUpdate = handleControlUpdate;

  const [operationStatus, setOperationStatus] = React.useState<
    'idle' | 'pending' | 'success' | 'error'
  >('idle');

  const propertyName = React.useMemo(() => {
    if (controlInfo.propertyName) return controlInfo.propertyName;
    for (const prop of entity.Info.properties) {
      const state = entity.State.Properties?.find(s => s.Name === prop.name);
      if (state?.IsEnabled) return prop.name;
    }
    return '';
  }, [controlInfo.propertyName, entity.Info.properties, entity.State.Properties]);

  const propertyState = entity.State.Properties?.find(p => p.Name === propertyName);
  const isLocked =
    entity.LockInfo &&
    entity.LockInfo.IsLocked &&
    (!entity.LockInfo.IsLockedByMe || !entity.LockInfo.IsLockedHere);
  const isPropertyEnabled = (propertyState?.IsEnabled ?? false) && !isLocked;

  const [propertyValue, setPropertyValue] = React.useState(
    () => (entity[propertyName] as string | undefined) ?? ''
  );
  React.useEffect(() => {
    setPropertyValue((entity[propertyName] as string | undefined) ?? '');
  }, [entity, propertyName]);

  const handleChangeProperty = React.useCallback(
    async (newValue: string) => {
      if (!propertyName) return;
      await entity.changeProperty(propertyName, newValue);
      setPropertyValue(newValue);
    },
    [entity, propertyName]
  );

  const handleTouchProperty = React.useCallback(async () => {
    if (!propertyName) return;
    setOperationStatus('pending');
    try {
      await entity.changeProperty(propertyName, (entity[propertyName] as string | undefined) ?? '');
      setOperationStatus('success');
    } catch {
      setOperationStatus('error');
    }
  }, [entity, controlInfo, propertyName]);

  const [logCount, setLogCount] = React.useState({ info: 0, warn: 0, error: 0 });
  const handleLog = React.useCallback(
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
  const handleLoadSettings = React.useCallback(async () => {
    setSettingsLoading(true);
    try {
      const result = await api.getSettings();
      setSettings(result);
    } finally {
      setSettingsLoading(false);
    }
  }, [api]);

  const [actionName, setActionName] = React.useState('');
  const [actionStatus, setActionStatus] = React.useState<
    'idle' | 'pending' | 'success' | 'error'
  >('idle');
  const canExecute = actionName ? api.canExecuteAction(actionName) : null;

  const handleActionNameChange = React.useCallback((name: string) => {
    setActionName(name);
    setActionStatus('idle');
  }, []);

  const handleExecuteAction = React.useCallback(async () => {
    if (!actionName) return;
    if (!api.canExecuteAction(actionName)) {
      setActionStatus('error');
      return;
    }
    setActionStatus('pending');
    try {
      await api.executeAction(actionName);
      setActionStatus('success');
    } catch {
      setActionStatus('error');
    }
  }, [api, actionName]);

  const [renderCrash, setRenderCrash] = React.useState(false);

  const handleThrowRenderError = React.useCallback(() => {
    setRenderCrash(true);
  }, []);

  const handleThrowAsyncError = React.useCallback(() => {
    setTimeout(() => {
      throw new Error('Async error: not caught by ErrorBoundary');
    }, 0);
  }, []);

  const [safeAsyncResult, setSafeAsyncResult] = React.useState<
    'idle' | 'success' | 'error'
  >('idle');

  const handleSafeAsyncCall = React.useCallback(async () => {
    setSafeAsyncResult('idle');
    try {
      await Promise.reject(new Error('Caught async error'));
    } catch (err) {
      context.logger.error(err as Error, 'Safe async call caught an error');
      setSafeAsyncResult('error');
      return;
    }
    setSafeAsyncResult('success');
  }, [context.logger]);

  const collectionNames = React.useMemo(() => {
    return entity.Info.properties
      .filter(p => p.type.toLowerCase().includes('collection'))
      .map(p => p.name);
  }, [entity.Info.properties]);

  const [selectedCollectionName, setSelectedCollectionName] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (collectionNames.length > 0 && !selectedCollectionName) {
      setSelectedCollectionName(
        collectionNames.includes(controlInfo.propertyName ?? '')
          ? controlInfo.propertyName!
          : collectionNames[0]
      );
    }
  }, [collectionNames, selectedCollectionName, controlInfo.propertyName]);

  const collection = selectedCollectionName
    ? (entity[selectedCollectionName] as
        | IChildEntityCollection<IEntityWithProperties, IChildEntityWithProperties>
        | undefined)
    : undefined;
  const collectionLength = collection?.length ?? 0;

  const [collResult, setCollResult] = React.useState('');

  const handleCollectionAddNew = React.useCallback(async () => {
    if (!collection) return;
    await collection.addNew();
    setEntity(api.getEntity<IEntityWithProperties>());
  }, [collection, api]);

  const handleCollectionRemoveLast = React.useCallback(async () => {
    if (!collection || collection.length === 0) return;
    const items = collection.filter(() => true);
    await collection.remove(items[items.length - 1]);
    setEntity(api.getEntity<IEntityWithProperties>());
  }, [collection, api]);

  const handleCollectionForEach = React.useCallback(() => {
    if (!collection) return;
    let c = 0;
    collection.forEach(() => c++);
    setCollResult(`forEach: ${c} elements`);
  }, [collection]);

  const handleCollectionFilter = React.useCallback(() => {
    if (!collection) return;
    const filtered = collection.filter((_item, i) => i % 2 === 0);
    setCollResult(
      `filter((_, i) => i % 2 === 0): ${filtered.length} of ${collection.length} matched`
    );
  }, [collection]);

  const handleCollectionFind = React.useCallback(() => {
    if (!collection) return;
    const found = collection.find((_item, i) => i > 0);
    setCollResult(
      found
        ? `find((_, i) => i > 0): Id = ${found.Id}`
        : 'find((_, i) => i > 0): not found'
    );
  }, [collection]);

  const handleCollectionMap = React.useCallback(() => {
    if (!collection) return;
    const indices = collection.map((_item, i) => i);
    setCollResult(`map((_, i) => i): [${indices.join(', ')}]`);
  }, [collection]);

  const handleCollectionSort = React.useCallback(() => {
    if (!collection) return;
    const shuffled = collection.sort(() => Math.random() - 0.5);
    const ids = shuffled.map(item => item.Id);
    setCollResult(`sort(() => random): [${ids.join(', ')}]`);
  }, [collection]);

  const RootErrorFallback: React.FC<FallbackProps> = ({ error }) => (
    <div
      style={{
        padding: 20,
        border: '2px solid #c62828',
        borderRadius: 4,
        background: 'rgba(198,40,40,0.08)',
        color: 'var(--theme_text-primary)',
        fontFamily: 'var(--theme_font-family)',
        margin: 12
      }}
    >
      <div style={{ fontWeight: 'bold', color: '#c62828', marginBottom: 8 }}>
        CardApiDemo crashed
      </div>
      <pre style={{ fontSize: 12, whiteSpace: 'pre-wrap', margin: 0 }}>
        {error.message}
      </pre>
    </div>
  );

  const view = (
    <CardApiDemoView
      context={context}
      logCount={logCount}
      onLog={handleLog}
      settings={settings}
      settingsLoading={settingsLoading}
      onLoadSettings={handleLoadSettings}
      entityId={entity.Id}
      entityDisplayValue={entity.DisplayValue}
      lockInfo={entity.LockInfo}
      entityState={entity.State}
      entityInfo={entity.Info}
      propertyName={propertyName}
      propertyValue={propertyValue}
      isPropertyEnabled={isPropertyEnabled}
      onChangeProperty={handleChangeProperty}
      actionName={actionName}
      onActionNameChange={handleActionNameChange}
      canExecute={canExecute}
      actionStatus={actionStatus}
      onExecuteAction={handleExecuteAction}
      updateCount={updateCount}
      lastUpdateTime={lastUpdateTime}
      onTouchProperty={handleTouchProperty}
      operationStatus={operationStatus}
      renderCrash={renderCrash}
      onThrowRenderError={handleThrowRenderError}
      onThrowAsyncError={handleThrowAsyncError}
      onSafeAsyncCall={handleSafeAsyncCall}
      safeAsyncResult={safeAsyncResult}
      collectionName={selectedCollectionName}
      collectionNames={collectionNames}
      onCollectionNameChange={setSelectedCollectionName}
      collectionLength={collectionLength}
      collResult={collResult}
      onCollectionAddNew={handleCollectionAddNew}
      onCollectionRemoveLast={handleCollectionRemoveLast}
      onCollectionForEach={handleCollectionForEach}
      onCollectionFilter={handleCollectionFilter}
      onCollectionFind={handleCollectionFind}
      onCollectionMap={handleCollectionMap}
      onCollectionSort={handleCollectionSort}
    />
  );

  return (
    <>
      <ErrorBoundary FallbackComponent={RootErrorFallback}>{view}</ErrorBoundary>
      <ToastContainer toasts={toasts} />
    </>
  );
};

export default CardApiDemo;
