import React from 'react';
import { IEntityInfo } from '@directum/sungero-remote-component-types';
import { useTranslation } from 'react-i18next';

import sharedStyles from '../../../shared/styles/demo-view.module.css';
import Section from '../../../shared/components/section';

interface IProps {
  entityInfo: IEntityInfo;
}

const InfoSection: React.FC<IProps> = ({ entityInfo }) => {
  const { t } = useTranslation();

  return (
    <Section
      title={t('demo.sections.info.title')}
      hint={t('demo.sections.info.hint')}
      advice={t('demo.advice.info')}
      code={`// entity.Info: IEntityInfo
const { properties } = entity.Info;
properties.map(p => ({ name, type, displayValue }));`}
    >
      <table className={sharedStyles.table}>
        <thead>
          <tr>
            <th className={sharedStyles.value}>{t('demo.labels.name')}</th>
            <th className={sharedStyles.value}>{t('demo.labels.type')}</th>
            <th className={sharedStyles.value}>{t('demo.labels.displayValue')}</th>
          </tr>
        </thead>
        <tbody>
          {entityInfo.properties.map(p => (
            <tr key={p.name}>
              <td className={sharedStyles.value}>{p.name}</td>
              <td className={sharedStyles.value}>{p.type}</td>
              <td className={sharedStyles.value}>{p.displayValue}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
};

export default InfoSection;
