import { useState } from 'react';
import { t } from '../utils/i18n';

function LogoItem({ logo, label, compact }) {
  const [failed, setFailed] = useState(false);

  if (failed || !logo) {
    return (
      <span className="text-[11px] font-semibold text-[#475569]">{label}</span>
    );
  }

  return (
    <img
      src={logo}
      alt={label}
      title={label}
      onError={() => setFailed(true)}
      className={`${compact ? 'h-3.5' : 'h-5'} w-auto object-contain select-none`}
    />
  );
}

/**
 * Clean, borderless inline brand logo strip matching modern Indian PG UIs:
 * e.g. [Paytm] [PhonePe] [GPay] [BHIM] & more
 */
export default function InlineBrandLogos({
  items = [],
  showMore = true,
  compact = false,
  className = '',
}) {
  return (
    <div
      className={`inline-flex flex-wrap items-center ${
        compact ? 'gap-2' : 'gap-3'
      } ${className}`}
    >
      {items.map((item) => (
        <LogoItem
          key={item.id}
          logo={item.logo}
          label={item.label}
          compact={compact}
        />
      ))}
      {showMore && (
        <span
          className={`${
            compact ? 'text-[10px]' : 'text-xs'
          } font-medium text-[#64748B]`}
        >
          {t('checkout.andMore')}
        </span>
      )}
    </div>
  );
}
