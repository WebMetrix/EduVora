import { BrowserRouter, Routes, Route } from 'react-router-dom';
import CheckoutPage from './pages/CheckoutPage';
import StatusPage from './pages/StatusPage';
import ComplianceFooter from './components/ComplianceFooter';
import { t } from './utils/i18n';

function FallbackRedirect() {
  const mainUrl = import.meta.env.VITE_MAIN_APP_URL;
  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col items-center justify-center p-4">
      <div className="max-w-sm w-full bg-white rounded-2xl pg-shell p-7 text-center">
        <div className="w-12 h-12 rounded-xl bg-[#5B1FF6] flex items-center justify-center mx-auto mb-4 shadow-md shadow-[#5B1FF6]/25">
          <img src="/logo.png" alt={t('brand.logoAlt')} className="w-8 h-8" />
        </div>
        <h1 className="text-lg font-bold text-[#0F172A]">
          {t('fallback.title')}
        </h1>
        <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
          {t('fallback.description')}
        </p>
        <a
          href={mainUrl}
          className="mt-5 inline-block w-full py-2.5 px-4 bg-[#5B1FF6] hover:bg-[#4A14D9] text-white font-semibold text-sm rounded-xl transition"
        >
          {t('fallback.cta')}
        </a>
      </div>
      <ComplianceFooter />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/checkout/:sessionId" element={<CheckoutPage />} />
        <Route path="/status/:orderId" element={<StatusPage />} />
        <Route path="*" element={<FallbackRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}
