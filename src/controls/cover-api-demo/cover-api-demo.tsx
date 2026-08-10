import React from 'react';
import {
  IRemoteComponentContext,
  IRemoteComponentCoverApi
} from '@directum/sungero-remote-component-types';
import { ErrorBoundary, FallbackProps } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';

import '../../../i18n';

import ToastContainer from '../../shared/components/toast';
import ContextSection from '../../shared/sections/context-section';
import ErrorHandlingSection from '../../shared/sections/error-handling-section';
import LocalStorageSection from '../../shared/sections/local-storage-section';
import LoggerSection from '../../shared/sections/logger-section';
import SettingsSection from '../../shared/sections/settings-section';
import UiDemoSection from '../../shared/sections/ui-demo-section';
import ActionsMetadataSection from './sections/actions-metadata-section';
import CoverExecuteActionSection from './sections/cover-execute-action-section';
import UpdateSection from './sections/update-section';
import { useCoverApi } from './use-cover-api';
import sharedStyles from '../../shared/styles/demo-view.module.css';
import styles from './cover-api-demo-view.module.css';

const MemoContextSection = React.memo(ContextSection);

interface IProps {
  initialContext: IRemoteComponentContext;
  api: IRemoteComponentCoverApi;
}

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

/**
 * Демонстрационный контрол Cover API.
 * Показывает возможности обложки модуля: получение метаданных действий,
 * выполнение действий по Guid двумя способами (из таблицы и ручной ввод).
 *
 * Использует хук useCoverApi, секции рендерятся напрямую в две колонки:
 * левая — общие, правая — специфичные для Cover API (onControlUpdate, getActionsMetadata, executeAction).
 */
const CoverApiDemo: React.FC<IProps> = ({ initialContext, api }) => {
  const cover = useCoverApi(initialContext, api);
  const { t } = useTranslation();

  return (
    <>
      <ErrorBoundary FallbackComponent={RootErrorFallback}>
        <div className={styles.root}>
          <div className={sharedStyles.layout}>
            <div className={sharedStyles.column}>
              <h2 className={sharedStyles.groupTitle}>{t('demo.sections.commonGroup')}</h2>
              <MemoContextSection context={cover.context} />
              <LoggerSection logCount={cover.logCount} onLog={cover.onLog} />
              <ErrorHandlingSection
                renderCrash={cover.renderCrash}
                onThrowRenderError={cover.onThrowRenderError}
                onThrowAsyncError={cover.onThrowAsyncError}
                onSafeAsyncCall={cover.onSafeAsyncCall}
                safeAsyncResult={cover.safeAsyncResult}
              />
              <SettingsSection
                settings={cover.settings}
                settingsLoading={cover.settingsLoading}
                onLoadSettings={cover.onLoadSettings}
              />
              <LocalStorageSection tenant={cover.context.tenant} />
              <UiDemoSection />
            </div>
            <div className={sharedStyles.column}>
              <h2 className={sharedStyles.groupTitle}>{t('demo.sections.coverGroup')}</h2>
              <UpdateSection
                updateCount={cover.updateCount}
                lastUpdateTime={cover.lastUpdateTime}
              />
              <ActionsMetadataSection
                actions={cover.actions}
                onExecute={cover.onMetadataAction}
                actionStatus={cover.metadataActionStatus}
              />
              <CoverExecuteActionSection
                actionStatus={cover.executeActionStatus}
                onExecute={cover.onExecuteByGuid}
              />
            </div>
          </div>
        </div>
      </ErrorBoundary>
      <ToastContainer toasts={cover.toasts} />
    </>
  );
};

export default CoverApiDemo;
