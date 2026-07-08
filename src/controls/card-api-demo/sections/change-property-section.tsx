import React from 'react';
import { useTranslation } from 'react-i18next';

import styles from '../card-api-demo-view.module.css';
import Section from '../shared/section';

interface IProps {
  propertyName: string;
  propertyValue: string;
  isPropertyEnabled: boolean;
  onChangeProperty: (value: string) => void;
}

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
      title={t('cardApiDemo.sections.changeProperty.title')}
      hint={t('cardApiDemo.sections.changeProperty.hint', { propertyName: propertyName || '—' })}
      advice={t('cardApiDemo.advice.changeProperty')}
      code={propertyName ? `await entity.changeProperty('${propertyName}', 'newValue');` : '// No editable property available'}
    >
      {hasNoEditableProperty ? (
        <div className={styles.noEditableProperty}>
          {t('cardApiDemo.errors.noEditableProperty')}
        </div>
      ) : (
        <div className={styles.actions}>
          <label>
            <span className={styles.fieldLabel}>{propertyName}:</span>
            <input
              className={styles.field}
              type="text"
              value={editorValue}
              onChange={e => setEditorValue(e.target.value)}
              disabled={!isPropertyEnabled}
            />
          </label>
          <button
            className={`${styles.button}${!isPropertyEnabled ? ` ${styles.buttonDisabled}` : ''}`}
            onClick={() => onChangeProperty(editorValue)}
            disabled={!isPropertyEnabled}
          >
            {t('cardApiDemo.buttons.changeProperty')}
          </button>
        </div>
      )}
    </Section>
  );
};

export default ChangePropertySection;
