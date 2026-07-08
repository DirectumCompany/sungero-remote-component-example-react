import React from 'react';
import { ErrorBoundary, FallbackProps } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';

import styles from '../card-api-demo-view.module.css';
import Section from '../shared/section';

interface IProps {
  renderCrash: boolean;
  onThrowRenderError: () => void;
  onThrowAsyncError: () => void;
  onSafeAsyncCall: () => void;
  safeAsyncResult: 'idle' | 'success' | 'error';
}

const ErrorFallback: React.FC<FallbackProps> = ({ error }) => {
  const { t } = useTranslation();

  return (
    <div className={styles.errorFallback}>
      <div className={styles.errorTitle}>{t('cardApiDemo.errors.caught')}</div>
      <pre className={styles.errorMessage}>{error.message}</pre>
    </div>
  );
};

const CrashableBlock: React.FC<{ crash: boolean }> = ({ crash }) => {
  if (crash) {
    throw new Error('Render error: caught by ErrorBoundary');
  }
  return null;
};

const ErrorHandlingSection: React.FC<IProps> = ({
  renderCrash,
  onThrowRenderError,
  onThrowAsyncError,
  onSafeAsyncCall,
  safeAsyncResult
}) => {
  const { t } = useTranslation();

  return (
    <Section
      title={t('cardApiDemo.sections.errorHandling.title')}
      hint={t('cardApiDemo.sections.errorHandling.hint')}
      advice={t('cardApiDemo.advice.errorHandling')}
      code={`// ErrorBoundary: ловит ошибки рендера
<ErrorBoundary FallbackComponent={ErrorFallback}>
  <CrashableBlock crash={renderCrash} />
</ErrorBoundary>

// Асинхронные ошибки: только try/catch + logger
setTimeout(() => { throw err; }, 0);  // ❌ мимо ErrorBoundary

try {
  await riskyOperation();
} catch (err) {
  context.logger.error(err);  // ✅ поймано и залогировано
}`}
    >
      <div className={styles.loggerBlock}>
        <div className={styles.loggerBlockTitle}>
          {t('cardApiDemo.errors.catchesRender')}
        </div>
        <ErrorBoundary FallbackComponent={ErrorFallback} resetKeys={[renderCrash]}>
          <CrashableBlock crash={renderCrash} />
        </ErrorBoundary>
        <div className={styles.actions}>
          <button className={styles.button} onClick={onThrowRenderError}>
            {t('cardApiDemo.buttons.throwRenderError')}
          </button>
        </div>
      </div>

      <div className={styles.loggerBlock}>
        <div className={styles.loggerBlockTitle}>
          {t('cardApiDemo.errors.asyncNotCaught')}
        </div>
        <div className={styles.actions}>
          <button className={styles.button} onClick={onThrowAsyncError}>
            {t('cardApiDemo.buttons.throwAsyncError')}
          </button>
        </div>
      </div>

      <div className={styles.loggerBlock}>
        <div className={styles.loggerBlockTitle}>
          try/catch + context.logger.error
        </div>
        <div className={styles.actions}>
          <button className={styles.button} onClick={onSafeAsyncCall}>
            {t('cardApiDemo.buttons.safeAsyncCall')}
          </button>
          {safeAsyncResult === 'error' && (
            <span className={styles.badge}>
              {t('cardApiDemo.errors.caughtAndLogged')}
            </span>
          )}
        </div>
      </div>
    </Section>
  );
};

export default ErrorHandlingSection;
