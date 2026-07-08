import React from 'react';
import { useTranslation } from 'react-i18next';

import styles from '../card-api-demo-view.module.css';
import KeyValueRow from '../shared/key-value-row';
import Section from '../shared/section';

interface IProps {
  actionName: string;
  onActionNameChange: (name: string) => void;
  canExecute: boolean | null;
  actionStatus: 'idle' | 'pending' | 'success' | 'error';
  onExecuteAction: () => void;
}

const ExecuteActionSection: React.FC<IProps> = ({
  actionName,
  onActionNameChange,
  canExecute,
  actionStatus,
  onExecuteAction
}) => {
  const { t } = useTranslation();

  return (
    <Section
      title={t('cardApiDemo.sections.executeAction.title')}
      hint={t('cardApiDemo.sections.executeAction.hint')}
      advice={t('cardApiDemo.advice.executeAction')}
      code={`// api.canExecuteAction(actionName): boolean
// api.executeAction(actionName): Promise<void>
if (api.canExecuteAction('Save')) {
  await api.executeAction('Save');
}`}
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
          disabled={!actionName || actionStatus === 'pending' || canExecute === false}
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
  );
};

export default ExecuteActionSection;
