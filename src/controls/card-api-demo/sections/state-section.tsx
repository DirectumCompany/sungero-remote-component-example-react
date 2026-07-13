import React from 'react';
import { IEntityState } from '@directum/sungero-remote-component-types';
import { useTranslation } from 'react-i18next';

import KeyValueRow from '../../../shared/components/key-value-row';
import Section from '../../../shared/components/section';
import sharedStyles from '../../../shared/styles/demo-view.module.css';

interface IProps {
  entityState: IEntityState;
}

/**
 * Демонстрирует entity.State — состояние сущности и её свойств.
 * Показывает IsEnabled всей сущности и для каждого свойства отдельно:
 * IsEnabled, IsRequired, IsVisible. Используется для условного рендеринга
 * и блокировки полей ввода.
 */
const StateSection: React.FC<IProps> = ({ entityState }) => {
  const { t } = useTranslation();

  return (
    <Section
      title={t('demo.sections.state.title')}
      hint={t('demo.sections.state.hint')}
      advice={t('demo.advice.state')}
      code={`// entity.State: IEntityState
const { IsEnabled, Properties } = entity.State;
Properties.map(p => ({ Name, IsEnabled, IsRequired, IsVisible }));`}
    >
      <table className={sharedStyles.table}>
        <tbody>
          <KeyValueRow
            label='IsEnabled'
            value={entityState.IsEnabled ? t('demo.values.yes') : t('demo.values.no')}
          />
        </tbody>
      </table>
      {entityState.Properties && entityState.Properties.length > 0 ? (
        <>
          <div className={sharedStyles.subheader}>{t('demo.labels.properties')}</div>
          <table className={sharedStyles.table}>
            <thead>
              <tr>
                <th className={sharedStyles.value}>{t('demo.labels.name')}</th>
                <th className={sharedStyles.value}>{t('demo.labels.isEnabled')}</th>
                <th className={sharedStyles.value}>{t('demo.labels.isRequired')}</th>
                <th className={sharedStyles.value}>{t('demo.labels.isVisible')}</th>
              </tr>
            </thead>
            <tbody>
              {entityState.Properties.map(p => (
                <tr key={p.Name}>
                  <td className={sharedStyles.value}>{p.Name}</td>
                  <td className={sharedStyles.value}>
                    {p.IsEnabled ? t('demo.values.yes') : t('demo.values.no')}
                  </td>
                  <td className={sharedStyles.value}>
                    {p.IsRequired ? t('demo.values.yes') : t('demo.values.no')}
                  </td>
                  <td className={sharedStyles.value}>
                    {p.IsVisible ? t('demo.values.yes') : t('demo.values.no')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : null}
    </Section>
  );
};

export default StateSection;
