import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

const KNOWN_TYPES = new Set(['success', 'error', 'info', 'warning']);

export function extractToastMessage(input, fallback = 'Unexpected error occurred.') {
  if (typeof input === 'string') {
    const trimmed = input.trim();
    return trimmed || fallback;
  }
  if (input && typeof input === 'object') {
    if (typeof input.message === 'string' && input.message.trim()) return input.message.trim();
    if (typeof input.error === 'string' && input.error.trim()) return input.error.trim();
    if (typeof input.msg === 'string' && input.msg.trim()) return input.msg.trim();
  }
  if (typeof input === 'number' || typeof input === 'boolean') {
    return String(input);
  }
  return fallback;
}

export function useAdminToast(defaultDuration = 3500) {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const dismissToast = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (arg1, arg2, duration = defaultDuration) => {
      let type = 'info';
      let rawMessage = arg1;

      if (typeof arg1 === 'string' && KNOWN_TYPES.has(arg1)) {
        type = arg1;
        rawMessage = arg2;
      } else if (typeof arg2 === 'string' && KNOWN_TYPES.has(arg2)) {
        type = arg2;
        rawMessage = arg1;
      }

      const fallback =
        type === 'error'
          ? 'Operation failed. Please try again.'
          : type === 'success'
          ? 'Operation completed successfully.'
          : 'Done.';

      const message = extractToastMessage(rawMessage, fallback);

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      setToast({ type, message });

      if (duration > 0) {
        timerRef.current = setTimeout(() => {
          timerRef.current = null;
          setToast(null);
        }, duration);
      }
    },
    [defaultDuration]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  return { toast, showToast, dismissToast };
}

export default function AdminToastPortal({ toast, onClose }) {
  if (!toast || typeof document === 'undefined') return null;

  const variant = KNOWN_TYPES.has(toast.type) ? toast.type : 'info';
  const safeMessage = extractToastMessage(toast.message, 'Notification');

  const styleMap = {
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    error: 'bg-rose-50 border-rose-200 text-rose-800',
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
    info: 'bg-indigo-50 border-indigo-200 text-indigo-800'
  };

  const Icon =
    variant === 'success'
      ? CheckCircle2
      : variant === 'error'
      ? AlertCircle
      : variant === 'warning'
      ? AlertTriangle
      : Info;

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-16 sm:top-[68px] left-4 right-4 sm:left-auto sm:right-5 z-[10050] flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-xl border animate-slide-in-right max-w-md ${styleMap[variant]}`}
    >
      <div className="flex items-center gap-2.5 text-[13px] font-bold min-w-0">
        <Icon className="w-4 h-4 shrink-0" />
        <span className="break-words">{safeMessage}</span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="text-current/70 hover:text-current text-[12px] font-bold p-1 shrink-0 cursor-pointer"
          aria-label="Close notification"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>,
    document.body
  );
}
