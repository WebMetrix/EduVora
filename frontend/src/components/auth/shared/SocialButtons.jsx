import { useTranslation } from '../../../hooks/useTranslation';
import { GoogleLogin } from '@react-oauth/google';
import { useDispatch } from 'react-redux';
import { googleAuthUser } from '../../../redux/slices/authSlice';
import { handlePostLoginRedirect } from '../../../utils/authSession';
import { useNavigate, useLocation } from 'react-router-dom';

export default function SocialButtons({ mode = 'login', referralCode = '', onReferralMissing }) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const handleGoogleSuccess = async (credentialResponse) => {
    const urlRef = new URLSearchParams(location.search).get('ref') || '';
    const effectiveReferral = (referralCode || urlRef).trim();

    const resultAction = await dispatch(
      googleAuthUser({
        credential: credentialResponse.credential,
        ...(effectiveReferral ? { referralCode: effectiveReferral } : {}),
        mode,
      })
    );

    if (googleAuthUser.fulfilled.match(resultAction)) {
      if (mode === 'register') {
        navigate('/login');
        return;
      }
      await handlePostLoginRedirect({
        payload: resultAction.payload,
        dispatch,
        navigate,
      });
      return;
    }

    if (googleAuthUser.rejected.match(resultAction)) {
      const code = resultAction.payload?.code;
      const message = resultAction.payload?.message;
      if (
        code === t('toast.auth.googleCodes.userNotRegistered') ||
        code === t('toast.auth.googleCodes.referralRequired') ||
        code === t('toast.auth.googleCodes.invalidReferral')
      ) {
        if (mode === 'login') {
          navigate('/register', {
            state: {
              referralMissing: true,
              referralErrorMessage: message || t('register.referralMissingError'),
            },
          });
        } else {
          onReferralMissing?.(message || t('register.referralMissingError'));
        }
      }
    }
  };

  const dividerText = mode === 'register' ? t('register.orSignUpWith') : t('login.orContinueWith');
  const googleBtnText = mode === 'register' ? 'signup_with' : 'continue_with';

  return (
    <div className="w-full animate-fade-in" style={{ animationDelay: '300ms' }}>
      <div className="relative flex items-center py-[clamp(0.5rem,2dvh,0.75rem)] md:py-[clamp(0.75rem,2.5dvh,1.25rem)] lg:py-[clamp(1rem,3dvh,1.5rem)]">
        <div className="grow border-t border-slate-200/80"></div>
        <span className="shrink-0 mx-5 text-slate-400 text-[14px] md:text-xs lg:text-[13px] font-medium md:font-semibold md:uppercase md:tracking-wider">
          {dividerText}
        </span>
        <div className="grow border-t border-slate-200/80"></div>
      </div>

      <div className="flex flex-col md:flex-row gap-2.5 md:gap-3 lg:gap-4 justify-center">
        <div className="flex-1 w-full flex justify-center">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => console.error('Google Login Failed')}
            useOneTap={mode === 'login'}
            theme="outline"
            size="large"
            text={googleBtnText}
            shape="rectangular"
          />
        </div>
      </div>
    </div>
  );
}
