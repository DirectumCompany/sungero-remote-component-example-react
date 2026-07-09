import * as React from 'react';
import { createRoot } from 'react-dom/client';
import {
  ControlCleanupCallback,
  ILoaderArgs,
  IRemoteComponentCoverApi
} from '@directum/sungero-remote-component-types';

import CoverApiDemo from '../controls/cover-api-demo/cover-api-demo';

export default (args: ILoaderArgs): Promise<ControlCleanupCallback> => {
  const root = createRoot(args.container);
  root.render(
    <CoverApiDemo
      initialContext={args.initialContext}
      api={args.api as IRemoteComponentCoverApi}
      controlInfo={args.controlInfo}
    />
  );
  return Promise.resolve(() => root.unmount());
};
