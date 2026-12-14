import { Routes, Route } from 'react-router-dom';
import CreateUserForm from '../components/superadmin/CreateUserForm';
import { useTranslation } from '../hooks/useTranslation';

export default function SuperAdmin() {
  const { t } = useTranslation();
  return (
    <>
      <Routes>
        <Route path="users/create" element={<CreateUserForm />} />
        <Route path="*" element={<div className="text-center mt-20 text-slate-500 font-medium">{t('superadminForm.selectOption')}</div>} />
      </Routes>
    </>
  );
}
