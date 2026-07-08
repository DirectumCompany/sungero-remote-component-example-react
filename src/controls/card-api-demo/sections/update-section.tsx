import React from 'react';
import { useTranslation } from 'react-i18next';

import styles from '../card-api-demo-view.module.css';
import KeyValueRow from '../shared/key-value-row';
import Section from '../shared/section';

interface IProps {
  updateCount: number;
  lastUpdateTime: string | null;
  onTouchProperty: () => Promise<void>;
  operationStatus: 'idle' | 'pending' | 'success' | 'error';
}

const UpdateSection: React.FC<IProps> = ({
  updateCount,
  lastUpdateTime,
  onTouchProperty,
  operationStatus
}) => {
  const { t } = useTranslation();

  return (
    <Section
      title={t('cardApiDemo.sections.onControlUpdate.title')}
      hint={t('cardApiDemo.sections.onControlUpdate.hint')}
      advice={t('cardApiDemo.advice.onControlUpdate')}
      code={`// api.onControlUpdate: ControlUpdateHandler
api.onControlUpdate = (updatedContext) => {
  const entity = api.getEntity<IMyEntity>();
  setEntity(entity);
  setContext(updatedContext);
};

// changeProperty может заставить хост обновить карточку
await entity.changeProperty('Subject', 'value');`}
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
      <div className={styles.actions}>
        <button
          className={styles.button}
          onClick={onTouchProperty}
          disabled={operationStatus === 'pending'}
        >
          {t('cardApiDemo.buttons.touchProperty')}
        </button>
        {operationStatus === 'pending' ? (
          <span className={styles.badge}>{t('cardApiDemo.status.pending')}</span>
        ) : operationStatus === 'success' ? (
          <span className={styles.badge}>{t('cardApiDemo.status.success')}</span>
        ) : operationStatus === 'error' ? (
          <span className={styles.badge}>{t('cardApiDemo.status.error')}</span>
        ) : null}
      </div>
    </Section>
  );
};

export default UpdateSection;
