import React, { useMemo } from 'react';
import { Users, Info } from 'lucide-react';
import CustomSelect from '../common/CustomSelect';

export default function AccountReferralCard({
  formData,
  packages = [],
  sponsors = [],
  onChange,
  selectedRoleId = 3,
  errors = {},
}) {
  const isEndUser = Number(selectedRoleId) === 3;

  const packageOptions = useMemo(
    () => [
      { label: isEndUser ? 'Select package' : 'No Package (Optional)', value: '' },
      ...packages.map((pkg) => ({
        label: `${pkg.name} (₹${Number(pkg.price || 0).toLocaleString('en-IN')})`,
        value: String(pkg.id),
      })),
    ],
    [packages, isEndUser]
  );

  const sponsorOptions = useMemo(
    () => [
      { label: isEndUser ? 'Select sponsor / referrer...' : 'Optional sponsor...', value: '' },
      ...sponsors
        .filter((s) => s.isActive)
        .map((s) => ({
          label: `${s.name} (${s.userId})`,
          value: s.userId,
        })),
    ],
    [sponsors, isEndUser]
  );

  return (
    <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/95 to-slate-50/50 backdrop-blur-xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(99,102,241,0.08)] hover:border-indigo-200 transition-all duration-300 group">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100/90 mb-5 flex-wrap gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-2xs">
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <h3 className="text-[15px] font-extrabold text-slate-900 tracking-tight">
            Account &amp; Referral Information
          </h3>
        </div>

        {!isEndUser && (
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
            Optional for Staff Roles
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Left: Package Selection */}
        <div>
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
            Package {isEndUser && <span className="text-rose-500">*</span>}
          </label>
          <CustomSelect
            options={packageOptions}
            value={String(formData.packageId || '')}
            onChange={(val) => onChange({ target: { name: 'packageId', value: val } })}
            buttonClassName={`w-full h-10.5 flex items-center justify-between gap-2 px-3.5 bg-slate-50/50 hover:bg-white border rounded-xl shadow-2xs transition-all ${
              errors.packageId ? 'border-rose-300' : 'border-slate-200/90 hover:border-indigo-300'
            }`}
            textClassName="text-[12.5px] font-medium text-slate-800"
            iconClassName="w-4 h-4 text-slate-400"
          />
          {errors.packageId && (
            <p className="text-[11px] font-semibold text-rose-500 mt-1">{errors.packageId}</p>
          )}
        </div>

        {/* Right: Sponsor / Referral Selection */}
        <div>
          <div className="flex items-center gap-1.5 mb-1.5">
            <label className="text-[11.5px] font-bold text-slate-700">
              Referral ID / Sponsor {isEndUser && <span className="text-rose-500">*</span>}
            </label>
            <div className="group/tooltip relative inline-flex items-center cursor-help">
              <Info className="w-3.5 h-3.5 text-indigo-400 hover:text-indigo-600 transition-colors" />
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover/tooltip:block w-52 p-2 bg-slate-900 text-white text-[10.5px] font-medium rounded-lg shadow-xl z-50 text-center">
                Select an existing sponsor from directory or enter UserID / Referral code below.
              </div>
            </div>
          </div>

          <CustomSelect
            options={sponsorOptions}
            value={formData.referralId || ''}
            onChange={(val) => onChange({ target: { name: 'referralId', value: val } })}
            buttonClassName={`w-full h-10.5 flex items-center justify-between gap-2 px-3.5 bg-slate-50/50 hover:bg-white border rounded-xl shadow-2xs transition-all ${
              errors.referralId ? 'border-rose-300' : 'border-slate-200/90 hover:border-indigo-300'
            }`}
            textClassName="text-[12.5px] font-medium text-slate-800"
            iconClassName="w-4 h-4 text-slate-400"
          />

          <input
            type="text"
            name="referralId"
            value={formData.referralId}
            onChange={onChange}
            placeholder="Or enter User ID / encrypted referral code"
            className="mt-2 w-full bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200/90 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-xl px-3.5 py-2 text-[12px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all"
          />
          {errors.referralId && (
            <p className="text-[11px] font-semibold text-rose-500 mt-1">{errors.referralId}</p>
          )}
        </div>
      </div>
    </div>
  );
}
