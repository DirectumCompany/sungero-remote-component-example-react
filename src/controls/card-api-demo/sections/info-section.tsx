import React from 'react';
import { IEntityInfo } from '@directum/sungero-remote-component-types';
import { useTranslation } from 'react-i18next';

import styles from '../card-api-demo-view.module.css';
import Section from '../shared/section';

interface IProps {
  entityInfo: IEntityInfo;
}

const InfoSection: React.FC<IProps> = ({ entityInfo }) => {
  const { t } = useTranslation();

  return (
    <Section
      title={t('cardApiDemo.sections.info.title')}
      hint={t('cardApiDemo.sections.info.hint')}
      advice={t('cardApiDemo.advice.info')}
      code={`// entity.Info: IEntityInfo
const { properties } = entity.Info;
properties.map(p => ({ name, type, displayValue }));`}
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
  );
};

export default InfoSection;
