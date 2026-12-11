import React, { useMemo } from 'react';
import { User, ChevronDown } from 'lucide-react';
import CustomDatePicker from '../common/CustomDatePicker';
import CustomSelect from '../common/CustomSelect';

export default function BasicInformationCard({
  formData,
  roles = [],
  genders = [],
  onChange,
}) {
  const roleOptions = useMemo(
    () =>
      (roles.length ? roles : [
        { id: 1, name: 'Admin' },
        { id: 2, name: 'Support' },
        { id: 3, name: 'User' },
      ]).map((r) => ({ label: r.name, value: String(r.id) })),
    [roles]
  );

  const genderChoices = genders.length
    ? genders.map((g) => g.name)
    : ['Male', 'Female', 'Other'];

  return (
    <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/95 to-slate-50/50 backdrop-blur-xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(99,102,241,0.08)] hover:border-indigo-200 transition-all duration-300 group">
      <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100/90 mb-5">
        <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-2xs">
          <User className="w-4 h-4 text-indigo-600" />
        </div>
        <h3 className="text-[15px] font-extrabold text-slate-900 tracking-tight">
          Basic Information
        </h3>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
              User Role <span className="text-rose-500">*</span>
            </label>
            <CustomSelect
              options={roleOptions}
              value={String(formData.roleId || 3)}
              onChange={(val) => onChange({ target: { name: 'roleId', value: Number(val) } })}
              buttonClassName="w-full h-10.5 flex items-center justify-between gap-2 px-3.5 bg-slate-50/50 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
              textClassName="text-[12.5px] font-bold text-slate-800"
              iconClassName="w-4 h-4 text-slate-400"
            />
          </div>

          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={onChange}
              placeholder="Enter full name"
              className="w-full bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200/90 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-xl px-3.5 py-2.5 text-[12.5px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all duration-200"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
              Email Address <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              readOnly
              className="w-full bg-slate-100/70 border border-slate-200/80 rounded-xl px-3.5 py-2.5 text-[12.5px] font-medium text-slate-600 focus:outline-none cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
              Mobile Number <span className="text-rose-500">*</span>
            </label>
            <div className="relative flex items-center">
              <div className="flex items-center gap-1.5 pl-3 pr-2 py-2.5 border-r border-slate-200 bg-slate-100/70 rounded-l-xl text-slate-700 text-[12px] font-bold shrink-0">
                <span>+91</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </div>
              <input
                type="tel"
                name="mobile"
                value={formData.mobile}
                onChange={onChange}
                placeholder="Enter mobile number"
                className="w-full bg-slate-50/50 hover:bg-slate-50 focus:bg-white border rounded-r-xl border-l-0 px-3.5 py-2.5 text-[12.5px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 border-slate-200/90 focus:border-indigo-500 transition-all duration-200"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
              Date of Birth
            </label>
            <CustomDatePicker
              placeholder="dd/mm/yyyy"
              value={formData.dob}
              onChange={(val) => onChange({ target: { name: 'dob', value: val } })}
              separator="/"
              leftIcon
            />
          </div>

          <div>
            <label className="block text-[11.5px] font-bold text-slate-700 mb-2">
              Gender
            </label>
            <div className="flex items-center gap-4 flex-wrap pt-0.5">
              {genderChoices.map((g) => (
                <label key={g} className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="radio"
                    name="gender"
                    value={g}
                    checked={formData.gender === g}
                    onChange={onChange}
                    className="sr-only"
                  />
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all ${
                      formData.gender === g
                        ? 'border-indigo-600 bg-white ring-2 ring-indigo-500/20'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {formData.gender === g && <div className="w-2 h-2 rounded-full bg-indigo-600" />}
                  </div>
                  <span
                    className={`text-[12.5px] transition-colors ${
                      formData.gender === g ? 'text-indigo-950 font-bold' : 'text-slate-600 font-semibold'
                    }`}
                  >
                    {g}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
            Address
          </label>
          <textarea
            name="address"
            value={formData.address}
            onChange={onChange}
            rows={2}
            placeholder="Enter complete street address..."
            className="w-full bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200/90 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-xl px-3.5 py-2.5 text-[12.5px] font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all duration-200 resize-y min-h-[72px]"
          />
        </div>
      </div>
    </div>
  );
}
