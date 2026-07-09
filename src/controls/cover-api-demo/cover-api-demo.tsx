import React from 'react';
import {
  ControlUpdateHandler,
  IRemoteComponentContext,
  IRemoteComponentCoverApi,
  IRemoteControlInfo,
  IRemoteCoverActionMetadata
} from '@directum/sungero-remote-component-types';
import { ErrorBoundary, FallbackProps } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';

import '../../../i18n';

import ToastContainer, { IToast } from '../../shared/components/toast';
import CoverApiDemoView from './cover-api-demo-view';

const DEFAULT_CULTURE = 'en';

interface IProps {
  initialContext: IRemoteComponentContext;
  api: IRemoteComponentCoverApi;
  controlInfo: IRemoteControlInfo;
}

const CoverApiDemo: React.FC<IProps> = ({ initialContext, api }) => {
  const [context, setContext] = React.useState(initialContext);

  const currentCulture = context.currentCulture ?? DEFAULT_CULTURE;
  const { i18n } = useTranslation();
  React.useEffect(() => {
    i18n.changeLanguage(currentCulture);
  }, [currentCulture, i18n]);

  const [updateCount, setUpdateCount] = React.useState(0);
  const [lastUpdateTime, setLastUpdateTime] = React.useState<string | null>(null);

  const toastIdCounterRef = React.useRef(0);
  const [toasts, setToasts] = React.useState<IToast[]>([]);

  const addToast = React.useCallback((type: IToast['type'], message: string) => {
    const id = String(++toastIdCounterRef.current);
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const handleControlUpdate: ControlUpdateHandler = React.useCallback(
    updatedContext => {
      const newCount = updateCount + 1;
      setContext(updatedContext);
      setUpdateCount(newCount);
      setLastUpdateTime(new Date().toLocaleTimeString());
      addToast('info', `onControlUpdate #${newCount}`);
    },
    [updateCount, addToast]
  );
  api.onControlUpdate = handleControlUpdate;

  const [logCount, setLogCount] = React.useState({ info: 0, warn: 0, error: 0 });
  const handleLog = React.useCallback(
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
  const handleLoadSettings = React.useCallback(async () => {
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

  const [actionStatus, setActionStatus] = React.useState<'idle' | 'pending' | 'success' | 'error'>(
    'idle'
  );

  const handleExecuteAction = React.useCallback(
    async (id: string) => {
      if (!id) return;
      setActionStatus('pending');
      try {
        await api.executeAction(id);
        setActionStatus('success');
      } catch {
        setActionStatus('error');
      }
    },
    [api]
  );

  const [renderCrash, setRenderCrash] = React.useState(false);

  const handleThrowRenderError = React.useCallback(() => {
    setRenderCrash(true);
  }, []);

  const handleThrowAsyncError = React.useCallback(() => {
    setTimeout(() => {
      throw new Error('Async error: not caught by ErrorBoundary');
    }, 0);
  }, []);

  const [safeAsyncResult, setSafeAsyncResult] = React.useState<'idle' | 'success' | 'error'>(
    'idle'
  );

  const handleSafeAsyncCall = React.useCallback(async () => {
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

  const RootErrorFallback: React.FC<FallbackProps> = ({ error }) => (
    <div
      style={{
        padding: 20,
        border: '2px solid #c62828',
        borderRadius: 4,
        background: 'rgba(198,40,40,0.08)',
        color: 'var(--demo-text)',
        fontFamily: 'var(--demo-font)',
        margin: 12
      }}
    >
      <div style={{ fontWeight: 'bold', color: '#c62828', marginBottom: 8 }}>
        CoverApiDemo crashed
      </div>
      <pre style={{ fontSize: 12, whiteSpace: 'pre-wrap', margin: 0 }}>{error.message}</pre>
    </div>
  );

  const view = (
    <CoverApiDemoView
      context={context}
      logCount={logCount}
      onLog={handleLog}
      settings={settings}
      settingsLoading={settingsLoading}
      onLoadSettings={handleLoadSettings}
      actions={actions}
      actionStatus={actionStatus}
      onExecuteAction={handleExecuteAction}
      updateCount={updateCount}
      lastUpdateTime={lastUpdateTime}
      renderCrash={renderCrash}
      onThrowRenderError={handleThrowRenderError}
      onThrowAsyncError={handleThrowAsyncError}
      onSafeAsyncCall={handleSafeAsyncCall}
      safeAsyncResult={safeAsyncResult}
    />
  );

  return (
    <>
      <ErrorBoundary FallbackComponent={RootErrorFallback}>{view}</ErrorBoundary>
      <ToastContainer toasts={toasts} />
    </>
  );
};

export default CoverApiDemo;
