import React from 'react';
import { IRemoteCoverActionMetadata } from '@directum/sungero-remote-component-types';
import { useTranslation } from 'react-i18next';

import Section from '../../../shared/components/section';
import sharedStyles from '../../../shared/styles/demo-view.module.css';

interface IProps {
  actions: IRemoteCoverActionMetadata[];
  onExecute: (id: string) => void;
  actionStatus: 'idle' | 'pending' | 'success' | 'error';
}

/**
 * Демонстрирует api.getActionsMetadata — синхронный метод, возвращающий
 * список всех действий обложки. Каждое действие содержит id (Guid),
 * который используется для выполнения через api.executeAction.
 */
const ActionsMetadataSection: React.FC<IProps> = ({ actions, onExecute, actionStatus }) => {
  const { t } = useTranslation();

  return (
    <Section
      title={t('coverApiDemo.sections.actionsMetadata.title')}
      hint={t('coverApiDemo.sections.actionsMetadata.hint')}
      advice={t('coverApiDemo.advice.actionsMetadata')}
      code={`// api.getActionsMetadata(): Array<IRemoteCoverActionMetadata>
const actions = api.getActionsMetadata();
// actions: { id: Guid, title }

// Выполнение по Guid:
await api.executeAction(action.id);`}
    >
      {actions.length === 0 ? (
        <div className={sharedStyles.empty}>{t('demo.values.empty')}</div>
      ) : (
        <table className={sharedStyles.table}>
          <thead>
            <tr>
              <th className={sharedStyles.value}>ID (Guid)</th>
              <th className={sharedStyles.value}>{t('demo.labels.type')}</th>
              <th className={sharedStyles.value} />
            </tr>
          </thead>
          <tbody>
            {actions.map((action, i) => (
              <tr key={action.id || i}>
                <td className={sharedStyles.value}>{action.id}</td>
                <td className={sharedStyles.value}>{action.title}</td>
                <td className={sharedStyles.value}>
                  <button
                    type='button'
                    className={sharedStyles.button}
                    onClick={() => onExecute(action.id)}
                    disabled={actionStatus === 'pending'}
                  >
                    {t('coverApiDemo.buttons.execute')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Section>
  );
};

export default ActionsMetadataSection;
