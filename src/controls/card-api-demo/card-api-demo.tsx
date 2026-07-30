import React from 'react';
import {
  IRemoteComponentCardApi,
  IRemoteComponentContext,
  IRemoteControlInfo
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
import UpdateSection from '../../shared/sections/update-section';
import ChangePropertySection from './sections/change-property-section';
import ChildCollectionSection from './sections/child-collection-section';
import EntitySection from './sections/entity-section';
import ExecuteActionSection from './sections/execute-action-section';
import InfoSection from './sections/info-section';
import LockInfoSection from './sections/lock-info-section';
import StateSection from './sections/state-section';
import { useCardApi } from './use-card-api';
import sharedStyles from '../../shared/styles/demo-view.module.css';
import styles from './card-api-demo-view.module.css';

const MemoContextSection = React.memo(ContextSection);

interface IProps {
  initialContext: IRemoteComponentContext;
  api: IRemoteComponentCardApi;
  controlInfo: IRemoteControlInfo;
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
    <div style={{ fontWeight: 'bold', color: '#c62828', marginBottom: 8 }}>CardApiDemo crashed</div>
    <pre style={{ fontSize: 12, whiteSpace: 'pre-wrap', margin: 0 }}>{error.message}</pre>
  </div>
);

/**
 * Демонстрационный контрол Card API.
 * Показывает все возможности работы с сущностью карточки: чтение свойств,
 * изменение, блокировки, дочерние коллекции, выполнение действий,
 * логирование, настройки, обработку ошибок.
 *
 * Использует хук useCardApi, секции рендерятся напрямую в две колонки:
 * левая — общие (контекст, логгер, ошибки, настройки, onControlUpdate),
 * правая — специфичные для Card API (сущность, свойства, действия).
 */
const CardApiDemo: React.FC<IProps> = ({ initialContext, api, controlInfo }) => {
  const card = useCardApi(initialContext, api, controlInfo);
  const { t } = useTranslation();

  return (
    <>
      <ErrorBoundary FallbackComponent={RootErrorFallback}>
        <div className={styles.root}>
          <div className={sharedStyles.layout}>
            <div className={sharedStyles.column}>
              <h2 className={sharedStyles.groupTitle}>{t('demo.sections.commonGroup')}</h2>
              <MemoContextSection context={card.context} />
              <LoggerSection logCount={card.logCount} onLog={card.onLog} />
              <ErrorHandlingSection
                renderCrash={card.renderCrash}
                onThrowRenderError={card.onThrowRenderError}
                onThrowAsyncError={card.onThrowAsyncError}
                onSafeAsyncCall={card.onSafeAsyncCall}
                safeAsyncResult={card.safeAsyncResult}
              />
              <SettingsSection
                settings={card.settings}
                settingsLoading={card.settingsLoading}
                onLoadSettings={card.onLoadSettings}
              />
              <UpdateSection updateCount={card.updateCount} lastUpdateTime={card.lastUpdateTime} />
              <LocalStorageSection tenant={card.context.tenant} />
              <UiDemoSection />
            </div>
            <div className={sharedStyles.column}>
              <h2 className={sharedStyles.groupTitle}>{t('demo.sections.cardGroup')}</h2>
              <EntitySection
                entityId={card.entity.Id}
                entityDisplayValue={card.entity.DisplayValue}
              />
              <ChildCollectionSection
                collectionName={card.collectionName}
                collectionNames={card.collectionNames}
                onCollectionNameChange={card.onCollectionNameChange}
                collectionLength={card.collectionLength}
                operationResult={card.collResult}
                onAddNew={card.onCollectionAddNew}
                onRemoveLast={card.onCollectionRemoveLast}
                onRemoveItem={card.onVersionRemove}
                onForEach={card.onCollectionForEach}
                onFilter={card.onCollectionFilter}
                onFind={card.onCollectionFind}
                onMap={card.onCollectionMap}
                onSort={card.onCollectionSort}
                isVersionCollection={card.isVersionCollection}
                versionRows={card.versionRows}
              />
              <LockInfoSection lockInfo={card.entity.LockInfo} />
              <StateSection entityState={card.entity.State} />
              <InfoSection entityInfo={card.entity.Info} />
              <ChangePropertySection
                key={card.propertyValue}
                propertyName={card.propertyName}
                propertyValue={card.propertyValue}
                isPropertyEnabled={card.isPropertyEnabled}
                onChangeProperty={card.onChangeProperty}
              />
              <ExecuteActionSection
                actionName={card.actionName}
                onActionNameChange={card.onActionNameChange}
                canExecute={card.canExecute}
                isNonStandardAction={card.isNonStandardAction}
                actionStatus={card.actionStatus}
                onExecuteAction={card.onExecuteAction}
              />
            </div>
          </div>
        </div>
      </ErrorBoundary>
      <ToastContainer toasts={card.toasts} />
    </>
  );
};

export default CardApiDemo;
