import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle2, XCircle, ShieldCheck, ShoppingCart } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';

export default function ComparePackagesModal({
  isOpen,
  onClose,
  packages,
  ownedPackageId = null,
  ownedPackagePrice = null,
  onSelectPackage
}) {
  const { t } = useTranslation();
  // Prevent scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.paddingRight = `${scrollbarWidth}px`;
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.paddingRight = '';
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.paddingRight = '';
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  // The comparison table structure based on the design
  const featuresList = [
    {
      title: t('dashboard.packages.compare.features.accessFeatures'),
      values: {
        diamond: { text: t('dashboard.packages.compare.features.allDiamond'), included: true },
        gold: { text: t('dashboard.packages.compare.features.allGold'), included: true },
        silver: { text: t('dashboard.packages.compare.features.allSilver'), included: true },
        bronze: { text: t('dashboard.packages.compare.features.allBronze'), included: true }
      }
    },
    {
      title: t('dashboard.packages.compare.features.additionalCourses'),
      values: {
        diamond: { text: t('dashboard.packages.compare.features.unlimited'), included: true },
        gold: { text: t('dashboard.packages.compare.features.advanced'), included: true },
        silver: { text: t('dashboard.packages.compare.features.basic'), included: true },
        bronze: { text: t('dashboard.packages.compare.features.limited'), included: true }
      }
    },
    {
      title: t('dashboard.packages.compare.features.highestEarning'),
      values: {
        diamond: { text: t('dashboard.packages.compare.features.upTo40'), included: true },
        gold: { text: t('dashboard.packages.compare.features.upTo25'), included: true },
        silver: { text: t('dashboard.packages.compare.features.upTo15'), included: true },
        bronze: { text: t('dashboard.packages.compare.features.upTo5'), included: true }
      }
    },
    {
      title: t('dashboard.packages.compare.features.advancedCourses'),
      values: {
        diamond: { text: "", included: true },
        gold: { text: "", included: true },
        silver: { text: "", included: false },
        bronze: { text: "", included: false }
      }
    },
    /* {
      title: "Certificate of Completion",
      values: {
        diamond: { text: "Included", included: true },
        gold: { text: "Included", included: true },
        silver: { text: "Included", included: true },
        bronze: { text: "", included: false }
      }
    }, */
    {
      title: t('dashboard.packages.compare.features.prioritySupport'),
      values: {
        diamond: { text: t('dashboard.packages.compare.features.highPriority'), included: true },
        gold: { text: t('dashboard.packages.compare.features.normalPriority'), included: true },
        silver: { text: "", included: false },
        bronze: { text: "", included: false }
      }
    },
    {
      title: t('dashboard.packages.compare.features.vipSupport'),
      values: {
        diamond: { text: "", included: true },
        gold: { text: "", included: false },
        silver: { text: "", included: false },
        bronze: { text: "", included: false }
      }
    },
    {
      title: t('dashboard.packages.compare.features.emailSupport'),
      values: {
        diamond: { text: "", included: true },
        gold: { text: "", included: true },
        silver: { text: "", included: true },
        bronze: { text: "", included: true }
      }
    },
    {
      title: t('dashboard.packages.compare.features.communityAccess'),
      values: {
        diamond: { text: t('dashboard.packages.compare.features.exclusive'), included: true },
        gold: { text: t('dashboard.packages.compare.features.standard'), included: true },
        silver: { text: t('dashboard.packages.compare.features.standard'), included: true },
        bronze: { text: "", included: false }
      }
    },
    /* {
      title: "Downloadable Resources",
      values: {
        diamond: { text: "Yes", included: true },
        gold: { text: "Yes", included: true },
        silver: { text: "Limited", included: true },
        bronze: { text: "Limited", included: true }
      }
    } */
  ];

  // Helper to extract package info from dynamic packages
  const getPackageInfo = (tier) => {
    return (packages || []).find(p => (p.name || '').toLowerCase().includes(tier)) || null;
  };

  const diamondPkg = getPackageInfo('diamond');
  const goldPkg = getPackageInfo('gold');
  const silverPkg = getPackageInfo('silver');
  const bronzePkg = getPackageInfo('bronze');

  const getTierData = (tier) => {
    if (tier === 'diamond') return diamondPkg;
    if (tier === 'gold') return goldPkg;
    if (tier === 'silver') return silverPkg;
    if (tier === 'bronze') return bronzePkg;
    return null;
  };

  const formatPrice = (priceStr) => {
    if (!priceStr) return '';
    const num = parseInt(priceStr.replace(/[^\d]/g, ''), 10);
    if (isNaN(num)) return priceStr;
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(num);
  };

  const renderIcon = (included) => {
    if (included) return <CheckCircle2 className="w-4 h-4 md:w-[18px] md:h-[18px] shrink-0" fill="#22c55e" stroke="white" />;
    return <XCircle className="w-4 h-4 md:w-[18px] md:h-[18px] shrink-0" fill="#ef4444" stroke="white" />;
  };

  const availableTiers = ['diamond', 'gold', 'silver', 'bronze'].filter(tier => getTierData(tier));

  const gridColsClass = availableTiers.length === 4
    ? 'grid-cols-[140px_115px_115px_115px_115px] md:grid-cols-[220px_1fr_1fr_1fr_1fr]'
    : availableTiers.length === 3
      ? 'grid-cols-[140px_115px_115px_115px] md:grid-cols-[220px_1fr_1fr_1fr]'
      : availableTiers.length === 2
        ? 'grid-cols-[140px_115px_115px] md:grid-cols-[220px_1fr_1fr]'
        : 'grid-cols-[140px_115px] md:grid-cols-[220px_1fr]';

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end md:items-center justify-center p-0 md:p-6 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <div className="w-full h-[90vh] md:h-auto md:max-h-[95vh] md:max-w-[1100px] bg-white rounded-t-3xl md:rounded-[24px] flex flex-col shadow-2xl relative mt-auto md:mt-0 overflow-hidden animate-slide-up md:animate-fade-in">

        {/* Mobile Drag Handle - Matching PackageDetailsModal */}
        <div
          onClick={onClose}
          className="w-full flex justify-center pt-3 pb-1 md:hidden bg-white shrink-0 cursor-pointer"
        >
          <div className="w-12 h-1.5 bg-slate-200 rounded-full" />
        </div>

        {/* Header - Matching PackageDetailsModal */}
        <div className="flex items-center justify-between px-4 md:px-5 py-2 border-b border-slate-100 bg-white shrink-0">
          <h2 className="text-[15px] font-bold text-slate-900">{t('dashboard.packages.compare.title')}</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 transition-colors text-slate-500 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Scrollable Area - Compact padding & horizontal scroll */}
        <div className="flex-1 overflow-x-auto overflow-y-auto custom-scrollbar p-3 sm:p-4 md:p-6 bg-white">
          <div className="min-w-[600px] md:min-w-[900px] min-h-full flex flex-col justify-between">

            {/* Table Header Row (Cards) */}
            <div className={`grid ${gridColsClass} w-full mb-2 md:mb-5 items-stretch`}>
              <div className="flex items-center px-2 md:px-4">
                <h3 className="text-[12px] md:text-[15px] font-bold text-[#1a1446]">{t('dashboard.packages.compare.packageFeatures')}</h3>
              </div>

              {/* Package Header Cards */}
              {availableTiers.map(tier => {
                const pkg = getTierData(tier);
                return (
                  <div key={tier} className="px-1 md:px-2 flex flex-col h-full">
                    <div className="flex-1 flex flex-col border border-slate-200 rounded-[10px] md:rounded-[14px] overflow-hidden bg-white shadow-xs hover:shadow-md transition-shadow">
                      {/* Top dark section */}
                      <div
                        className="h-[46px] md:h-[65px] bg-[#0B1221] flex items-center justify-center relative bg-cover bg-center border-b border-white/10"
                        style={{ backgroundImage: `url(${pkg.detailedBg})` }}
                      >
                        {pkg.badge && (
                          <div className={`absolute top-0.5 right-1 md:top-1.5 md:right-1.5 px-1.5 md:px-2 py-0.2 md:py-0.5 rounded text-[7px] md:text-[9px] font-bold shadow-sm ${pkg.badgeColor} z-10`}>
                            {pkg.badge}
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/20" />
                        <div className="relative z-10 flex items-center gap-1 md:gap-2">
                          <img src={pkg.icon} alt={pkg.name} className="w-4 h-4 md:w-6 md:h-6 drop-shadow-md shrink-0" />
                          <span className="text-white font-bold text-[11px] md:text-[14px] drop-shadow-md">{pkg.name.replace(' Package', '')}</span>
                        </div>
                      </div>
                      {/* Price section */}
                      <div className="py-1.5 md:py-3 flex flex-col items-center justify-center bg-white">
                        <div className="text-[15px] md:text-[22px] font-extrabold text-[#4f3bf3] mb-0.5 leading-none">{formatPrice(pkg.price)}</div>
                        <div className="text-[8px] md:text-[10px] font-bold text-slate-400 mt-0.5 whitespace-nowrap">{t('dashboard.packages.compare.oneTimePayment')}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Features Rows Container */}
            <div className="bg-white border border-slate-200 rounded-[12px] md:rounded-[16px] shadow-xs overflow-hidden mb-2 md:mb-5 flex flex-col">
              {featuresList.map((feature, idx) => (
                <div key={idx} className={`grid ${gridColsClass} w-full ${idx !== featuresList.length - 1 ? 'border-b border-slate-100' : ''}`}>
                  <div className="py-2 md:py-3 px-2.5 md:px-6 flex items-center text-[11px] md:text-[13px] font-bold text-slate-700 leading-tight">
                    {feature.title}
                  </div>
                  {availableTiers.map(tier => {
                    const value = feature.values[tier] || {};
                    return (
                      <div key={tier} className="py-2 md:py-3 px-1.5 md:px-3 flex items-center justify-center gap-1 md:gap-2 border-l border-slate-100">
                        {renderIcon(value.included)}
                        {value.text && (
                          <span className="text-[10.5px] md:text-[12px] font-semibold text-slate-600 text-center leading-tight">
                            {value.text}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}

              {/* Action Row */}
              <div className={`grid ${gridColsClass} w-full border-t border-slate-100 bg-white`}>
                <div className="py-2 md:py-4 px-2.5 md:px-6" />
                {availableTiers.map(tier => {
                  const pkg = getTierData(tier);
                  const isCurrentPlan = Boolean(ownedPackageId && Number(pkg.id) === Number(ownedPackageId));
                  const isIncluded = Boolean(
                    ownedPackageId &&
                      !isCurrentPlan &&
                      ((ownedPackagePrice !== null && pkg.rawPrice <= ownedPackagePrice) ||
                        Number(pkg.id) < Number(ownedPackageId))
                  );

                  return (
                    <div key={tier} className="py-2 md:py-4 px-1.5 md:px-4 flex items-center justify-center border-l border-slate-100">
                      {isCurrentPlan ? (
                        <div className="w-full flex items-center justify-center gap-1 md:gap-1.5 px-2 py-1.5 md:py-2.5 bg-indigo-50 border border-indigo-200 rounded-lg text-[10.5px] md:text-[13px] font-bold text-[#4f3bf3] whitespace-nowrap">
                          <CheckCircle2 className="w-3 h-3 md:w-4 md:h-4 shrink-0" />
                          <span>{t('dashboard.packages.compare.currentPlan')}</span>
                        </div>
                      ) : isIncluded ? (
                        <div className="w-full flex items-center justify-center gap-1 md:gap-1.5 px-2 py-1.5 md:py-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-[10.5px] md:text-[13px] font-bold text-emerald-700 whitespace-nowrap">
                          <CheckCircle2 className="w-3 h-3 md:w-4 md:h-4 shrink-0" />
                          <span>{t('dashboard.packages.compare.included')}</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            onClose();
                            onSelectPackage(pkg);
                          }}
                          className="w-full flex items-center justify-center gap-1 md:gap-1.5 px-2 py-1.5 md:py-2.5 bg-[#4f3bf3] border border-[#4f3bf3] rounded-lg text-[10.5px] md:text-[13px] font-bold text-white shadow-xs hover:bg-[#3f2ee6] transition-all whitespace-nowrap cursor-pointer active:scale-95"
                        >
                          <ShoppingCart className="w-3 h-3 md:w-4 md:h-4 shrink-0" />
                          <span>{t('dashboard.packages.compare.purchaseNow')}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Info Card */}
            <div className="flex bg-[#f8f9fc] border border-slate-100 rounded-[10px] md:rounded-[12px] p-2.5 md:p-3.5 gap-2.5 md:gap-4 items-center">
              <div className="w-7 h-7 md:w-10 md:h-10 bg-[#edf0ff] rounded-lg md:rounded-xl flex items-center justify-center text-[#4f3bf3] shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 md:w-5 md:h-5" />
              </div>
              <div>
                <h4 className="text-[11.5px] md:text-[13.5px] font-bold text-[#1a1446] leading-tight mb-0.5">{t('dashboard.packages.compare.footerTitle')}</h4>
                <p className="text-[10.5px] md:text-[12px] text-slate-500 font-medium leading-tight">{t('dashboard.packages.compare.footerDesc')}</p>
              </div>
            </div>
          </div>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes slide-up {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-slide-up {
          animation: slide-up 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @media (min-width: 768px) {
          .md\\:animate-fade-in {
            animation: fade-in 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          }
        }
      `}} />
    </div>,
    document.body
  );
}
