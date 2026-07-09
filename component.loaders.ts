import { IRemoteControlLoader } from '@directum/sungero-remote-component-types';

import * as ActionPanelCoverLoader from './src/loaders/actions-panel-cover-loader';
import * as CardApiDemoCardLoader from './src/loaders/card-api-demo-card-loader';
import * as CoverApiDemoCoverLoader from './src/loaders/cover-api-demo-cover-loader';
import * as GanttCoverLoader from './src/loaders/gantt-cover-loader';
import * as PerformedWorkDetailsGridCardLoader from './src/loaders/performed-work-details-grid-card-loader';
import * as StringControlCardLoader from './src/loaders/string-control-card-loader';

// Загрузчики контролов компонента.
const loaders: Record<string, IRemoteControlLoader> = {
  'actions-panel-cover-loader': ActionPanelCoverLoader,
  'card-api-demo-card-loader': CardApiDemoCardLoader,
  'cover-api-demo-cover-loader': CoverApiDemoCoverLoader,
  'gantt-cover-loader': GanttCoverLoader,
  'performed-work-details-grid-card-loader': PerformedWorkDetailsGridCardLoader,
  'string-control-card-loader': StringControlCardLoader
};

export default loaders;
