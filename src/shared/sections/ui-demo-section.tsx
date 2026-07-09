import React from 'react';
import { useTranslation } from 'react-i18next';

import Modal from '../components/modal';
import Section from '../components/section';
import ToastContainer, { IToast } from '../components/toast';
import Tooltip from '../components/tooltip';
import styles from '../styles/demo-view.module.css';

let toastId = 0;

const UiDemoSection: React.FC = () => {
  const { t } = useTranslation();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [toasts, setToasts] = React.useState<IToast[]>([]);

  const addToast = React.useCallback(
    (type: IToast['type']) => {
      const id = String(++toastId);
      setToasts(prev => [
        ...prev,
        { id, type, message: t(`demo.sections.ui.toastText`, { type }) }
      ]);
      setTimeout(() => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
      }, 4000);
    },
    [t]
  );

  return (
    <>
      <Section
        title={t('demo.sections.ui.title')}
        hint={t('demo.sections.ui.hint')}
        advice={t('demo.advice.ui')}
        code={`// Модал: createPortal в document.body
// Тултип: getBoundingClientRect + Portal + scroll-слежение
// Тосты: Portal-стек с автоудалением через setTimeout`}
      >
        <div className={styles.actions}>
          <button className={styles.button} onClick={() => setModalOpen(true)}>
            {t('demo.buttons.openModal')}
          </button>
          <Tooltip content={t('demo.sections.ui.tooltipText')}>
            <button className={styles.button}>{t('demo.buttons.showTooltip')}</button>
          </Tooltip>
          <button className={styles.button} onClick={() => addToast('info')}>
            {t('demo.buttons.toastInfo')}
          </button>
          <button className={styles.button} onClick={() => addToast('success')}>
            {t('demo.buttons.toastSuccess')}
          </button>
          <button className={styles.button} onClick={() => addToast('error')}>
            {t('demo.buttons.toastError')}
          </button>
        </div>
      </Section>
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={t('demo.modal.title')}>
        <p>{t('demo.modal.portal')}</p>
        <p>{t('demo.modal.cssModules')}</p>
        <p>{t('demo.modal.theme')}</p>
        <p>{t('demo.modal.escape')}</p>
        <p>{t('demo.modal.focus')}</p>
        <p>{t('demo.modal.stopPropagation')}</p>
      </Modal>
      <ToastContainer toasts={toasts} />
    </>
  );
};

export default UiDemoSection;
