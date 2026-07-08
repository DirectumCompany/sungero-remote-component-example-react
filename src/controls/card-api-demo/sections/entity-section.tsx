import React from 'react';
import { useTranslation } from 'react-i18next';

import styles from '../card-api-demo-view.module.css';
import KeyValueRow from '../shared/key-value-row';
import Section from '../shared/section';

interface IProps {
  entityId: number;
  entityDisplayValue: string;
}

const EntitySection: React.FC<IProps> = ({ entityId, entityDisplayValue }) => {
  const { t } = useTranslation();

  return (
    <Section
      title={t('cardApiDemo.sections.getEntity.title')}
      hint={t('cardApiDemo.sections.getEntity.hint')}
      advice={t('cardApiDemo.advice.getEntity')}
      code={`// api.getEntity<T extends IEntity>(): T
const entity = api.getEntity<IMyEntity>();
const { Id, DisplayValue } = entity;`}
    >
      <table className={styles.table}>
        <tbody>
          <KeyValueRow label="Id" value={entityId} />
          <KeyValueRow label="DisplayValue" value={entityDisplayValue} />
        </tbody>
      </table>
    </Section>
  );
};

export default EntitySection;
