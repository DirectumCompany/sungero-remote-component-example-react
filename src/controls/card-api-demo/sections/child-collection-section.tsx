import React from 'react';
import { ErrorBoundary, FallbackProps } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';

import Section from '../../../shared/components/section';
import { IKnownCollectionData } from '../use-card-api';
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
  knownCollectionData: IKnownCollectionData | null;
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
  onForEach,
  onFilter,
  onFind,
  onMap,
  onSort,
  knownCollectionData
}) => {
  const { t } = useTranslation();

  const collectionSelect = (
    <div className={sharedStyles.actions}>
      <label>
        <span className={sharedStyles.fieldLabel}>{t('demo.labels.selectCollection')}:</span>
        <select
          className={sharedStyles.field}
          value={collectionName ?? ''}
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
  );

  return (
    <Section
      title={t('demo.sections.childCollection.title')}
      hint={t('demo.sections.childCollection.hint')}
      advice={t('demo.advice.childCollection')}
      code={
        collectionName
          ? knownCollectionData
            ? knownCollectionData.codeSample
            : `// ❌ Нет универсального способа прочитать поля дочерней сущности.
// Дочерние сущности — прокси-объекты хоста. Доступ к свойствам
// возможен только через прямое обращение entity.SomeField.
// entity['SomeField'], Object.keys() и for...in не работают.
// Единственный правильный подход — статический TypeScript-интерфейс,
// расширяющий IChildEntity. Контрол должен знать структуру
// коллекции на этапе сборки.
//
// Методы коллекции (без предположений о свойствах):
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
          {collectionNames.length > 0 && collectionSelect}

          {knownCollectionData ? (
            <>
              <table className={sharedStyles.table}>
                <thead>
                  <tr>
                    {knownCollectionData.columns.map(col => (
                      <th key={col.key}>{t(col.labelKey)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {knownCollectionData.rows.map((row, i) => (
                    <tr key={row.id ?? i}>
                      {knownCollectionData.columns.map(col => (
                        <td key={col.key}>{row[col.key]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className={sharedStyles.actions}>
                <button
                  type='button'
                  className={sharedStyles.button}
                  onClick={onAddNew}
                  disabled={knownCollectionData.readOnly}
                >
                  addNew()
                </button>
                <button
                  type='button'
                  className={sharedStyles.button}
                  onClick={onRemoveLast}
                  disabled={knownCollectionData.readOnly || collectionLength === 0}
                >
                  remove(last)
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
          ) : (
            <>
              <div className={sharedStyles.loggerBlock}>
                <div className={sharedStyles.loggerBlockTitle}>{t('demo.errors.proxyNote')}</div>
              </div>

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
