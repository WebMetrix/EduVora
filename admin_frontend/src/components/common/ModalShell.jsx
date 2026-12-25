import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

/**
 * Shared responsive modal shell matching Dashboard KYC Status & Payout Request Details:
 * - Mobile: bottom sheet with drag handle, rounded top corners, slide-up transition
 * - Desktop: centered dialog with compact header, backdrop blur, fade-in & hover-capable panels
 * - Handles ESC key, backdrop click-outside, and document body scroll lock
 */
export default function ModalShell({
  isOpen,
  onClose,
  onSubmit,
  title,
  subtitle,
  icon: Icon,
  size = 'medium', // 'wide' (5xl), 'medium' (800px), 'standard' (lg/520px), 'compact' (md)
  headerActions,
  headerExtra,
  footer,
  borderTone = 'border-slate-200/90',
  iconBoxTone = 'bg-indigo-50 border-indigo-100/80 text-indigo-600',
  zIndexClass = 'z-[9999]',
  children,
}) {
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEsc);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const sizeClass =
    size === 'wide'
      ? 'h-[90vh] md:h-[620px] lg:h-[670px] md:max-h-[92vh] md:max-w-5xl'
      : size === 'large'
      ? 'h-[90vh] md:h-auto md:max-h-[90vh] md:max-w-4xl'
      : size === 'compact'
      ? 'max-h-[88vh] md:h-auto md:max-w-md'
      : size === 'standard'
      ? 'max-h-[90vh] md:h-auto md:max-h-[86vh] md:max-w-lg'
      : 'h-[88vh] md:h-auto md:max-h-[86vh] md:max-w-[800px]';

  const BoxTag = onSubmit ? 'form' : 'div';
  const boxProps = onSubmit ? { onSubmit } : {};

  return createPortal(
    <div
      className={`fixed inset-0 ${zIndexClass} flex items-end md:items-center justify-center p-0 md:p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity`}
    >
      <div className="fixed inset-0" onClick={onClose} />

      <BoxTag
        {...boxProps}
        className={`w-full ${sizeClass} bg-white rounded-t-3xl md:rounded-[24px] flex flex-col shadow-2xl relative mt-auto md:mt-0 overflow-hidden modal-slide-up md:modal-fade-in z-10 border ${borderTone}`}
      >
        {/* Mobile Drag Handle Bar */}
        <div
          onClick={onClose}
          className="w-full flex justify-center pt-3 pb-1 md:hidden bg-white shrink-0 cursor-pointer"
        >
          <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
        </div>

        {/* Compact Header */}
        <div className="flex items-center justify-between px-4 md:px-5 py-2 md:py-2.5 border-b border-slate-100 bg-white shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            {Icon && (
              <div
                className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 ${iconBoxTone}`}
              >
                <Icon className="w-3.5 h-3.5" />
              </div>
            )}
            <h2 className="text-[14.5px] md:text-[15px] font-bold text-slate-900 truncate">
              {title}
            </h2>
            {subtitle && (
              <span className="text-[11px] text-slate-400 font-medium hidden sm:inline truncate">
                • {subtitle}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {headerActions}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-100 transition-colors text-slate-500 hover:text-slate-700 cursor-pointer shrink-0"
              title="Close"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {headerExtra}

        <div className="flex-1 min-h-0 overflow-y-auto px-3.5 sm:px-5 py-3 custom-scrollbar bg-slate-50/30">
          {children}
        </div>

        {footer && (
          <div className="px-4 md:px-5 py-2.5 md:py-3 border-t border-slate-100 bg-white shrink-0">
            {footer}
          </div>
        )}
      </BoxTag>
    </div>,
    document.body
  );
}
