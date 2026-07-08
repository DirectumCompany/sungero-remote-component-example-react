import React from 'react';
import { useTranslation } from 'react-i18next';

import styles from '../card-api-demo-view.module.css';
import KeyValueRow from '../shared/key-value-row';
import Section from '../shared/section';

interface IProps {
  logCount: { info: number; warn: number; error: number };
  onLog: (level: 'info' | 'warn' | 'error') => void;
}

const LoggerSection: React.FC<IProps> = ({ logCount, onLog }) => {
  const { t } = useTranslation();

  return (
    <Section
      title={t('cardApiDemo.sections.logger.title')}
      hint={t('cardApiDemo.sections.logger.hint')}
      advice={t('cardApiDemo.advice.logger')}
      code={`context.logger.info('message');
context.logger.warning('message');
context.logger.error(new Error(msg), 'template', ...args);`}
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
  );
};

export default LoggerSection;
