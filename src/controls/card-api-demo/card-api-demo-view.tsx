import React from 'react';
import {
  IEntityInfo,
  IEntityState,
  ILockInfo,
  IRemoteComponentContext
} from '@directum/sungero-remote-component-types';
import { useTranslation } from 'react-i18next';

import ContextSection from '../../shared/sections/context-section';
import ErrorHandlingSection from '../../shared/sections/error-handling-section';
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
import sharedStyles from '../../shared/styles/demo-view.module.css';
import styles from './card-api-demo-view.module.css';

interface IViewProps {
  context: IRemoteComponentContext;
  logCount: { info: number; warn: number; error: number };
  onLog: (level: 'info' | 'warn' | 'error') => void;
  settings: Record<string, string> | null;
  settingsLoading: boolean;
  onLoadSettings: () => void;
  entityId: number;
  entityDisplayValue: string;
  lockInfo: ILockInfo | null;
  entityState: IEntityState;
  entityInfo: IEntityInfo;
  propertyName: string;
  propertyValue: string;
  isPropertyEnabled: boolean;
  onChangeProperty: (value: string) => void;
  actionName: string;
  onActionNameChange: (name: string) => void;
  canExecute: boolean | null;
  actionStatus: 'idle' | 'pending' | 'success' | 'error';
  onExecuteAction: () => void;
  updateCount: number;
  lastUpdateTime: string | null;
  onTouchProperty: () => Promise<void>;
  operationStatus: 'idle' | 'pending' | 'success' | 'error';
  renderCrash: boolean;
  onThrowRenderError: () => void;
  onThrowAsyncError: () => void;
  onSafeAsyncCall: () => void;
  safeAsyncResult: 'idle' | 'success' | 'error';
  collectionName: string | null;
  collectionNames: string[];
  onCollectionNameChange: (name: string) => void;
  collectionLength: number;
  collResult: string;
  onCollectionAddNew: () => void;
  onCollectionRemoveLast: () => void;
  onCollectionForEach: () => void;
  onCollectionFilter: () => void;
  onCollectionFind: () => void;
  onCollectionMap: () => void;
  onCollectionSort: () => void;
}

const CardApiDemoView: React.FC<IViewProps> = ({
  context,
  logCount,
  onLog,
  settings,
  settingsLoading,
  onLoadSettings,
  entityId,
  entityDisplayValue,
  lockInfo,
  entityState,
  entityInfo,
  propertyName,
  propertyValue,
  isPropertyEnabled,
  onChangeProperty,
  actionName,
  onActionNameChange,
  canExecute,
  actionStatus,
  onExecuteAction,
  updateCount,
  lastUpdateTime,
  onTouchProperty,
  operationStatus,
  renderCrash,
  onThrowRenderError,
  onThrowAsyncError,
  onSafeAsyncCall,
  safeAsyncResult,
  collectionName,
  collectionNames,
  onCollectionNameChange,
  collectionLength,
  collResult,
  onCollectionAddNew,
  onCollectionRemoveLast,
  onCollectionForEach,
  onCollectionFilter,
  onCollectionFind,
  onCollectionMap,
  onCollectionSort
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
          <h2 className={sharedStyles.groupTitle}>{t('demo.sections.cardGroup')}</h2>
          <EntitySection entityId={entityId} entityDisplayValue={entityDisplayValue} />
          <ChildCollectionSection
            collectionName={collectionName}
            collectionNames={collectionNames}
            onCollectionNameChange={onCollectionNameChange}
            collectionLength={collectionLength}
            operationResult={collResult}
            onAddNew={onCollectionAddNew}
            onRemoveLast={onCollectionRemoveLast}
            onForEach={onCollectionForEach}
            onFilter={onCollectionFilter}
            onFind={onCollectionFind}
            onMap={onCollectionMap}
            onSort={onCollectionSort}
          />
          <LockInfoSection lockInfo={lockInfo} />
          <StateSection entityState={entityState} />
          <InfoSection entityInfo={entityInfo} />
          <ChangePropertySection
            propertyName={propertyName}
            propertyValue={propertyValue}
            isPropertyEnabled={isPropertyEnabled}
            onChangeProperty={onChangeProperty}
          />
          <ExecuteActionSection
            actionName={actionName}
            onActionNameChange={onActionNameChange}
            canExecute={canExecute}
            actionStatus={actionStatus}
            onExecuteAction={onExecuteAction}
          />
        </div>
      </div>
    </div>
  );
};

export default CardApiDemoView;
