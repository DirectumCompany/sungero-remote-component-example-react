import React from 'react';
import { useTranslation } from 'react-i18next';

import KeyValueRow from '../../../shared/components/key-value-row';
import Section from '../../../shared/components/section';
import sharedStyles from '../../../shared/styles/demo-view.module.css';

interface IProps {
  entityId: number;
  entityDisplayValue: string;
}

/**
 * Демонстрирует api.getEntity() — получение прокси-объекта сущности карточки.
 * Возвращаемый объект содержит Id, DisplayValue и все свойства сущности.
 * Важно: после onControlUpdate прокси протухает, нужно перезапрашивать.
 */
const EntitySection: React.FC<IProps> = ({ entityId, entityDisplayValue }) => {
  const { t } = useTranslation();

  return (
    <Section
      title={t('demo.sections.getEntity.title')}
      hint={t('demo.sections.getEntity.hint')}
      advice={t('demo.advice.getEntity')}
      code={`// api.getEntity<T extends IEntity>(): T
const entity = api.getEntity<IMyEntity>();
const { Id, DisplayValue } = entity;`}
    >
      <table className={sharedStyles.table}>
        <tbody>
          <KeyValueRow label='Id' value={entityId} />
          <KeyValueRow label='DisplayValue' value={entityDisplayValue} />
        </tbody>
      </table>
    </Section>
  );
};

export default EntitySection;
