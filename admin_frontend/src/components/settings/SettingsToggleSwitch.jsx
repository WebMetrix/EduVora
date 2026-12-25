import React from 'react';
import { Info, Lock } from 'lucide-react';

/**
 * Shared System Settings toggle row with a smooth spring-sliding knob and hover effects.
 */
export default function SettingsToggleSwitch({
  checked,
  onChange,
  label,
  required = false,
  locked = false,
  tooltip,
  leadingIcon,
  compact = false,
}) {
  return (
    <div
      className={`flex items-center justify-between gap-2.5 ${
        compact ? 'py-1.5' : 'py-1.5'
      } hover:bg-indigo-50/40 rounded-xl px-1.5 -mx-1.5 transition-colors duration-200`}
    >
      {(label || leadingIcon) && (
        <div className="flex items-center gap-1.5 min-w-0">
          {leadingIcon && <span className="shrink-0 flex items-center">{leadingIcon}</span>}
          {label && (
            <span
              className={`${
                compact ? 'text-[12px]' : 'text-[12.5px]'
              } font-bold text-slate-800`}
            >
              {label} {required && <span className="text-rose-500">*</span>}
            </span>
          )}
          {tooltip && (
            <span
              className="text-indigo-500/80 hover:text-indigo-700 cursor-help shrink-0 transition-colors"
              title={tooltip}
            >
              <Info className="w-3.5 h-3.5" />
            </span>
          )}
        </div>
      )}

      <div className="flex items-center gap-2 shrink-0">
        {locked && <Lock className="w-3.5 h-3.5 text-indigo-700" />}
        <button
          type="button"
          role="switch"
          aria-checked={Boolean(checked)}
          onClick={() => onChange(!checked)}
          className={`group/switch inline-flex items-center gap-1.5 p-[3px] pr-2.5 rounded-full border transition-all duration-300 cursor-pointer shrink-0 active:scale-95 ${
            checked
              ? 'bg-emerald-50/95 border-emerald-200/90 hover:border-emerald-300 hover:shadow-[0_2px_10px_rgba(16,185,129,0.22)]'
              : 'bg-slate-100/95 border-slate-200/90 hover:border-slate-300 hover:shadow-xs'
          }`}
        >
          <span
            className={`relative inline-flex items-center w-[36px] h-[20px] rounded-full p-0.5 transition-colors duration-300 shrink-0 ${
              checked ? 'bg-emerald-500' : 'bg-slate-300'
            }`}
          >
            <span
              className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/switch:scale-105 ${
                checked ? 'translate-x-[16px]' : 'translate-x-0'
              }`}
            />
          </span>
          <span
            className={`min-w-[20px] text-center text-[11px] font-extrabold transition-colors duration-200 select-none ${
              checked ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            {checked ? 'On' : 'Off'}
          </span>
        </button>
      </div>
    </div>
  );
}
