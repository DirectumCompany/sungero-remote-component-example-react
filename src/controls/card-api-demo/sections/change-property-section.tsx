import React from 'react';
import { useTranslation } from 'react-i18next';

import Section from '../../../shared/components/section';
import sharedStyles from '../../../shared/styles/demo-view.module.css';

interface IProps {
  propertyName: string;
  propertyValue: string;
  isPropertyEnabled: boolean;
  onChangeProperty: (value: string) => void;
}

/**
 * Демонстрирует entity.changeProperty — единственный способ изменить
 * свойство сущности через API. Прямое присваивание не работает:
 * сущность является прокси-объектом, все изменения должны идти через этот метод.
 */
const ChangePropertySection: React.FC<IProps> = ({
  propertyName,
  propertyValue,
  isPropertyEnabled,
  onChangeProperty
}) => {
  const [editorValue, setEditorValue] = React.useState(propertyValue);
  React.useEffect(() => {
    setEditorValue(propertyValue);
  }, [propertyValue]);
  const { t } = useTranslation();

  const hasNoEditableProperty = !propertyName;

  return (
    <Section
      title={t('demo.sections.changeProperty.title')}
      hint={t('demo.sections.changeProperty.hint', { propertyName: propertyName || '—' })}
      advice={t('demo.advice.changeProperty')}
      code={
        propertyName
          ? `await entity.changeProperty('${propertyName}', 'newValue');`
          : '// No editable property available'
      }
    >
      {hasNoEditableProperty ? (
        <div className={sharedStyles.noEditableProperty}>{t('demo.errors.noEditableProperty')}</div>
      ) : (
        <div className={sharedStyles.actions}>
          <label>
            <span className={sharedStyles.fieldLabel}>{propertyName}:</span>
            <input
              className={sharedStyles.field}
              type='text'
              value={editorValue}
              onChange={e => setEditorValue(e.target.value)}
              disabled={!isPropertyEnabled}
            />
          </label>
          <button
            className={`${sharedStyles.button}${!isPropertyEnabled ? ` ${sharedStyles.buttonDisabled}` : ''}`}
            onClick={() => onChangeProperty(editorValue)}
            disabled={!isPropertyEnabled}
          >
            {t('demo.buttons.changeProperty')}
          </button>
        </div>
      )}
    </Section>
  );
};

export default ChangePropertySection;
