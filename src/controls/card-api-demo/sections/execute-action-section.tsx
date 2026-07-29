import React from 'react';
import { useTranslation } from 'react-i18next';

import KeyValueRow from '../../../shared/components/key-value-row';
import Section from '../../../shared/components/section';
import sharedStyles from '../../../shared/styles/demo-view.module.css';

interface IProps {
  actionName: string;
  onActionNameChange: (name: string) => void;
  canExecute: boolean | null;
  isNonStandardAction: boolean;
  actionStatus: 'idle' | 'pending' | 'success' | 'error';
  onExecuteAction: () => void;
}

/**
 * Демонстрирует api.canExecuteAction и api.executeAction.
 *
 * ⚠️ Перед выполнением действия всегда проверяйте canExecuteAction —
 * хост может запретить выполнение из-за прав доступа или состояния сущности.
 *
 * Исключение: нестандартные действия (например, Save) — у них нет CanExecute,
 * проверка пропускается. Список таких действий жёстко задан в useCardApi.
 */
const ExecuteActionSection: React.FC<IProps> = ({
  actionName,
  onActionNameChange,
  canExecute,
  isNonStandardAction,
  actionStatus,
  onExecuteAction
}) => {
  const { t } = useTranslation();

  return (
    <Section
      title={t('demo.sections.executeAction.title')}
      hint={t('demo.sections.executeAction.hint')}
      advice={t('demo.advice.executeAction')}
      code={`// api.canExecuteAction(actionName): boolean
// api.executeAction(actionName): Promise<void>
// ⚠️ canExecuteAction обязателен для всех действий,
// кроме нестандартных (например, Save).
if (api.canExecuteAction('Approve')) {
  await api.executeAction('Approve');
}`}
    >
      {isNonStandardAction ? (
        <div className={sharedStyles.warning}>
          <strong className={sharedStyles.warningTitle}>
            ⚠ {t('demo.warnings.nonStandardAction.title')}
          </strong>
          <br />
          {t('demo.warnings.nonStandardAction.description')}
        </div>
      ) : null}
      <div className={sharedStyles.actions}>
        <label>
          <span className={sharedStyles.fieldLabel}>{t('demo.labels.actionName')}:</span>
          <input
            className={sharedStyles.field}
            type='text'
            value={actionName}
            onChange={e => onActionNameChange(e.target.value)}
            placeholder={t('demo.placeholders.actionName')}
          />
        </label>
        <button
          type='button'
          className={sharedStyles.button}
          onClick={onExecuteAction}
          disabled={!actionName || actionStatus === 'pending'}
        >
          {t('demo.buttons.executeAction')}
        </button>
      </div>
      {actionName ? (
        <table className={sharedStyles.table}>
          <tbody>
            <KeyValueRow
              label='canExecuteAction'
              value={
                isNonStandardAction
                  ? t('demo.values.notSupported')
                  : canExecute === null
                    ? ''
                    : canExecute
                      ? t('demo.values.yes')
                      : t('demo.values.no')
              }
            />
            <KeyValueRow
              label={t('demo.labels.status')}
              value={
                actionStatus === 'pending' ? (
                  <span className={sharedStyles.badge}>{t('demo.status.pending')}</span>
                ) : actionStatus === 'success' ? (
                  <span className={sharedStyles.badge}>{t('demo.status.success')}</span>
                ) : actionStatus === 'error' ? (
                  <span className={sharedStyles.badge}>{t('demo.status.error')}</span>
                ) : (
                  <span className={sharedStyles.badge}>{t('demo.status.idle')}</span>
                )
              }
            />
          </tbody>
        </table>
      ) : null}
    </Section>
  );
};

export default ExecuteActionSection;
