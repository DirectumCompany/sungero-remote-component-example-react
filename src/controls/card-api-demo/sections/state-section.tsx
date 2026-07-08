import React from 'react';
import { IEntityState } from '@directum/sungero-remote-component-types';
import { useTranslation } from 'react-i18next';

import styles from '../card-api-demo-view.module.css';
import KeyValueRow from '../shared/key-value-row';
import Section from '../shared/section';

interface IProps {
  entityState: IEntityState;
}

const StateSection: React.FC<IProps> = ({ entityState }) => {
  const { t } = useTranslation();

  return (
    <Section
      title={t('cardApiDemo.sections.state.title')}
      hint={t('cardApiDemo.sections.state.hint')}
      advice={t('cardApiDemo.advice.state')}
      code={`// entity.State: IEntityState
const { IsEnabled, Properties } = entity.State;
Properties.map(p => ({ Name, IsEnabled, IsRequired, IsVisible }));`}
    >
      <table className={styles.table}>
        <tbody>
          <KeyValueRow
            label="IsEnabled"
            value={entityState.IsEnabled ? t('cardApiDemo.values.yes') : t('cardApiDemo.values.no')}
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
  );
};

export default StateSection;
