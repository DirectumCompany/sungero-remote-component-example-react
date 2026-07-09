import React from 'react';
import { ILockInfo } from '@directum/sungero-remote-component-types';
import { useTranslation } from 'react-i18next';

import sharedStyles from '../../../shared/styles/demo-view.module.css';
import KeyValueRow from '../../../shared/components/key-value-row';
import Section from '../../../shared/components/section';

interface IProps {
  lockInfo: ILockInfo | null;
}

const LockInfoSection: React.FC<IProps> = ({ lockInfo }) => {
  const { t } = useTranslation();

  return (
    <Section
      title={t('demo.sections.lockInfo.title')}
      hint={t('demo.sections.lockInfo.hint')}
      advice={t('demo.advice.lockInfo')}
      code={`// entity.LockInfo: ILockInfo | null
const { IsLocked, IsLockedByMe, IsLockedHere, OwnerName } = entity.LockInfo;`}
    >
      {lockInfo ? (
        <table className={sharedStyles.table}>
          <tbody>
            <KeyValueRow
              label="IsLocked"
              value={lockInfo.IsLocked ? t('demo.values.yes') : t('demo.values.no')}
            />
            <KeyValueRow
              label="IsLockedByMe"
              value={
                lockInfo.IsLockedByMe ? t('demo.values.yes') : t('demo.values.no')
              }
            />
            <KeyValueRow
              label="IsLockedHere"
              value={
                lockInfo.IsLockedHere ? t('demo.values.yes') : t('demo.values.no')
              }
            />
            <KeyValueRow label="OwnerName" value={lockInfo.OwnerName} />
            <KeyValueRow
              label="LockTime"
              value={new Date(lockInfo.LockTime).toLocaleString()}
            />
          </tbody>
        </table>
      ) : (
        <div className={sharedStyles.empty}>{t('demo.values.notSet')}</div>
      )}
    </Section>
  );
};

export default LockInfoSection;
