import { Users, User, Shield, BookOpen } from 'lucide-react';
import { useTranslation } from '../../../hooks/useTranslation';

export default function RolesAndPermissionsCard() {
  const { t } = useTranslation();
  return (
    <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-2xl p-6 shadow-[0_4px_24px_rgba(0,0,0,0.02)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_30px_rgba(79,70,229,0.15)] hover:border-indigo-200/50">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-8 h-8 rounded-lg bg-indigo-100/50 flex items-center justify-center text-indigo-600 shrink-0">
          <Users className="w-4 h-4" />
        </div>
        <h3 className="text-[15px] font-bold text-[#1a1446]">{t('superadminForm.rolesCard.title')}</h3>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex gap-3">
          <User className="w-[18px] h-[18px] text-indigo-600 shrink-0 mt-0.5" />
          <div className="flex flex-col gap-0.5">
            <span className="text-[13px] font-bold text-[#1a1446]">{t('superadminForm.rolesCard.superadminTitle')}</span>
            <span className="text-[12px] text-slate-500 leading-relaxed font-medium">{t('superadminForm.rolesCard.superadminDesc')}</span>
          </div>
        </div>

        <div className="flex gap-3">
          <Shield className="w-[18px] h-[18px] text-indigo-600 shrink-0 mt-0.5" />
          <div className="flex flex-col gap-0.5">
            <span className="text-[13px] font-bold text-[#1a1446]">{t('superadminForm.rolesCard.adminTitle')}</span>
            <span className="text-[12px] text-slate-500 leading-relaxed font-medium">{t('superadminForm.rolesCard.adminDesc')}</span>
          </div>
        </div>

        <div className="flex gap-3">
          <BookOpen className="w-[18px] h-[18px] text-indigo-600 shrink-0 mt-0.5" />
          <div className="flex flex-col gap-0.5">
            <span className="text-[13px] font-bold text-[#1a1446]">{t('superadminForm.rolesCard.instructorTitle')}</span>
            <span className="text-[12px] text-slate-500 leading-relaxed font-medium">{t('superadminForm.rolesCard.instructorDesc')}</span>
          </div>
        </div>

        <div className="flex gap-3">
          <User className="w-[18px] h-[18px] text-indigo-600 shrink-0 mt-0.5" />
          <div className="flex flex-col gap-0.5">
            <span className="text-[13px] font-bold text-[#1a1446]">{t('superadminForm.rolesCard.memberTitle')}</span>
            <span className="text-[12px] text-slate-500 leading-relaxed font-medium">{t('superadminForm.rolesCard.memberDesc')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
