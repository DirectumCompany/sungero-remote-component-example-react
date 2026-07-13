import {
  IEntity,
  IRemoteComponentCardApi,
  IRemoteComponentCoverApi,
  IRemoteCoverActionMetadata
} from '@directum/sungero-remote-component-types';

/** Заглушка API для отладки в режиме standalone. Реализует Card API и Cover API. */
class HostStubApi implements IRemoteComponentCardApi, IRemoteComponentCoverApi {
  public executeAction(actionName: string): Promise<void> {
    console.log(`Action ${actionName} executed.`);
    return Promise.resolve();
  }

  public canExecuteAction(actionName: string): boolean {
    return true;
  }

  public getEntity<T extends IEntity>(): T {
    return {
      Id: 1,
      DisplayValue: 'Test Entity',
      PerformedWorkDetails: [
        {
          Id: 42,
          DisplayValue: 'Child Entity',
          Title: 'Work',
          JobKind: 1,
          Duration: 8,
          Comment: 'Работал'
        },
        {
          Id: 43,
          DisplayValue: 'Child Entity',
          Title: 'Work',
          JobKind: 1,
          Duration: 5,
          Comment: 'Работал'
        }
      ]
    } as unknown as T;
  }

  public onControlUpdate?: () => void;

  public getActionsMetadata(): IRemoteCoverActionMetadata[] {
    return [
      {
        id: '00000000-0000-0000-0000-000000000001',
        title: 'Действие 1',
        description: 'Тестовое действие №1'
      },
      {
        id: '00000000-0000-0000-0000-000000000002',
        title: 'Действие 2',
        description: 'Тестовое действие №2'
      },
      {
        id: '00000000-0000-0000-0000-000000000003',
        title: 'Действие 3',
        description: 'Тестовое действие №3 с проверкой статуса'
      }
    ];
  }

  public async getSettings(): Promise<Record<string, string>> {
    return {
      setting1: 'value1',
      setting2: 'value2',
      setting3: 'value3'
    };
  }
}

const api: IRemoteComponentCardApi & IRemoteComponentCoverApi = new HostStubApi();
export default api;
