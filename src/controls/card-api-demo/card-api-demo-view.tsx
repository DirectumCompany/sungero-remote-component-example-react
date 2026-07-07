import React from 'react';
import {
  IEntityInfo,
  IEntityState,
  ILockInfo,
  IModuleLicense,
  IRemoteComponentContext,
  Theme
} from '@directum/sungero-remote-component-types';
import { useTranslation } from 'react-i18next';

import styles from './card-api-demo-view.module.css';

interface ILogCount {
  info: number;
  warn: number;
  error: number;
}

interface IChangePropertySectionProps {
  propertyName: string;
  propertyValue: string;
  isPropertyEnabled: boolean;
  onChangeProperty: (value: string) => void;
}

const ChangePropertySection: React.FC<IChangePropertySectionProps> = ({
  propertyName,
  propertyValue,
  isPropertyEnabled,
  onChangeProperty
}) => {
  const [editorValue, setEditorValue] = React.useState(propertyValue);
  React.useEffect(() => {
    setEditorValue(propertyValue);
  }, [propertyValue]);
  const { t } = useTranslation();

  return (
    <Section
      title={t('cardApiDemo.sections.changeProperty.title')}
      hint={t('cardApiDemo.sections.changeProperty.hint', { propertyName })}
    >
      <div className={styles.actions}>
        <label>
          <span className={styles.fieldLabel}>{propertyName}:</span>
          <input
            className={styles.field}
            type="text"
            value={editorValue}
            onChange={e => setEditorValue(e.target.value)}
            disabled={!isPropertyEnabled}
          />
        </label>
        <button
          className={`${styles.button}${!isPropertyEnabled ? ` ${styles.buttonDisabled}` : ''}`}
          onClick={() => onChangeProperty(editorValue)}
          disabled={!isPropertyEnabled}
        >
          {t('cardApiDemo.buttons.changeProperty')}
        </button>
      </div>
    </Section>
  );
};

interface IViewProps {
  context: IRemoteComponentContext;
  logCount: ILogCount;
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
}

const Section: React.FC<{ title: string; hint: string; children: React.ReactNode }> = ({
  title,
  hint,
  children
}) => (
  <div className={styles.section}>
    <div className={styles.header}>{title}</div>
    <div className={styles.hint}>{hint}</div>
    <div className={styles.body}>{children}</div>
  </div>
);

const KeyValueRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <tr>
    <td className={styles.key}>{label}</td>
    <td className={styles.value}>{value}</td>
  </tr>
);

const LicenseItem: React.FC<{ license: IModuleLicense }> = ({ license }) => (
  <tr>
    <td className={styles.value}>{license.name}</td>
    <td className={styles.value}>{license.version}</td>
  </tr>
);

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
  lastUpdateTime
}) => {
  const { t } = useTranslation();

  return (
    <div className={styles.root}>
      <Section
        title={t('cardApiDemo.sections.context.title')}
        hint={t('cardApiDemo.sections.context.hint')}
      >
        <table className={styles.table}>
          <tbody>
            <KeyValueRow
              label={t('cardApiDemo.labels.userId')}
              value={context.userId !== null ? context.userId : t('cardApiDemo.values.notSet')}
            />
            <KeyValueRow
              label={t('cardApiDemo.labels.currentCulture')}
              value={context.currentCulture ?? t('cardApiDemo.values.notSet')}
            />
            <KeyValueRow
              label={t('cardApiDemo.labels.theme')}
              value={context.theme === Theme.Default ? 'Default' : 'Night'}
            />
            <KeyValueRow
              label={t('cardApiDemo.labels.clientId')}
              value={context.clientId ?? t('cardApiDemo.values.notSet')}
            />
            <KeyValueRow
              label={t('cardApiDemo.labels.tenant')}
              value={context.tenant ?? t('cardApiDemo.values.notSet')}
            />
          </tbody>
        </table>
        {context.moduleLicenses.length > 0 && (
          <>
            <div className={styles.subheader}>{t('cardApiDemo.labels.moduleLicenses')}</div>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.value}>{t('cardApiDemo.labels.name')}</th>
                  <th className={styles.value}>{t('cardApiDemo.labels.version')}</th>
                </tr>
              </thead>
              <tbody>
                {context.moduleLicenses.map((l, i) => (
                  <LicenseItem key={i} license={l} />
                ))}
              </tbody>
            </table>
          </>
        )}
      </Section>

      <Section
        title={t('cardApiDemo.sections.logger.title')}
        hint={t('cardApiDemo.sections.logger.hint')}
      >
        <div className={styles.actions}>
          <button className={styles.button} onClick={() => onLog('info')}>
            {t('cardApiDemo.buttons.logInfo')}
          </button>
          <button className={styles.button} onClick={() => onLog('warn')}>
            {t('cardApiDemo.buttons.logWarn')}
          </button>
          <button className={styles.button} onClick={() => onLog('error')}>
            {t('cardApiDemo.buttons.logError')}
          </button>
        </div>
        <table className={styles.table}>
          <tbody>
            <KeyValueRow label="Info" value={logCount.info} />
            <KeyValueRow label="Warn" value={logCount.warn} />
            <KeyValueRow label="Error" value={logCount.error} />
          </tbody>
        </table>
      </Section>

      <Section
        title={t('cardApiDemo.sections.settings.title')}
        hint={t('cardApiDemo.sections.settings.hint')}
      >
        <div className={styles.actions}>
          <button className={styles.button} onClick={onLoadSettings} disabled={settingsLoading}>
            {settingsLoading
              ? t('cardApiDemo.buttons.loading')
              : t('cardApiDemo.buttons.loadSettings')}
          </button>
        </div>
        {settings && (
          <table className={styles.table}>
            <tbody>
              {Object.entries(settings).map(([key, val]) => (
                <KeyValueRow key={key} label={key} value={val} />
              ))}
            </tbody>
          </table>
        )}
        {settings && Object.keys(settings).length === 0 && (
          <div className={styles.empty}>{t('cardApiDemo.values.empty')}</div>
        )}
      </Section>

      <Section
        title={t('cardApiDemo.sections.getEntity.title')}
        hint={t('cardApiDemo.sections.getEntity.hint')}
      >
        <table className={styles.table}>
          <tbody>
            <KeyValueRow label="Id" value={entityId} />
            <KeyValueRow label="DisplayValue" value={entityDisplayValue} />
          </tbody>
        </table>
      </Section>

      <Section
        title={t('cardApiDemo.sections.lockInfo.title')}
        hint={t('cardApiDemo.sections.lockInfo.hint')}
      >
        {lockInfo ? (
          <table className={styles.table}>
            <tbody>
              <KeyValueRow
                label="IsLocked"
                value={lockInfo.IsLocked ? t('cardApiDemo.values.yes') : t('cardApiDemo.values.no')}
              />
              <KeyValueRow
                label="IsLockedByMe"
                value={
                  lockInfo.IsLockedByMe ? t('cardApiDemo.values.yes') : t('cardApiDemo.values.no')
                }
              />
              <KeyValueRow
                label="IsLockedHere"
                value={
                  lockInfo.IsLockedHere ? t('cardApiDemo.values.yes') : t('cardApiDemo.values.no')
                }
              />
              <KeyValueRow label="OwnerName" value={lockInfo.OwnerName} />
              <KeyValueRow
                label="LockTime"
                value={new Date(lockInfo.LockTime).toLocaleString()}
              />
            </tbody>
          </table>
        ) : (
          <div className={styles.empty}>{t('cardApiDemo.values.notSet')}</div>
        )}
      </Section>

      <Section
        title={t('cardApiDemo.sections.state.title')}
        hint={t('cardApiDemo.sections.state.hint')}
      >
        <table className={styles.table}>
          <tbody>
            <KeyValueRow
              label="IsEnabled"
              value={
                entityState.IsEnabled ? t('cardApiDemo.values.yes') : t('cardApiDemo.values.no')
              }
            />
          </tbody>
        </table>
        {entityState.Properties && entityState.Properties.length > 0 && (
          <>
            <div className={styles.subheader}>{t('cardApiDemo.labels.properties')}</div>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.value}>{t('cardApiDemo.labels.name')}</th>
                  <th className={styles.value}>{t('cardApiDemo.labels.isEnabled')}</th>
                  <th className={styles.value}>{t('cardApiDemo.labels.isRequired')}</th>
                  <th className={styles.value}>{t('cardApiDemo.labels.isVisible')}</th>
                </tr>
              </thead>
              <tbody>
                {entityState.Properties.map(p => (
                  <tr key={p.Name}>
                    <td className={styles.value}>{p.Name}</td>
                    <td className={styles.value}>
                      {p.IsEnabled ? t('cardApiDemo.values.yes') : t('cardApiDemo.values.no')}
                    </td>
                    <td className={styles.value}>
                      {p.IsRequired ? t('cardApiDemo.values.yes') : t('cardApiDemo.values.no')}
                    </td>
                    <td className={styles.value}>
                      {p.IsVisible ? t('cardApiDemo.values.yes') : t('cardApiDemo.values.no')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </Section>

      <Section
        title={t('cardApiDemo.sections.info.title')}
        hint={t('cardApiDemo.sections.info.hint')}
      >
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.value}>{t('cardApiDemo.labels.name')}</th>
              <th className={styles.value}>{t('cardApiDemo.labels.type')}</th>
              <th className={styles.value}>{t('cardApiDemo.labels.displayValue')}</th>
            </tr>
          </thead>
          <tbody>
            {entityInfo.properties.map(p => (
              <tr key={p.name}>
                <td className={styles.value}>{p.name}</td>
                <td className={styles.value}>{p.type}</td>
                <td className={styles.value}>{p.displayValue}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <ChangePropertySection
        propertyName={propertyName}
        propertyValue={propertyValue}
        isPropertyEnabled={isPropertyEnabled}
        onChangeProperty={onChangeProperty}
      />

      <Section
        title={t('cardApiDemo.sections.executeAction.title')}
        hint={t('cardApiDemo.sections.executeAction.hint')}
      >
        <div className={styles.actions}>
          <label>
            <span className={styles.fieldLabel}>{t('cardApiDemo.labels.actionName')}:</span>
            <input
              className={styles.field}
              type="text"
              value={actionName}
              onChange={e => onActionNameChange(e.target.value)}
              placeholder={t('cardApiDemo.placeholders.actionName')}
            />
          </label>
          <button
            className={styles.button}
            onClick={onExecuteAction}
            disabled={!actionName || actionStatus === 'pending'}
          >
            {t('cardApiDemo.buttons.executeAction')}
          </button>
        </div>
        {actionName && (
          <table className={styles.table}>
            <tbody>
              <KeyValueRow
                label="canExecuteAction"
                value={
                  canExecute === null
                    ? ''
                    : canExecute
                      ? t('cardApiDemo.values.yes')
                      : t('cardApiDemo.values.no')
                }
              />
              <KeyValueRow
                label={t('cardApiDemo.labels.status')}
                value={
                  actionStatus === 'pending' ? (
                    <span className={styles.badge}>{t('cardApiDemo.status.pending')}</span>
                  ) : actionStatus === 'success' ? (
                    <span className={styles.badge}>{t('cardApiDemo.status.success')}</span>
                  ) : actionStatus === 'error' ? (
                    <span className={styles.badge}>{t('cardApiDemo.status.error')}</span>
                  ) : (
                    <span className={styles.badge}>{t('cardApiDemo.status.idle')}</span>
                  )
                }
              />
            </tbody>
          </table>
        )}
      </Section>

      <Section
        title={t('cardApiDemo.sections.onControlUpdate.title')}
        hint={t('cardApiDemo.sections.onControlUpdate.hint')}
      >
        <table className={styles.table}>
          <tbody>
            <KeyValueRow
              label={t('cardApiDemo.labels.updateCount')}
              value={<span className={styles.counter}>{updateCount}</span>}
            />
            <KeyValueRow
              label={t('cardApiDemo.labels.lastUpdate')}
              value={lastUpdateTime ?? t('cardApiDemo.values.notYet')}
            />
          </tbody>
        </table>
      </Section>
    </div>
  );
};

export default CardApiDemoView;
