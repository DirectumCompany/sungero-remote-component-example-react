import {
  IChildEntity,
  IEntity,
  INavigationPropertyValue
} from '@directum/sungero-remote-component-types';

export interface IVersionEntity extends IChildEntity<IEntity> {
  Number: number;
  AssociatedApplication: INavigationPropertyValue | null;
  Author: INavigationPropertyValue | null;
  Body: unknown;
  BodyAssociatedApplication: INavigationPropertyValue | null;
  Created: string;
  Note: string;
}
