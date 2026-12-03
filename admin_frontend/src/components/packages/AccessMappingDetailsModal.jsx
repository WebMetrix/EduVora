import React from 'react';
import { Layers, BookOpen, Headphones } from 'lucide-react';
import PackageModalShell from './PackageModalShell';
import { ACCESS_PACKAGE_META } from './contentAccessConfig';

export function AccessMappingDetailsModal({ mapping, isOpen, onClose, onEdit }) {
  if (!mapping) return null;
  const meta =
    ACCESS_PACKAGE_META[mapping.packageName] || ACCESS_PACKAGE_META['Starter Package'];

  return (
    <PackageModalShell
      isOpen={isOpen}
      onClose={onClose}
      icon={Layers}
      title={mapping.packageName}
      subtitle={`Updated ${mapping.lastUpdated}`}
      size="medium"
      footer={
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(mapping);
            }}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-bold cursor-pointer"
          >
            Edit Mapping
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-[12px] font-bold cursor-pointer"
          >
            Close
          </button>
        </div>
      }
    >
      <div className="space-y-4 text-[12.5px]">
        <div className="grid grid-cols-3 gap-2.5 bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-2xs">
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">eBooks</span>
            <span className="font-black text-indigo-700 text-[16px] inline-flex items-center gap-1 mt-0.5">
              <BookOpen className="w-4 h-4" /> {mapping.ebooksMapped}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">Audio Books</span>
            <span className="font-black text-sky-700 text-[16px] inline-flex items-center gap-1 mt-0.5">
              <Headphones className="w-4 h-4" /> {mapping.audiobooksMapped}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-slate-400 font-medium block">Total Content</span>
            <span className="font-black text-slate-900 text-[16px] block mt-0.5">
              {mapping.totalContent}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 rounded-xl border border-indigo-100 bg-indigo-50/40 space-y-1.5">
            <p className="text-[11.5px] font-bold text-indigo-800 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" /> Unlocked eBooks Preview
            </p>
            {meta.sampleEbooks.map((t) => (
              <p key={t} className="text-[11.5px] font-medium text-slate-700">
                • {t}
              </p>
            ))}
          </div>

          <div className="p-3 rounded-xl border border-sky-100 bg-sky-50/40 space-y-1.5">
            <p className="text-[11.5px] font-bold text-sky-800 flex items-center gap-1.5">
              <Headphones className="w-3.5 h-3.5" /> Unlocked Audio Preview
            </p>
            {meta.sampleAudio.map((t) => (
              <p key={t} className="text-[11.5px] font-medium text-slate-700">
                • {t}
              </p>
            ))}
          </div>
        </div>
      </div>
    </PackageModalShell>
  );
}

export default AccessMappingDetailsModal;
