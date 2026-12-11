import React, { useMemo } from 'react';
import { Package, Calendar, IndianRupee } from 'lucide-react';
import CustomSelect from '../common/CustomSelect';

const PACKAGE_STATUS_OPTIONS = [
  { label: 'Active', value: '1' },
  { label: 'Inactive', value: '0' },
];

export default function PackageInformationCard({
  formData,
  packages = [],
  onChange,
}) {
  const packageOptions = useMemo(
    () => [
      { label: 'No Package Assigned', value: '-1' },
      ...packages.map((p) => ({
        label: `${p.name} (₹${Number(p.price || 0).toLocaleString('en-IN')})`,
        value: String(p.id),
      })),
    ],
    [packages]
  );

  const selectedPkgObj = packages.find((p) => String(p.id) === String(formData.packageId));

  return (
    <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/95 to-slate-50/50 backdrop-blur-xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_25px_rgb(99,102,241,0.08)] hover:border-indigo-200 transition-all duration-300 group">
      <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100/90 mb-5">
        <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-2xs">
          <Package className="w-4 h-4 text-indigo-600" />
        </div>
        <h3 className="text-[15px] font-extrabold text-slate-900 tracking-tight">
          Package Information
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
            Package
          </label>
          <CustomSelect
            options={packageOptions}
            value={formData.packageId ? String(formData.packageId) : '-1'}
            onChange={(val) => onChange({ target: { name: 'packageId', value: Number(val) } })}
            buttonClassName="w-full h-10.5 flex items-center justify-between gap-2 px-3 bg-slate-50/50 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
            textClassName="text-[12px] font-bold text-slate-800"
            iconClassName="w-4 h-4 text-slate-400"
          />
        </div>

        <div>
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
            Package Status
          </label>
          <CustomSelect
            options={PACKAGE_STATUS_OPTIONS}
            value={String(formData.packageStatusCode ?? 1)}
            onChange={(val) => onChange({ target: { name: 'packageStatusCode', value: Number(val) } })}
            disabled={!formData.packageId || Number(formData.packageId) === -1}
            buttonClassName="w-full h-10.5 flex items-center justify-between gap-2 px-3 bg-slate-50/50 hover:bg-white border border-slate-200/90 hover:border-indigo-300 rounded-xl shadow-2xs transition-all"
            textClassName="text-[12px] font-bold text-slate-800"
            iconClassName="w-4 h-4 text-slate-400"
          />
        </div>

        <div>
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
            Purchase Date
          </label>
          <div className="h-10.5 flex items-center gap-2 bg-slate-100/70 border border-slate-200/80 rounded-xl px-3 text-[12px] font-semibold text-slate-600 truncate">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="truncate">{formData.packagePurchaseDate || '-'}</span>
          </div>
        </div>

        <div>
          <label className="block text-[11.5px] font-bold text-slate-700 mb-1.5">
            Package Value
          </label>
          <div className="h-10.5 flex items-center gap-1.5 bg-slate-100/70 border border-slate-200/80 rounded-xl px-3 text-[12px] font-bold text-slate-700 truncate">
            <IndianRupee className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">
              {selectedPkgObj ? Number(selectedPkgObj.price || 0).toLocaleString('en-IN') : '0'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
