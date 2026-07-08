import React from 'react';
import { useTranslation } from 'react-i18next';

import styles from '../card-api-demo-view.module.css';
import KeyValueRow from '../shared/key-value-row';
import Section from '../shared/section';

interface IProps {
  settings: Record<string, string> | null;
  settingsLoading: boolean;
  onLoadSettings: () => void;
}

const SettingsSection: React.FC<IProps> = ({ settings, settingsLoading, onLoadSettings }) => {
  const { t } = useTranslation();

  return (
    <Section
      title={t('cardApiDemo.sections.settings.title')}
      hint={t('cardApiDemo.sections.settings.hint')}
      advice={t('cardApiDemo.advice.settings')}
      code={`// api.getSettings(): Promise<Record<string, string>>
const settings = await api.getSettings();`}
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
  );
};

export default SettingsSection;
