import React from 'react';
import {
  ControlUpdateHandler,
  IRemoteComponentContext,
  IRemoteComponentCoverApi,
  IRemoteCoverActionMetadata
} from '@directum/sungero-remote-component-types';
import { useTranslation } from 'react-i18next';

import { useToast } from '../../shared/hooks/use-toast';

const DEFAULT_CULTURE = 'en';

export interface ICoverApiResult {
  context: IRemoteComponentContext;
  updateCount: number;
  lastUpdateTime: string | null;
  toasts: ReturnType<typeof useToast>['toasts'];
  logCount: { info: number; warn: number; error: number };
  onLog: (level: 'info' | 'warn' | 'error') => void;
  settings: Record<string, string> | null;
  settingsLoading: boolean;
  onLoadSettings: () => Promise<void>;
  actions: IRemoteCoverActionMetadata[];
  metadataActionStatus: 'idle' | 'pending' | 'success' | 'error';
  executeActionStatus: 'idle' | 'pending' | 'success' | 'error';
  onMetadataAction: (id: string) => Promise<void>;
  onExecuteByGuid: (id: string) => Promise<void>;
  renderCrash: boolean;
  onThrowRenderError: () => void;
  onThrowAsyncError: () => void;
  onSafeAsyncCall: () => Promise<void>;
  safeAsyncResult: 'idle' | 'success' | 'error';
}

export function useCoverApi(
  initialContext: IRemoteComponentContext,
  api: IRemoteComponentCoverApi
): ICoverApiResult {
  const [context, setContext] = React.useState(initialContext);

  const currentCulture = context.currentCulture ?? DEFAULT_CULTURE;
  const { i18n } = useTranslation();
  React.useEffect(() => {
    i18n.changeLanguage(currentCulture);
  }, [currentCulture, i18n]);

  const [updateCount, setUpdateCount] = React.useState(0);
  const [lastUpdateTime, setLastUpdateTime] = React.useState<string | null>(null);

  const { toasts, addToast } = useToast();

  const uiUpdateCountRef = React.useRef(0);

  const handleControlUpdate: ControlUpdateHandler = React.useCallback(
    updatedContext => {
      uiUpdateCountRef.current++;
      setContext(updatedContext);
      setUpdateCount(uiUpdateCountRef.current);
      setLastUpdateTime(new Date().toLocaleTimeString());
      addToast('info', `onControlUpdate #${uiUpdateCountRef.current}`);
    },
    [addToast]
  );
  React.useEffect(() => {
    api.onControlUpdate = handleControlUpdate;
    return () => {
      api.onControlUpdate = undefined;
    };
  }, [handleControlUpdate, api]);

  const [logCount, setLogCount] = React.useState({
    info: 0,
    warn: 0,
    error: 0
  });
  const onLog = React.useCallback(
    (level: 'info' | 'warn' | 'error') => {
      const message = `CoverApiDemo: test ${level} message at ${new Date().toISOString()}`;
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

  const actions = React.useMemo<IRemoteCoverActionMetadata[]>(
    () => api.getActionsMetadata(),
    [api]
  );

  const [metadataActionStatus, setMetadataActionStatus] = React.useState<
    'idle' | 'pending' | 'success' | 'error'
  >('idle');
  const [executeActionStatus, setExecuteActionStatus] = React.useState<
    'idle' | 'pending' | 'success' | 'error'
  >('idle');

  const onMetadataAction = React.useCallback(
    async (id: string) => {
      if (!id) return;
      setMetadataActionStatus('pending');
      try {
        await api.executeAction(id);
        setMetadataActionStatus('success');
      } catch {
        setMetadataActionStatus('error');
      }
    },
    [api]
  );

  const onExecuteByGuid = React.useCallback(
    async (id: string) => {
      if (!id) return;
      setExecuteActionStatus('pending');
      try {
        await api.executeAction(id);
        setExecuteActionStatus('success');
      } catch {
        setExecuteActionStatus('error');
      }
    },
    [api]
  );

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

  return {
    context,
    updateCount,
    lastUpdateTime,
    toasts,
    logCount,
    onLog,
    settings,
    settingsLoading,
    onLoadSettings,
    actions,
    metadataActionStatus,
    executeActionStatus,
    onMetadataAction,
    onExecuteByGuid,
    renderCrash,
    onThrowRenderError,
    onThrowAsyncError,
    onSafeAsyncCall,
    safeAsyncResult
  };
}
