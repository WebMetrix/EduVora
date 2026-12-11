import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check } from 'lucide-react';

/**
 * Dropdown select with solid portal menu (prevents table/card clipping or stacking overlap)
 */
export default function CustomSelect({
  options = [],
  placeholder,
  value,
  onChange,
  disabled,
  className = '',
  buttonClassName,
  textClassName,
  iconClassName,
  dropdownClassName = '',
  leftIcon,
  align = 'left',
  placement = 'auto',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState(value !== undefined ? value : '');
  const [menuStyle, setMenuStyle] = useState({ position: 'fixed', zIndex: 10040 });

  useEffect(() => {
    if (value !== undefined) setSelected(value);
  }, [value]);

  const dropdownRef = useRef(null);
  const menuRef = useRef(null);

  const computeMenuPosition = useCallback(() => {
    if (!dropdownRef.current) return { position: 'fixed', zIndex: 10040 };
    const rect = dropdownRef.current.getBoundingClientRect();
    const margin = 16;
    const gap = 6;
    const spaceBelow = window.innerHeight - rect.bottom - margin - gap;
    const spaceAbove = rect.top - margin - gap;
    const openUp =
      placement === 'up'
        ? true
        : placement === 'down'
        ? false
        : spaceBelow < 115 && spaceAbove > spaceBelow;
    const availableSpace = Math.max(96, openUp ? spaceAbove : spaceBelow);
    const maxHeight = Math.min(200, availableSpace);
    const useRight = align === 'right' || window.innerWidth - rect.left < 180;
    const minMenuWidth = Math.min(rect.width, 260);
    const maxMenuWidth = Math.min(480, window.innerWidth - 24);

    return {
      position: 'fixed',
      zIndex: 10040,
      width: 'max-content',
      minWidth: `${minMenuWidth}px`,
      maxWidth: `${maxMenuWidth}px`,
      maxHeight: `${maxHeight}px`,
      ...(openUp
        ? { bottom: `${Math.max(margin, window.innerHeight - rect.top + gap)}px`, top: 'auto' }
        : { top: `${Math.max(margin, rect.bottom + gap)}px`, bottom: 'auto' }),
      ...(useRight
        ? { right: `${Math.max(12, window.innerWidth - rect.right)}px`, left: 'auto' }
        : { left: `${Math.max(12, rect.left)}px`, right: 'auto' }),
    };
  }, [align, placement]);

  const updateMenuPosition = useCallback(() => {
    setMenuStyle(computeMenuPosition());
  }, [computeMenuPosition]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      const inTrigger = dropdownRef.current?.contains(event.target);
      const inMenu = menuRef.current?.contains(event.target);
      if (!inTrigger && !inMenu) {
        setIsOpen(false);
      }
    };
    const handleEsc = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return;
    updateMenuPosition();
    const onViewportChange = () => updateMenuPosition();
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('scroll', onViewportChange, true);
    return () => {
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('scroll', onViewportChange, true);
    };
  }, [isOpen, updateMenuPosition]);

  const defaultButton = `w-full px-3.5 py-2.5 bg-white border rounded-xl flex items-center justify-between transition-all touch-manipulation select-none ${!disabled ? 'hover:bg-white hover:shadow-[0_2px_12px_rgba(0,0,0,0.03)]' : ''
    } ${isOpen ? 'bg-white border-[#4f3bf3] ring-4 ring-indigo-500/10' : 'border-slate-200/80'}`;

  const btnClasses = buttonClassName
    ? `flex items-center justify-between ${buttonClassName} touch-manipulation select-none ${isOpen ? 'border-[#4f3bf3] ring-2 ring-indigo-500/20' : ''}`
    : defaultButton;

  const selectedOption = options.find((o) => String(o.value) === String(selected));
  const displayText = selectedOption
    ? selectedOption.label
    : placeholder || (selected !== undefined && selected !== '' ? selected : '');

  const wrapperClass =
    className || (buttonClassName?.includes('w-full') ? 'w-full' : buttonClassName ? 'inline-block' : 'w-full');

  return (
    <div
      className={`relative ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${wrapperClass}`}
      ref={dropdownRef}
    >
      <div
        onClick={() => {
          if (disabled) return;
          if (!isOpen) {
            setMenuStyle(computeMenuPosition());
          }
          setIsOpen((prev) => !prev);
        }}
        className={`${btnClasses} ${!disabled ? 'cursor-pointer' : ''}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {leftIcon && <span className="shrink-0 flex items-center">{leftIcon}</span>}
          <span
            className={`${textClassName || 'text-[12.5px] font-bold'} ${selectedOption || (selected !== undefined && selected !== '')
              ? buttonClassName
                ? ''
                : 'text-slate-900'
              : 'text-slate-400'
              } whitespace-nowrap overflow-hidden text-ellipsis`}
          >
            {displayText}
          </span>
        </div>
        <div className={`flex items-center justify-center shrink-0 ${buttonClassName ? 'ml-1.5' : 'p-0.5 -mr-0.5'}`}>
          <ChevronDown
            className={`${iconClassName || 'w-4 h-4'} transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#4f3bf3]' : 'text-slate-400'
              }`}
          />
        </div>
      </div>

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            style={menuStyle}
            className={`fixed overflow-y-auto overflow-x-hidden custom-scrollbar bg-white border border-slate-200 shadow-[0_12px_36px_rgba(15,23,42,0.14)] rounded-xl py-1 ${dropdownClassName}`}
          >
            {options.map((opt) => {
              const isOptSelected = String(selected) === String(opt.value);
              return (
                <div
                  key={opt.value}
                  onClick={() => {
                    setSelected(opt.value);
                    setIsOpen(false);
                    onChange?.(opt.value, opt);
                  }}
                  className={`px-3.5 py-2 text-[12px] font-semibold cursor-pointer transition-colors flex items-center justify-between gap-3 touch-manipulation active:bg-indigo-50/70 ${isOptSelected ? 'bg-indigo-50 text-[#4f3bf3]' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                    <span className="wrap-break-word leading-snug">{opt.label}</span>
                  </div>
                  {isOptSelected && <Check className="w-3.5 h-3.5 shrink-0 text-[#4f3bf3]" />}
                </div>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}
