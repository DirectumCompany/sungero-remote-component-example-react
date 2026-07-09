import React from 'react';
import {
  IRemoteComponentContext,
  IRemoteCoverActionMetadata
} from '@directum/sungero-remote-component-types';
import { useTranslation } from 'react-i18next';

import ContextSection from '../../shared/sections/context-section';
import ErrorHandlingSection from '../../shared/sections/error-handling-section';
import LoggerSection from '../../shared/sections/logger-section';
import SettingsSection from '../../shared/sections/settings-section';
import UiDemoSection from '../../shared/sections/ui-demo-section';
import UpdateSection from '../../shared/sections/update-section';
import ActionsMetadataSection from './sections/actions-metadata-section';
import CoverExecuteActionSection from './sections/cover-execute-action-section';
import sharedStyles from '../../shared/styles/demo-view.module.css';
import styles from './cover-api-demo-view.module.css';

interface IViewProps {
  context: IRemoteComponentContext;
  logCount: { info: number; warn: number; error: number };
  onLog: (level: 'info' | 'warn' | 'error') => void;
  settings: Record<string, string> | null;
  settingsLoading: boolean;
  onLoadSettings: () => void;
  actions: IRemoteCoverActionMetadata[];
  actionStatus: 'idle' | 'pending' | 'success' | 'error';
  onExecuteAction: (id: string) => void;
  updateCount: number;
  lastUpdateTime: string | null;
  renderCrash: boolean;
  onThrowRenderError: () => void;
  onThrowAsyncError: () => void;
  onSafeAsyncCall: () => void;
  safeAsyncResult: 'idle' | 'success' | 'error';
}

const CoverApiDemoView: React.FC<IViewProps> = ({
  context,
  logCount,
  onLog,
  settings,
  settingsLoading,
  onLoadSettings,
  actions,
  actionStatus,
  onExecuteAction,
  updateCount,
  lastUpdateTime,
  renderCrash,
  onThrowRenderError,
  onThrowAsyncError,
  onSafeAsyncCall,
  safeAsyncResult
}) => {
  const { t } = useTranslation();

  return (
    <div className={styles.root}>
      <div className={sharedStyles.layout}>
        <div className={sharedStyles.column}>
          <h2 className={sharedStyles.groupTitle}>{t('demo.sections.commonGroup')}</h2>
          <ContextSection context={context} />
          <LoggerSection logCount={logCount} onLog={onLog} />
          <ErrorHandlingSection
            renderCrash={renderCrash}
            onThrowRenderError={onThrowRenderError}
            onThrowAsyncError={onThrowAsyncError}
            onSafeAsyncCall={onSafeAsyncCall}
            safeAsyncResult={safeAsyncResult}
          />
          <SettingsSection
            settings={settings}
            settingsLoading={settingsLoading}
            onLoadSettings={onLoadSettings}
          />
          <UpdateSection updateCount={updateCount} lastUpdateTime={lastUpdateTime} />
          <UiDemoSection />
        </div>
        <div className={sharedStyles.column}>
          <h2 className={sharedStyles.groupTitle}>{t('demo.sections.coverGroup')}</h2>
          <ActionsMetadataSection
            actions={actions}
            onExecute={onExecuteAction}
            actionStatus={actionStatus}
          />
          <CoverExecuteActionSection actionStatus={actionStatus} onExecute={onExecuteAction} />
        </div>
      </div>
    </div>
  );
};

export default CoverApiDemoView;
