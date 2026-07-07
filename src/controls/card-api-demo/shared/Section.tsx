import React from 'react';

import styles from '../card-api-demo-view.module.css';

interface IProps {
  title: string;
  hint: string;
  code?: string;
  children: React.ReactNode;
}

const Section: React.FC<IProps> = ({ title, hint, code, children }) => (
  <div className={styles.section}>
    <div className={styles.header}>{title}</div>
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
