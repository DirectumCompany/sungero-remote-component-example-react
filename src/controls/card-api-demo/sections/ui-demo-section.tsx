import React from 'react';
import { useTranslation } from 'react-i18next';

import styles from '../card-api-demo-view.module.css';
import Modal from '../shared/modal';
import Section from '../shared/section';
import ToastContainer, { IToast } from '../shared/toast';
import Tooltip from '../shared/tooltip';

let toastId = 0;

const UiDemoSection: React.FC = () => {
  const { t } = useTranslation();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [toasts, setToasts] = React.useState<IToast[]>([]);

  const addToast = React.useCallback((type: IToast['type']) => {
    const id = String(++toastId);
    setToasts(prev => [...prev, { id, type, message: t(`cardApiDemo.ui.toastText`, { type }) }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, [t]);

  return (
    <>
      <Section
        title={t('cardApiDemo.sections.ui.title')}
        hint={t('cardApiDemo.sections.ui.hint')}
        advice={t('cardApiDemo.advice.ui')}
        code={`// Модал: createPortal в document.body
// Тултип: getBoundingClientRect + Portal + scroll-слежение
// Тосты: Portal-стек с автоудалением через setTimeout`}
      >
        <div className={styles.actions}>
          <button className={styles.button} onClick={() => setModalOpen(true)}>
            {t('cardApiDemo.buttons.openModal')}
          </button>
          <Tooltip content={t('cardApiDemo.ui.tooltipText')}>
            <button className={styles.button}>
              {t('cardApiDemo.buttons.showTooltip')}
            </button>
          </Tooltip>
          <button className={styles.button} onClick={() => addToast('info')}>
            {t('cardApiDemo.buttons.toastInfo')}
          </button>
          <button className={styles.button} onClick={() => addToast('success')}>
            {t('cardApiDemo.buttons.toastSuccess')}
          </button>
          <button className={styles.button} onClick={() => addToast('error')}>
            {t('cardApiDemo.buttons.toastError')}
          </button>
        </div>
      </Section>
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={t('cardApiDemo.modal.title')}>
        <p>{t('cardApiDemo.modal.portal')}</p>
        <p>{t('cardApiDemo.modal.cssModules')}</p>
        <p>{t('cardApiDemo.modal.theme')}</p>
        <p>{t('cardApiDemo.modal.escape')}</p>
        <p>{t('cardApiDemo.modal.focus')}</p>
        <p>{t('cardApiDemo.modal.stopPropagation')}</p>
      </Modal>
      <ToastContainer toasts={toasts} />
    </>
  );
};

export default UiDemoSection;
