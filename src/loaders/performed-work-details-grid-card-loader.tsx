import * as React from 'react';
import {
  ControlCleanupCallback,
  ILoaderArgs,
  IRemoteComponentCardApi
} from '@directum/sungero-remote-component-types';
import { createRoot } from 'react-dom/client';

import PerformedWorkDetailsGrid from '../controls/performed-work-details-grid/performed-work-details-grid';

/**
 * Загрузчик контрола для контекста карточки.
 * @param args Аргументы загрузчика.
 */
export default (args: ILoaderArgs): Promise<ControlCleanupCallback> => {
  const root = createRoot(args.container);
  root.render(
    <PerformedWorkDetailsGrid
      initialContext={args.initialContext}
      api={args.api as IRemoteComponentCardApi}
    />
  );
  return Promise.resolve(() => root.unmount());
};
