import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from '../../hooks/useTranslation';
import { CheckCircle2, Sparkles, BookOpen, ArrowRight } from 'lucide-react';
import goldIcon from '../../assets/icons/Gold.svg';
import silverIcon from '../../assets/icons/Silver.svg';
import bronzeIcon from '../../assets/icons/Bronze.svg';
import diamondIcon from '../../assets/icons/Diamond.svg';

import goldBg from '../../assets/packageBG/gold.webp';
import silverBg from '../../assets/packageBG/silver.webp';
import bronzeBg from '../../assets/packageBG/bronze.webp';
import diamondBg from '../../assets/packageBG/diamond.png';

import goldDetailedBg from '../../assets/packageBG/goldDetailed.webp';
import silverDetailedBg from '../../assets/packageBG/silverDetailed.webp';
import bronzeDetailedBg from '../../assets/packageBG/bronzeDetailed.webp';
import diamondDetailedBg from '../../assets/packageBG/diamondDetailed.webp';

import PackageDetailsModal from './PackageDetailsModal';
import ComparePackagesModal from './ComparePackagesModal';
import { fetchPackages } from '../../redux/slices/dashboardSlice';

export default function PackageCards() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [selectedPackage, setSelectedPackage] = useState(null);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  const { data: profileData, loading: profileLoading } = useSelector((state) => state.profile || {});
  const { packages: dbPackages, packagesLoading: loading, packagesLoaded } = useSelector(
    (state) => state.dashboard || {}
  );

  useEffect(() => {
    if (!packagesLoaded && !loading) {
      dispatch(fetchPackages());
    }
  }, [dispatch, packagesLoaded, loading]);

  const getPackageStyles = (packageId, packageName) => {
    const name = (packageName || '').toLowerCase();
    if (name.includes('diamond') || Number(packageId) === 4) {
      return {
        icon: diamondIcon,
        badge: t('dashboard.packages.premium'),
        badgeColor: 'bg-[#a855f7] text-white',
        headerBg: 'bg-[#1a1446]',
        bgImage: diamondBg,
        detailedBg: diamondDetailedBg,
        features: t('dashboard.packages.diamond.leftFeatures', { returnObjects: true })
      };
    }
    if (name.includes('gold') || Number(packageId) === 3) {
      return {
        icon: goldIcon,
        badge: t('dashboard.packages.bestSeller'),
        badgeColor: 'bg-[#fbbf24] text-slate-900',
        headerBg: 'bg-[#1e293b]',
        bgImage: goldBg,
        detailedBg: goldDetailedBg,
        features: t('dashboard.packages.gold.leftFeatures', { returnObjects: true })
      };
    }
    if (name.includes('silver') || Number(packageId) === 2) {
      return {
        icon: silverIcon,
        badge: t('dashboard.packages.mostPopular'),
        badgeColor: 'bg-[#5b8cff] text-white',
        headerBg: 'bg-[#7c8393]',
        bgImage: silverBg,
        detailedBg: silverDetailedBg,
        features: t('dashboard.packages.silver.leftFeatures', { returnObjects: true })
      };
    }
    return {
      icon: bronzeIcon,
      badge: null,
      headerBg: 'bg-[#966b44]',
      bgImage: bronzeBg,
      detailedBg: bronzeDetailedBg,
      features: t('dashboard.packages.bronze.leftFeatures', { returnObjects: true })
    };
  };

  // Determine the user's highest owned package and derive upgradable vs all packages dynamically
  const { allPackages, upgradePackages, ownedPackage } = useMemo(() => {
    const sortedAsc = [...(dbPackages || [])].sort(
      (a, b) => (Number(a.Price) - Number(b.Price)) || (a.PackageId - b.PackageId)
    );

    const activePkgId = Number(profileData?.ActivePackageId) || null;
    const activePkgName = (profileData?.ActivePackageName || '').trim().toLowerCase();

    const matchedOwned =
      activePkgId || activePkgName
        ? sortedAsc.find((p) => {
            if (activePkgId && Number(p.PackageId) === activePkgId) return true;
            const pName = (p.PackageName || '').toLowerCase();
            return Boolean(
              activePkgName &&
                (pName === activePkgName || pName.includes(activePkgName) || activePkgName.includes(pName))
            );
          }) || null
        : null;

    const mapPackage = (dbPkg) => {
      const styles = getPackageStyles(dbPkg.PackageId, dbPkg.PackageName);
      return {
        id: dbPkg.PackageId,
        name: dbPkg.PackageName,
        rawPrice: Number(dbPkg.Price) || 0,
        price: `₹${dbPkg.Price}`,
        isDynamic: true,
        Description: dbPkg.Description,
        DescriptionDialog: dbPkg.DescriptionDialog,
        ...styles
      };
    };

    const sortedDesc = [...sortedAsc].reverse();
    const mappedAll = sortedDesc.map(mapPackage);

    // Filter to strictly higher-tier packages if user already owns one; otherwise show all
    const filteredUpgradeRaw = matchedOwned
      ? sortedDesc.filter(
          (p) =>
            Number(p.Price) > Number(matchedOwned.Price) ||
            (Number(p.Price) === Number(matchedOwned.Price) && p.PackageId > matchedOwned.PackageId)
        )
      : sortedDesc;

    return {
      allPackages: mappedAll,
      upgradePackages: filteredUpgradeRaw.map(mapPackage),
      ownedPackage: matchedOwned
    };
  }, [dbPackages, profileData?.ActivePackageId, profileData?.ActivePackageName, t]);

  const isWaitingForData = (loading && allPackages.length === 0) || (profileLoading && !profileData);

  useEffect(() => {
    if (!isWaitingForData && upgradePackages.length > 0 && location.state?.upgradePackage) {
      const upgradePackageName = location.state.upgradePackage.toLowerCase();
      const targetPackage = upgradePackages.find((p) =>
        p.name.toLowerCase().includes(upgradePackageName)
      );
      if (targetPackage) {
        setSelectedPackage(targetPackage);
        navigate(location.pathname, { replace: true, state: {} });
      }
    }
  }, [isWaitingForData, upgradePackages, location.state, location.pathname, navigate]);

  // Preserve the skeleton loading animation while waiting for packages or initial user profile
  const packages = isWaitingForData
    ? [4, 3, 2, 1].map((id) => ({
        ...getPackageStyles(id, ''),
        id: `loading-${id}`,
        name: t('dashboard.packages.loadingName'),
        price: t('dashboard.packages.loadingPrice'),
        isDynamic: false,
        Description: null,
        DescriptionDialog: null
      }))
    : upgradePackages;

  const hasMaxPackage = !isWaitingForData && Boolean(ownedPackage) && packages.length === 0;
  const headerSubtitle = hasMaxPackage
    ? t('dashboard.packages.maxTierSubtitle')
    : ownedPackage
      ? t('dashboard.packages.upgradeSubtitle')
      : t('dashboard.packages.subtitle');

  const cardWidthClass =
    packages.length === 1
      ? 'w-full max-w-[300px] sm:w-[calc((100%-2rem)/3)] sm:min-w-[250px] mx-auto'
      : packages.length === 2
        ? 'w-[75vw] sm:w-[calc((100%-1rem)/2)]'
        : 'w-[75vw] sm:w-[calc((100%-2rem)/3)]';

  return (
    <div id="packages-section" className="flex flex-col xl:col-span-7">
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-white/90 to-indigo-50/40 backdrop-blur-xl p-4 lg:p-5 border border-indigo-100/60 shadow-sm group/card transition-all duration-300 hover:shadow-none hover:border-indigo-200 flex flex-col h-full">
        {/* Decorative background flare */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-400/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none group-hover/card:bg-indigo-400/20 transition-colors duration-700" />

        <div className="relative z-10 flex flex-col mb-2 lg:mb-3">
          <div className="flex items-center justify-between mb-0.5">
            <h3 className="text-[14px] lg:text-[16px] font-bold text-slate-900">{t('dashboard.packages.title')}</h3>
            <button
              onClick={() => setIsCompareModalOpen(true)}
              disabled={isWaitingForData || allPackages.length === 0}
              className="text-[13px] lg:text-[14px] font-bold text-indigo-600 hover:text-indigo-700 hover:underline underline-offset-4 transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
            >
              {t('dashboard.packages.viewAll')}
            </button>
          </div>
          <p className="text-[12px] text-slate-500">{headerSubtitle}</p>
        </div>

        {hasMaxPackage ? (
          <div className="relative z-10 flex-1 flex items-center justify-center py-4 lg:py-6">
            <div className="w-full rounded-2xl bg-linear-to-br from-[#1a1446] via-[#261b66] to-[#3c2898] p-5 lg:p-6 text-white shadow-lg border border-indigo-400/20 relative overflow-hidden">
              <div className="absolute -top-12 -right-12 w-44 h-44 bg-purple-400/20 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-4 lg:gap-5 text-center sm:text-left">
                <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shrink-0 shadow-inner">
                  <img
                    src={diamondIcon}
                    alt={ownedPackage?.PackageName || t('dashboard.packages.diamond.name')}
                    className="w-10 h-10 object-contain drop-shadow-md"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/30 border border-purple-300/30 text-[10.5px] font-bold text-purple-100 mb-2">
                    <Sparkles className="w-3 h-3" />
                    <span>{t('dashboard.packages.activePlanBadge')}</span>
                  </div>
                  <h4 className="text-[17px] lg:text-[19px] font-extrabold text-white leading-snug mb-1.5">
                    {t('dashboard.packages.maxTierTitle', {
                      package: ownedPackage?.PackageName || t('dashboard.packages.diamond.name')
                    })}
                  </h4>
                  <p className="text-[12px] lg:text-[12.5px] text-indigo-100/85 leading-relaxed mb-4">
                    {t('dashboard.packages.maxTierDesc')}
                  </p>

                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-4">
                    {[
                      t('dashboard.packages.maxTierFeature1'),
                      t('dashboard.packages.maxTierFeature2'),
                      t('dashboard.packages.maxTierFeature3')
                    ].map((highlight, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-[11px] font-semibold text-white/95"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                        <span>{highlight}</span>
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={() => navigate('/courses')}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-white text-[#1a1446] hover:bg-indigo-50 rounded-xl text-[12.5px] font-bold shadow-sm transition-all cursor-pointer active:scale-95"
                  >
                    <BookOpen className="w-4 h-4 text-[#4f3bf3]" />
                    <span>{t('dashboard.packages.exploreCoursesBtn')}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#4f3bf3]" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative z-10 flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 pt-4 -mt-4 px-4 lg:px-5 -mx-4 lg:-mx-5 custom-scrollbar after:content-[''] after:w-[1px] after:shrink-0">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className={`${cardWidthClass} flex-none snap-center group/pkg flex flex-col bg-white rounded-[20px] border border-slate-200 overflow-hidden shadow-sm transition-all duration-300 transform-gpu isolate ${isWaitingForData ? 'pointer-events-none' : 'hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(79,59,243,0.12)] hover:border-indigo-300'}`}
              >
                {/* Header */}
                <div
                  className={`relative w-full p-2 lg:p-2.5 ${pkg.headerBg} flex flex-col items-center justify-center min-h-[55px] ${isWaitingForData ? 'animate-pulse' : ''}`}
                  style={{ backgroundImage: `url(${pkg.bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
                >
                  {pkg.badge && !isWaitingForData && (
                    <div className={`absolute top-2 right-2 px-2 py-0.5 rounded text-[9px] font-bold shadow-sm ${pkg.badgeColor}`}>
                      {pkg.badge}
                    </div>
                  )}
                  {isWaitingForData ? (
                    <div className="w-8 h-8 rounded-full bg-white/20 mb-0.5" />
                  ) : (
                    <img src={pkg.icon} alt={pkg.name} className="w-8 h-8 mb-0.5 drop-shadow-md" />
                  )}
                  <h4 className={`font-bold text-[13px] ${isWaitingForData ? 'text-transparent bg-white/20 rounded mt-1' : 'text-white'}`}>{pkg.name}</h4>
                </div>

                {/* Price */}
                <div className={`flex flex-col items-center py-1.5 border-b border-slate-100 ${isWaitingForData ? 'animate-pulse' : ''}`}>
                  <div className={`text-[18px] lg:text-[20px] font-extrabold ${isWaitingForData ? 'text-transparent bg-slate-200 rounded mb-1' : 'text-[#4f3bf3]'}`}>{pkg.price}</div>
                  <div className={`text-[9px] lg:text-[10px] font-bold ${isWaitingForData ? 'text-transparent bg-slate-200 rounded' : 'text-slate-400'}`}>{t('dashboard.packages.oneTimePayment')}</div>
                </div>

                {/* Features */}
                <div className={`flex-1 px-2.5 py-1 lg:px-3 lg:py-1.5 flex flex-col gap-1.5 [&_li]:!mb-1 lg:[&_li]:!mb-1.5 [&_li]:!text-[11px] lg:[&_li]:!text-[12px] [&_svg]:!w-3.5 [&_svg]:!h-3.5 [&_ul]:!flex [&_ul]:!flex-col [&_ul]:!h-full [&_ul]:!justify-start ${isWaitingForData ? 'animate-pulse' : ''}`}>
                  {pkg.isDynamic && pkg.Description && !isWaitingForData ? (
                    <div className="flex-1" dangerouslySetInnerHTML={{ __html: pkg.Description }} />
                  ) : (
                    (isWaitingForData ? Array.from({ length: 4 }) : (Array.isArray(pkg.features) ? pkg.features : [])).map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        {isWaitingForData ? (
                          <div className="w-3.5 h-3.5 rounded-full bg-slate-200 shrink-0 mt-0.5" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#4f3bf3] shrink-0 mt-0.5" />
                        )}
                        <span className={`text-[10px] lg:text-[11px] font-semibold leading-tight ${isWaitingForData ? 'text-transparent bg-slate-200 rounded' : 'text-[#1a1446]/80'}`}>
                          {isWaitingForData ? (idx % 2 === 0 ? t('dashboard.packages.skeletonLineShort') : t('dashboard.packages.skeletonLineLong')) : feature}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                {/* Action */}
                <div className={`p-2 lg:p-2.5 pt-0 mt-auto ${isWaitingForData ? 'animate-pulse' : ''}`}>
                  <button
                    onClick={() => setSelectedPackage(pkg)}
                    disabled={isWaitingForData}
                    className={`w-full py-1.5 border rounded-lg text-[12px] font-bold transition-all duration-300 shadow-sm cursor-pointer ${isWaitingForData ? 'bg-slate-200 border-transparent text-transparent cursor-not-allowed' : 'bg-white border-[#4f3bf3]/30 text-[#4f3bf3] hover:bg-[#4f3bf3] hover:text-white group-hover/pkg:bg-[#4f3bf3] group-hover/pkg:text-white'}`}
                  >
                    {t('dashboard.packages.viewDetails')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <PackageDetailsModal
        packageData={selectedPackage}
        onClose={() => setSelectedPackage(null)}
      />

      <ComparePackagesModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        packages={allPackages}
        ownedPackageId={ownedPackage?.PackageId || null}
        ownedPackagePrice={ownedPackage ? Number(ownedPackage.Price) || 0 : null}
        onSelectPackage={(pkg) => setSelectedPackage(pkg)}
      />
    </div>
  );
}
