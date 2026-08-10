import React from 'react';
import { useTranslation } from 'react-i18next';

import KeyValueRow from '../../../shared/components/key-value-row';
import Section from '../../../shared/components/section';
import sharedStyles from '../../../shared/styles/demo-view.module.css';

interface IProps {
  actionStatus: 'idle' | 'pending' | 'success' | 'error';
  onExecute: (id: string) => void;
}

/**
 * Демонстрирует api.executeAction по произвольному Guid.
 * В отличие от Card API, выполнение действия на обложке не требует
 * проверки canExecuteAction — метод executeAction сам обработает ошибку.
 */
const CoverExecuteActionSection: React.FC<IProps> = ({ actionStatus, onExecute }) => {
  const { t } = useTranslation();
  const [actionId, setActionId] = React.useState('');

  return (
    <Section
      title={t('coverApiDemo.sections.coverExecuteAction.title')}
      hint={t('coverApiDemo.sections.coverExecuteAction.hint')}
      advice={t('coverApiDemo.advice.coverExecuteAction')}
      code={`// api.executeAction(id: Guid): Promise<void>
const guid = '${actionId || '00000000-0000-0000-0000-000000000000'}';
await api.executeAction(guid);`}
    >
      <div className={sharedStyles.actions}>
        <label>
          <span className={sharedStyles.fieldLabel}>{t('coverApiDemo.labels.actionGuid')}:</span>
          <input
            className={sharedStyles.field}
            type='text'
            value={actionId}
            onChange={e => setActionId(e.target.value)}
            placeholder='00000000-0000-0000-0000-000000000000'
          />
        </label>
        <button
          type='button'
          className={sharedStyles.button}
          onClick={() => onExecute(actionId)}
          disabled={!actionId || actionStatus === 'pending'}
        >
          {t('coverApiDemo.buttons.execute')}
        </button>
      </div>
      {actionStatus !== 'idle' && (
        <table className={sharedStyles.table}>
          <tbody>
            <KeyValueRow
              label={t('demo.labels.status')}
              value={
                actionStatus === 'pending' ? (
                  <span className={sharedStyles.badge}>{t('demo.status.pending')}</span>
                ) : actionStatus === 'success' ? (
                  <span className={sharedStyles.badge}>{t('demo.status.success')}</span>
                ) : (
                  <span className={sharedStyles.badge}>{t('demo.status.error')}</span>
                )
              }
            />
          </tbody>
        </table>
      )}
    </Section>
  );
};

export default CoverExecuteActionSection;
