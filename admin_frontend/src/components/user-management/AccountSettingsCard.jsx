import React from 'react';
import { Settings, Calendar, Lock } from 'lucide-react';
import CustomSelect from '../common/CustomSelect';

const ACCOUNT_STATUS_OPTIONS = [
  { label: 'Active', value: '1' },
  { label: 'Inactive', value: '0' },
];

export default function AccountSettingsCard({ formData, onChange }) {
  const kycLabel =
    formData.kycStatusCode === 2
      ? 'Verified'
      : formData.kycStatusCode === 1
      ? 'Pending'
      : formData.kycStatusCode === 3
      ? 'Rejected'
      : 'Not Submitted';

  const kycDot =
    formData.kycStatusCode === 2
      ? 'bg-emerald-500'
      : formData.kycStatusCode === 1
      ? 'bg-amber-500'
      : formData.kycStatusCode === 3
      ? 'bg-rose-500'
      : 'bg-slate-400';

  return (
    <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/95 to-slate-50/50 backdrop-blur-xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(99,102,241,0.08)] hover:border-indigo-200 transition-all duration-300 group">
      <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100/90 mb-5">
        <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-2xs">
          <Settings className="w-4 h-4 text-indigo-600" />
        </div>
        <h3 className="text-[15px] font-extrabold text-slate-900 tracking-tight">
          Account Settings
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Account Status (Active=1, Inactive=0) */}
        <div>
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
            Account Status <span className="text-rose-500">*</span>
          </label>
          <CustomSelect
            options={ACCOUNT_STATUS_OPTIONS}
            value={String(formData.statusCode ?? 1)}
            onChange={(val) => onChange({ target: { name: 'statusCode', value: Number(val) } })}
            buttonClassName="w-full h-10.5 flex items-center justify-between gap-2 px-3.5 bg-slate-50/50 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
            textClassName="text-[12.5px] font-bold text-slate-800"
            iconClassName="w-4 h-4 text-slate-400"
          />
        </div>

        {/* Email Verified */}
        <div>
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
            Email Verified
          </label>
          <div className="h-10.5 flex items-center gap-2 bg-slate-100/70 border border-slate-200/80 rounded-xl px-3.5 text-[12.5px] font-bold text-slate-700">
            <span className={`w-2 h-2 rounded-full shrink-0 ${formData.emailVerified ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            <span>{formData.emailVerified ? 'Yes' : 'Pending'}</span>
          </div>
        </div>

        {/* KYC Status */}
        <div>
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
            KYC Verification
          </label>
          <div className="h-10.5 flex items-center gap-2 bg-slate-100/70 border border-slate-200/80 rounded-xl px-3.5 text-[12.5px] font-bold text-slate-700">
            <span className={`w-2 h-2 rounded-full shrink-0 ${kycDot}`} />
            <span>{kycLabel}</span>
          </div>
        </div>

        {/* Registration Date */}
        <div>
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
            Registration Date
          </label>
          <div className="h-10.5 flex items-center gap-2 bg-slate-100/70 border border-slate-200/80 rounded-xl px-3 text-[12px] font-semibold text-slate-600 truncate">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="truncate">{formData.joinedDate || '-'}</span>
          </div>
        </div>
      </div>

      {/* Optional Password Reset */}
      <div className="mt-4 pt-4 border-t border-slate-100">
        <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
          Reset Password (Optional)
        </label>
        <div className="relative sm:max-w-sm">
          <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="password"
            name="newPassword"
            value={formData.newPassword || ''}
            onChange={onChange}
            placeholder="Leave blank to keep existing password"
            className="w-full bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200/90 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-xl pl-9.5 pr-3.5 py-2.5 text-[12.5px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all"
          />
        </div>
      </div>
    </div>
  );
}
