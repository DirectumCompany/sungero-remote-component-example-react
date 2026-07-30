import React from 'react';
import { ErrorBoundary, FallbackProps } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';

import Section from '../../../shared/components/section';
import sharedStyles from '../../../shared/styles/demo-view.module.css';

interface IVersionRow {
  id: number;
  number: number;
  author: string;
  created: string;
  associatedApp: string;
}

interface IProps {
  collectionName: string | null;
  collectionNames: string[];
  collectionLength: number;
  operationResult: string;
  onCollectionNameChange: (name: string) => void;
  onAddNew: () => void;
  onRemoveLast: () => void;
  onRemoveItem: (index: number) => void;
  onForEach: () => void;
  onFilter: () => void;
  onFind: () => void;
  onMap: () => void;
  onSort: () => void;
  isVersionCollection: boolean;
  versionRows: IVersionRow[] | null;
}

const CollectionErrorFallback: React.FC<FallbackProps> = ({ error }) => (
  <div className={sharedStyles.errorFallback}>
    <div className={sharedStyles.errorTitle}>Collection error</div>
    <pre className={sharedStyles.errorMessage}>{error.message}</pre>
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
  onRemoveItem,
  onForEach,
  onFilter,
  onFind,
  onMap,
  onSort,
  isVersionCollection,
  versionRows
}) => {
  const { t } = useTranslation();

  return (
    <Section
      title={t('demo.sections.childCollection.title')}
      hint={t('demo.sections.childCollection.hint')}
      advice={t('demo.advice.childCollection')}
      code={
        collectionName
          ? isVersionCollection
            ? `// Типизированный доступ к свойствам Версий:
interface IVersion extends IChildEntity<IEntity> {
  Number: number;
  Author: INavigationPropertyValue;
  Created: string;
  AssociatedApplication: string;
}
const col = entity.${collectionName} as IChildEntityCollection<IEntity, IVersion>;
col.forEach(v => console.log(v.Number, v.Author.DisplayValue));`
            : `// Методы коллекции (без предположений о свойствах):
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
          {isVersionCollection && versionRows ? (
            <>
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
                <thead>
                  <tr>
                    <th>{t('demo.versionTable.id')}</th>
                    <th>{t('demo.versionTable.number')}</th>
                    <th>{t('demo.versionTable.author')}</th>
                    <th>{t('demo.versionTable.created')}</th>
                    <th>{t('demo.versionTable.associatedApp')}</th>
                  </tr>
                </thead>
                <tbody>
                  {versionRows.map((row, i) => (
                    <tr key={row.id}>
                      <td>{row.id}</td>
                      <td>{row.number}</td>
                      <td>{row.author}</td>
                      <td>{row.created}</td>
                      <td>{row.associatedApp}</td>
                      <td>
                        <button
                          type='button'
                          className={sharedStyles.button}
                          onClick={() => onRemoveItem(i)}
                        >
                          remove
                        </button>
                      </td>
                    </tr>
                  ))}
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
              </div>
            </>
          ) : (
            <>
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
                  <tr>
                    <td className={sharedStyles.key}>{`${collectionName}.length`}</td>
                    <td className={sharedStyles.value}>
                      <span className={sharedStyles.counter}>{collectionLength}</span>
                    </td>
                  </tr>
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
                    <tr>
                      <td className={sharedStyles.key}>{t('demo.labels.result')}</td>
                      <td className={sharedStyles.value}>{operationResult}</td>
                    </tr>
                  </tbody>
                </table>
              ) : null}
            </>
          )}
        </ErrorBoundary>
      ) : (
        <div className={sharedStyles.empty}>{t('demo.errors.noCollection')}</div>
      )}
    </Section>
  );
};

export default ChildCollectionSection;
