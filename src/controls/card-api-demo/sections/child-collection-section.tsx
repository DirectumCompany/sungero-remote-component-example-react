import React from 'react';
import { ErrorBoundary, FallbackProps } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';

import styles from '../card-api-demo-view.module.css';
import KeyValueRow from '../shared/key-value-row';
import Section from '../shared/section';

interface IProps {
  collectionName: string | null;
  collectionNames: string[];
  collectionLength: number;
  operationResult: string;
  onCollectionNameChange: (name: string) => void;
  onAddNew: () => void;
  onRemoveLast: () => void;
  onForEach: () => void;
  onFilter: () => void;
  onFind: () => void;
  onMap: () => void;
  onSort: () => void;
}

const CollectionErrorFallback: React.FC<FallbackProps> = ({ error }) => (
  <div className={styles.errorFallback}>
    <div className={styles.errorTitle}>Collection error</div>
    <pre className={styles.errorMessage}>{error.message}</pre>
  </div>
);

const ChildCollectionSection: React.FC<IProps> = ({
  collectionName,
  collectionNames,
  collectionLength,
  operationResult,
  onCollectionNameChange,
  onAddNew,
  onRemoveLast,
  onForEach,
  onFilter,
  onFind,
  onMap,
  onSort
}) => {
  const { t } = useTranslation();

  return (
    <Section
      title={t('cardApiDemo.sections.childCollection.title')}
      hint={t('cardApiDemo.sections.childCollection.hint')}
      advice={t('cardApiDemo.advice.childCollection')}
      code={
        collectionName
          ? `// Методы коллекции (без предположений о свойствах):
const col = entity.${collectionName};
col.length;             // ${collectionLength}
await col.addNew();     // создать и добавить
await col.remove(item); // удалить
col.forEach(() => {});
col.filter((_, i) => i % 2 === 0);
col.find((_, i) => i > 0);
col.map((_, i) => i);
col.sort(() => Math.random() - 0.5);

// В реальном проекте — статический тип:
// interface MyChild extends IChildEntity<MyRoot> {
//   Title: string; Duration: number;
// }
// col.forEach(item => item.Title);
// См. src/controls/performed-work-details-grid/`
          : undefined
      }
    >
      {collectionName ? (
        <ErrorBoundary FallbackComponent={CollectionErrorFallback}>
          <div className={styles.loggerBlock}>
            <div className={styles.loggerBlockTitle}>
              {t('cardApiDemo.errors.proxyNote')}
            </div>
          </div>

          {collectionNames.length > 1 && (
            <div className={styles.actions}>
              <label>
                <span className={styles.fieldLabel}>
                  {t('cardApiDemo.labels.selectCollection')}:
                </span>
                <select
                  className={styles.field}
                  value={collectionName}
                  onChange={e => onCollectionNameChange(e.target.value)}
                >
                  {collectionNames.map(name => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}

          <table className={styles.table}>
            <tbody>
              <KeyValueRow
                label={`${collectionName}.length`}
                value={<span className={styles.counter}>{collectionLength}</span>}
              />
            </tbody>
          </table>

          <div className={styles.actions}>
            <button className={styles.button} onClick={onAddNew}>
              addNew()
            </button>
            <button
              className={styles.button}
              onClick={onRemoveLast}
              disabled={collectionLength === 0}
            >
              remove(last)
            </button>
            <button
              className={styles.button}
              onClick={onForEach}
              disabled={collectionLength === 0}
            >
              forEach
            </button>
          </div>

          <div className={styles.actions}>
            <button
              className={styles.button}
              onClick={onFilter}
              disabled={collectionLength === 0}
            >
              filter((_, i) ={'>'} i % 2)
            </button>
            <button
              className={styles.button}
              onClick={onFind}
              disabled={collectionLength === 0}
            >
              find((_, i) ={'>'} i {'>'} 0)
            </button>
            <button
              className={styles.button}
              onClick={onMap}
              disabled={collectionLength === 0}
            >
              map((_, i) ={'>'} i)
            </button>
            <button
              className={styles.button}
              onClick={onSort}
              disabled={collectionLength === 0}
            >
              sort(random)
            </button>
          </div>

          {operationResult && (
            <table className={styles.table}>
              <tbody>
                <KeyValueRow
                  label={t('cardApiDemo.labels.result')}
                  value={operationResult}
                />
              </tbody>
            </table>
          )}
        </ErrorBoundary>
      ) : (
        <div className={styles.empty}>
          {t('cardApiDemo.errors.noCollection')}
        </div>
      )}
    </Section>
  );
};

export default ChildCollectionSection;
