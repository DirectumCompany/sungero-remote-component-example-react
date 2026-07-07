import * as React from 'react';
import { createRoot } from 'react-dom/client';
import {
  ControlCleanupCallback,
  ILoaderArgs,
  IRemoteComponentCardApi
} from '@directum/sungero-remote-component-types';

import CardApiDemo from '../controls/card-api-demo/card-api-demo';

export default (args: ILoaderArgs): Promise<ControlCleanupCallback> => {
  const root = createRoot(args.container);
  root.render(
    <CardApiDemo
      initialContext={args.initialContext}
      api={args.api as IRemoteComponentCardApi}
      controlInfo={args.controlInfo}
    />
  );
  return Promise.resolve(() => root.unmount());
};
