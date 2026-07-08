import React from 'react';

import styles from '../card-api-demo-view.module.css';
import Tooltip from './tooltip';

interface IProps {
  title: string;
  hint: string;
  code?: string;
  advice?: string;
  children: React.ReactNode;
}

const Section: React.FC<IProps> = ({ title, hint, code, advice, children }) => (
  <div className={styles.section}>
    <div className={styles.headerRow}>
      <div className={styles.header}>{title}</div>
      {advice && (
        <Tooltip content={advice}>
          <span className={styles.adviceIcon}>?</span>
        </Tooltip>
      )}
    </div>
    <div className={styles.hint}>{hint}</div>
    {code && (
      <pre className={styles.code}>
        <code>{code}</code>
      </pre>
    )}
    <div className={styles.body}>{children}</div>
  </div>
);

export default Section;
