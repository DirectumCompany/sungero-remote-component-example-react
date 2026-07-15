import React from 'react';
import DataGrid, {
  Column,
  RenderCellProps,
  renderValue,
  RowsChangeData,
  textEditor
} from 'react-data-grid';
import { useTranslation } from 'react-i18next';

import 'react-data-grid/lib/styles.css';

import { IPerformedWork, IPerformedWorkDetails } from './types';

import './performed-work-details-grid-view.css';

interface IProps {
  entity: IPerformedWork;
}

interface IRowData {
  _entity?: IPerformedWorkDetails;
  Id?: number | string;
  Title?: string;
  JobKind?: string;
  Duration?: number;
  Comment?: string | null;
}

const CopyRowButton: React.FC<RenderCellProps<IRowData>> = ({ row }) => {
  const handleClick = async () => {
    const oldChild = row._entity;
    if (!oldChild) return;

    const rootEntity = oldChild.RootEntity;
    const isLocked =
      rootEntity.LockInfo && rootEntity.LockInfo.IsLocked && !rootEntity.LockInfo.IsLockedByMe;
    if (isLocked) return;

    const newChild = await oldChild.RootEntity.PerformedWorkDetails.addNew();

    await newChild.changeProperty('Title', oldChild.Title);
    await newChild.changeProperty('Comment', oldChild.Comment ?? '');
    await newChild.changeProperty('Duration', oldChild.Duration);
    if (oldChild.JobKind != null) {
      await newChild.changeProperty('JobKind', oldChild.JobKind);
    }
  };

  const { t } = useTranslation();
  return (
    <button type='button' className='performed-work-details-grid__row-button' onClick={handleClick}>
      {t('performedWorkDetailsGrid.buttons.copy')}
    </button>
  );
};

const RemoveRowButton: React.FC<RenderCellProps<IRowData>> = ({ row }) => {
  const handleClick = () => {
    const entity = row._entity;
    if (!entity) return;

    // Удаляем дочернюю сущность из коллекции.
    entity.RootEntity.PerformedWorkDetails.remove(entity);
  };

  const { t } = useTranslation();
  return (
    <button type='button' className='performed-work-details-grid__row-button' onClick={handleClick}>
      {t('performedWorkDetailsGrid.buttons.remove')}
    </button>
  );
};

const rowKeyGetter = (row: IRowData): number => {
  return row._entity?.Id ?? -1;
};

const handleRowsChange = (rows: IRowData[], info: RowsChangeData<IRowData>) => {
  const index = info.indexes[0];
  if (index === undefined) return;
  const changedRow = rows[index];
  let newValue = changedRow[info.column.key as keyof IRowData] as string | number;
  if (info.column.key === 'Duration') {
    newValue = parseInt(String(newValue), 10);
    if (isNaN(newValue)) throw new Error('Incorrect value.');
  }

  if (!changedRow._entity) return;

  const rootEntity = changedRow._entity.RootEntity;
  const isLocked =
    rootEntity.LockInfo && rootEntity.LockInfo.IsLocked && !rootEntity.LockInfo.IsLockedByMe;
  if (isLocked) return;

  changedRow._entity.changeProperty(info.column.key, newValue as NonNullable<unknown>);
};

const sum = (arr: number[]): number => {
  return arr.reduce((partialSum, a) => partialSum + a, 0);
};

const PerformedWorkDetailsGridView: React.FC<IProps> = ({ entity }) => {
  const { t } = useTranslation();
  const works = entity.PerformedWorkDetails;
  const durationSum = sum(works.map(w => w.Duration));
  const summaryRowId = t('performedWorkDetailsGrid.summary.total');
  const [summaryRows, setSummaryRows] = React.useState<IRowData[]>([
    { Id: summaryRowId, Duration: durationSum }
  ]);
  const firstSummaryRow = summaryRows[0];
  if (firstSummaryRow && firstSummaryRow.Duration !== durationSum) {
    setSummaryRows([{ Id: summaryRowId, Duration: durationSum }]);
  }

  const handleAddEntryClick = React.useCallback(async () => {
    // Добавляем новую дочернюю сущность в коллекцию.
    await works.addNew();
  }, [works]);

  const columns: Column<IRowData>[] = React.useMemo(
    () => [
      {
        key: 'Id',
        name: t('performedWorkDetailsGrid.columns.id'),
        sortable: true,
        width: 60,
        summaryCellClass: 'performed-work-details-grid__summary-cell',
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        renderSummaryCell: renderValue as any
      },
      {
        key: 'Title',
        name: t('performedWorkDetailsGrid.columns.title'),
        sortable: true,
        summaryCellClass: 'performed-work-details-grid__summary-cell',
        renderEditCell: textEditor
      },
      {
        key: 'JobKind',
        name: t('performedWorkDetailsGrid.columns.jobKind'),
        sortable: true,
        summaryCellClass: 'performed-work-details-grid__summary-cell'
      },
      {
        key: 'Duration',
        name: t('performedWorkDetailsGrid.columns.duration'),
        sortable: true,
        summaryCellClass: 'performed-work-details-grid__summary-cell',
        renderEditCell: textEditor,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        renderSummaryCell: renderValue as any
      },
      {
        key: 'Comment',
        name: t('performedWorkDetailsGrid.columns.comment'),
        sortable: true,
        summaryCellClass: 'performed-work-details-grid__summary-cell',
        renderEditCell: textEditor
      },
      {
        key: 'CopyButton',
        name: '',
        summaryCellClass: 'performed-work-details-grid__summary-cell',
        renderCell: CopyRowButton,
        width: 104
      },
      {
        key: 'RemoveButton',
        name: '',
        summaryCellClass: 'performed-work-details-grid__summary-cell',
        renderCell: RemoveRowButton,
        width: 91
      }
    ],
    [t]
  );

  const data: IRowData[] = React.useMemo(
    () =>
      works.map(work => ({
        _entity: work,
        Id: work.Id,
        Title: work.Title,
        JobKind: work.JobKind?.DisplayValue,
        Duration: work.Duration,
        Comment: work.Comment
      })),
    [works]
  );

  return (
    <div className='performed-work-details-grid'>
      <div className='performed-work-details-grid__top-buttons'>
        <button
          type='button'
          className='performed-work-details-grid__add-new-button'
          onClick={handleAddEntryClick}
        >
          {t('performedWorkDetailsGrid.buttons.add')}
        </button>
      </div>
      <DataGrid
        className='performed-work-details-grid__grid'
        columns={columns}
        rows={data}
        rowKeyGetter={rowKeyGetter}
        bottomSummaryRows={summaryRows}
        onRowsChange={handleRowsChange}
      />
    </div>
  );
};

export default PerformedWorkDetailsGridView;
