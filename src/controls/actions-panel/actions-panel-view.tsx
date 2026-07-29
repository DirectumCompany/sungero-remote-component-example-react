import React from 'react';

import styles from './actions-panel-view.module.css';

export interface IButtonProps {
  name: string;
  title: string;
  onClick(): void;
}

interface IProps {
  buttons: IButtonProps[];
}

const ButtonsPanel: React.FC<IProps> = ({ buttons }) => {
  const panelButtons = buttons.map(b => {
    return (
      <button key={b.name} className={styles.button} title={b.title} onClick={b.onClick}>
        {b.name}
      </button>
    );
  });

  return <div className={styles.buttonsPanel}>{panelButtons}</div>;
};

export default ButtonsPanel;
