import React from 'react';
import { ILockInfo } from '@directum/sungero-remote-component-types';
import { useTranslation } from 'react-i18next';

import styles from '../card-api-demo-view.module.css';
import KeyValueRow from '../shared/key-value-row';
import Section from '../shared/section';

interface IProps {
  lockInfo: ILockInfo | null;
}

const LockInfoSection: React.FC<IProps> = ({ lockInfo }) => {
  const { t } = useTranslation();

  return (
    <Section
      title={t('cardApiDemo.sections.lockInfo.title')}
      hint={t('cardApiDemo.sections.lockInfo.hint')}
      advice={t('cardApiDemo.advice.lockInfo')}
      code={`// entity.LockInfo: ILockInfo | null
const { IsLocked, IsLockedByMe, IsLockedHere, OwnerName } = entity.LockInfo;`}
    >
      {lockInfo ? (
        <table className={styles.table}>
          <tbody>
            <KeyValueRow
              label="IsLocked"
              value={lockInfo.IsLocked ? t('cardApiDemo.values.yes') : t('cardApiDemo.values.no')}
            />
            <KeyValueRow
              label="IsLockedByMe"
              value={
                lockInfo.IsLockedByMe ? t('cardApiDemo.values.yes') : t('cardApiDemo.values.no')
              }
            />
            <KeyValueRow
              label="IsLockedHere"
              value={
                lockInfo.IsLockedHere ? t('cardApiDemo.values.yes') : t('cardApiDemo.values.no')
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
        <div className={styles.empty}>{t('cardApiDemo.values.notSet')}</div>
      )}
    </Section>
  );
};

export default LockInfoSection;
