import React from 'react';
import { IRemoteComponentContext, Theme } from '@directum/sungero-remote-component-types';
import { useTranslation } from 'react-i18next';

import styles from '../card-api-demo-view.module.css';
import KeyValueRow from '../shared/key-value-row';
import Section from '../shared/section';

interface IProps {
  context: IRemoteComponentContext;
}

const ContextSection: React.FC<IProps> = ({ context }) => {
  const { t } = useTranslation();

  return (
    <Section
      title={t('cardApiDemo.sections.context.title')}
      hint={t('cardApiDemo.sections.context.hint')}
      advice={t('cardApiDemo.advice.context')}
      code={`// IRemoteComponentContext
const { userId, currentCulture, theme, moduleLicenses } = initialContext;`}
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
          <div className={styles.licenseGrid}>
            {context.moduleLicenses.map((l, i) => (
              <div key={i} className={styles.licenseItem}>
                <span className={styles.licenseName}>{l.name}</span>
                <span className={styles.licenseVersion}>{l.version}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </Section>
  );
};

export default ContextSection;
