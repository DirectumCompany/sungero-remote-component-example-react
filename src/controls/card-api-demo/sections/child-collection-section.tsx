import React from 'react';
import { ErrorBoundary, FallbackProps } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';

import KeyValueRow from '../../../shared/components/key-value-row';
import Section from '../../../shared/components/section';
import sharedStyles from '../../../shared/styles/demo-view.module.css';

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
  <div className={sharedStyles.errorFallback}>
    <div className={sharedStyles.errorTitle}>Collection error</div>
    <pre className={sharedStyles.errorMessage}>{error.message}</pre>
  </div>
);

/**
 * Демонстрирует IChildEntityCollection — дочерние коллекции сущности.
 * Показывает все доступные методы: addNew, remove, forEach, filter, find, map, sort.
 * После мутирующих операций (addNew/remove) сущность перезапрашивается через getEntity.
 */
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
      title={t('demo.sections.childCollection.title')}
      hint={t('demo.sections.childCollection.hint')}
      advice={t('demo.advice.childCollection')}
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
          <div className={sharedStyles.loggerBlock}>
            <div className={sharedStyles.loggerBlockTitle}>{t('demo.errors.proxyNote')}</div>
          </div>

          {collectionNames.length > 1 && (
            <div className={sharedStyles.actions}>
              <label>
                <span className={sharedStyles.fieldLabel}>
                  {t('demo.labels.selectCollection')}:
                </span>
                <select
                  className={sharedStyles.field}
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

          <table className={sharedStyles.table}>
            <tbody>
              <KeyValueRow
                label={`${collectionName}.length`}
                value={<span className={sharedStyles.counter}>{collectionLength}</span>}
              />
            </tbody>
          </table>

          <div className={sharedStyles.actions}>
            <button type='button' className={sharedStyles.button} onClick={onAddNew}>
              addNew()
            </button>
            <button
              type='button'
              className={sharedStyles.button}
              onClick={onRemoveLast}
              disabled={collectionLength === 0}
            >
              remove(last)
            </button>
            <button
              type='button'
              className={sharedStyles.button}
              onClick={onForEach}
              disabled={collectionLength === 0}
            >
              forEach
            </button>
          </div>

          <div className={sharedStyles.actions}>
            <button
              type='button'
              className={sharedStyles.button}
              onClick={onFilter}
              disabled={collectionLength === 0}
            >
              filter((_, i) ={'>'} i % 2)
            </button>
            <button
              type='button'
              className={sharedStyles.button}
              onClick={onFind}
              disabled={collectionLength === 0}
            >
              find((_, i) ={'>'} i {'>'} 0)
            </button>
            <button
              type='button'
              className={sharedStyles.button}
              onClick={onMap}
              disabled={collectionLength === 0}
            >
              map((_, i) ={'>'} i)
            </button>
            <button
              type='button'
              className={sharedStyles.button}
              onClick={onSort}
              disabled={collectionLength === 0}
            >
              sort(random)
            </button>
          </div>

          {operationResult ? (
            <table className={sharedStyles.table}>
              <tbody>
                <KeyValueRow label={t('demo.labels.result')} value={operationResult} />
              </tbody>
            </table>
          ) : null}
        </ErrorBoundary>
      ) : (
        <div className={sharedStyles.empty}>{t('demo.errors.noCollection')}</div>
      )}
    </Section>
  );
};

export default ChildCollectionSection;
