import React from 'react';
import {
  ControlUpdateHandler,
  IEntity,
  IRemoteComponentCardApi,
  IRemoteComponentContext,
  IRemoteControlInfo
} from '@directum/sungero-remote-component-types';
import { useTranslation } from 'react-i18next';

import '../../../i18n';

import CardApiDemoView from './card-api-demo-view';
import ToastContainer, { IToast } from './shared/toast';

const DEFAULT_CULTURE = 'en';

interface IEntityWithProperties extends IEntity {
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

  const handleTouchProperty = React.useCallback(async () => {
    setOperationStatus('pending');
    try {
      const propName = controlInfo.propertyName ?? entity.Info.properties[0]?.name ?? 'Subject';
      await entity.changeProperty(propName, (entity[propName] as string | undefined) ?? '');
      setOperationStatus('success');
    } catch {
      setOperationStatus('error');
    }
  }, [entity, controlInfo]);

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

  const propertyName = controlInfo.propertyName ?? entity.Info.properties[0]?.name ?? 'Subject';
  const propertyState = entity.State.Properties?.find(p => p.Name === propertyName);
  const isLocked =
    entity.LockInfo &&
    entity.LockInfo.IsLocked &&
    (!entity.LockInfo.IsLockedByMe || !entity.LockInfo.IsLockedHere);
  const isPropertyEnabled = (propertyState?.IsEnabled ?? true) && !isLocked;

  const [propertyValue, setPropertyValue] = React.useState(
    () => (entity[propertyName] as string | undefined) ?? ''
  );
  React.useEffect(() => {
    setPropertyValue((entity[propertyName] as string | undefined) ?? '');
  }, [entity, propertyName]);

  const handleChangeProperty = React.useCallback(
    async (newValue: string) => {
      await entity.changeProperty(propertyName, newValue);
      setPropertyValue(newValue);
    },
    [entity, propertyName]
  );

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

  return (
    <>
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
    />
      <ToastContainer toasts={toasts} />
    </>
  );
};

export default CardApiDemo;
