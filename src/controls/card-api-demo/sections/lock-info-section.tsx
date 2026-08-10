import React from 'react';
import { ILockInfo } from '@directum/sungero-remote-component-types';
import { useTranslation } from 'react-i18next';

import KeyValueRow from '../../../shared/components/key-value-row';
import Section from '../../../shared/components/section';
import sharedStyles from '../../../shared/styles/demo-view.module.css';

interface IProps {
  lockInfo: ILockInfo | null;
}

/**
 * Демонстрирует entity.LockInfo — информацию о блокировке сущности.
 * Позволяет понять, можно ли редактировать сущность: проверять IsLocked,
 * IsLockedByMe (заблокирована текущим пользователем) и IsLockedHere
 * (заблокирована в текущей сессии).
 */
const LockInfoSection: React.FC<IProps> = ({ lockInfo }) => {
  const { t } = useTranslation();

  return (
    <Section
      title={t('demo.sections.lockInfo.title')}
      hint={t('demo.sections.lockInfo.hint')}
      advice={t('demo.advice.lockInfo')}
      code={`// entity.LockInfo: ILockInfo | null
const { IsLocked, IsLockedByMe, IsLockedHere, OwnerName, LockTime } = entity.LockInfo;`}
    >
      {lockInfo ? (
        <table className={sharedStyles.table}>
          <tbody>
            <KeyValueRow
              label='IsLocked'
              value={lockInfo.IsLocked ? t('demo.values.yes') : t('demo.values.no')}
            />
            <KeyValueRow
              label='IsLockedByMe'
              value={lockInfo.IsLockedByMe ? t('demo.values.yes') : t('demo.values.no')}
            />
            <KeyValueRow
              label='IsLockedHere'
              value={lockInfo.IsLockedHere ? t('demo.values.yes') : t('demo.values.no')}
            />
            <KeyValueRow label='OwnerName' value={lockInfo.OwnerName} />
            <KeyValueRow label='LockTime' value={new Date(lockInfo.LockTime).toLocaleString()} />
          </tbody>
        </table>
      ) : (
        <div className={sharedStyles.empty}>{t('demo.values.notSet')}</div>
      )}
    </Section>
  );
};

export default LockInfoSection;
