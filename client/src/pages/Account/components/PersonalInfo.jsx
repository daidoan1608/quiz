import { createProfileFields } from '../constants/profileFields';
import { usePersonalInfoForm } from '../hooks/usePersonalInfoForm';
import PersonalInfoActions from './PersonalInfoActions';
import PersonalInfoFields from './PersonalInfoFields';

const PersonalInfo = ({ user, onSave, saving, texts }) => {
  const {
    formValues,
    handleCancel,
    handleChange,
    handleSubmit,
    isEditing,
    setIsEditing,
  } = usePersonalInfoForm({ onSave, user });
  const fields = createProfileFields({ formValues, handleChange, texts, user });

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-4 dark:border-gray-700">
        <h2 className="flex items-center gap-2.5 text-xl sm:text-2xl font-bold tracking-[-0.01em] text-gray-900 dark:text-white">
          <span className="material-symbols-outlined text-primary">person</span>
          {texts.personalInfo || 'Thông tin cá nhân'}
        </h2>
        <PersonalInfoActions
          isEditing={isEditing}
          onCancel={handleCancel}
          onEdit={() => setIsEditing(true)}
          saving={saving}
          texts={texts}
        />
      </div>

      <PersonalInfoFields fields={fields} isEditing={isEditing} texts={texts} />
    </form>
  );
};

export default PersonalInfo;
