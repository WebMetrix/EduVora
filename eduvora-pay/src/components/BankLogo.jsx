import { useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';

const CDN_BASE = import.meta.env.VITE_CDN_BASE_URL;

function buildLogoUrls(ifscSlug, backendIconUrl) {
  const urls = [];

  if (backendIconUrl && backendIconUrl.startsWith('http')) {
    urls.push(backendIconUrl);
  }

  if (ifscSlug) {
    urls.push(`${CDN_BASE}/${ifscSlug}/symbol.svg`);
    urls.push(`${CDN_BASE}/${ifscSlug}/logo.svg`);
  }

  return urls;
}

export default function BankLogo({ name, iconUrl, ifscSlug, size = 'md' }) {
  const urls = buildLogoUrls(ifscSlug, iconUrl);
  const [urlIndex, setUrlIndex] = useState(0);

  useEffect(() => {
    setUrlIndex(0);
  }, [ifscSlug, iconUrl]);

  const dim = size === 'sm' ? 'w-5 h-5' : 'w-6 h-6';
  const currentSrc = urls[urlIndex];

  if (!currentSrc) {
    return (
      <span
        className={`${dim} rounded-md bg-[#F2ECFE] text-[#5B1FF6] flex items-center justify-center shrink-0`}
      >
        <Building2 className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      </span>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={name}
      loading="lazy"
      onError={() => setUrlIndex((prev) => prev + 1)}
      className={`${dim} object-contain shrink-0`}
    />
  );
}