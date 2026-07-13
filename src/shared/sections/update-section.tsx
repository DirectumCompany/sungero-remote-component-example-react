import React from 'react';
import { useTranslation } from 'react-i18next';

import KeyValueRow from '../components/key-value-row';
import Section from '../components/section';
import styles from '../styles/demo-view.module.css';

interface IProps {
  updateCount: number;
  lastUpdateTime: string | null;
}

/**
 * Демонстрирует api.onControlUpdate — обратный вызов от хоста при
 * изменении данных карточки или обложки другим контролом.
 * В обработчике необходимо перезапросить сущность и обновить контекст.
 */
const UpdateSection: React.FC<IProps> = ({ updateCount, lastUpdateTime }) => {
  const { t } = useTranslation();

  return (
    <Section
      title={t('demo.sections.onControlUpdate.title')}
      hint={t('demo.sections.onControlUpdate.hint')}
      advice={t('demo.advice.onControlUpdate')}
      code={`// api.onControlUpdate: ControlUpdateHandler
api.onControlUpdate = (updatedContext) => {
  setEntity(api.getEntity<T>());
  setContext(updatedContext);
  setUpdateCount(c => c + 1);
  setLastUpdateTime(new Date().toLocaleTimeString());
  addToast('info', \`onControlUpdate #\${count}\`);
};`}
    >
      <table className={styles.table}>
        <tbody>
          <KeyValueRow
            label={t('demo.labels.updateCount')}
            value={<span className={styles.counter}>{updateCount}</span>}
          />
          <KeyValueRow
            label={t('demo.labels.lastUpdate')}
            value={lastUpdateTime ?? t('demo.values.notYet')}
          />
        </tbody>
      </table>
    </Section>
  );
};

export default UpdateSection;
