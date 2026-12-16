import appleIcon from '../../../assets/figma/apple-icon.svg';
import googleIcon from '../../../assets/figma/google-icon.svg';
import { Button } from '../../../components/ui/Button';

interface SocialAuthButtonsProps {
  onSocialLogin: (provider: 'google' | 'apple') => void;
  loadingProvider: 'google' | 'apple' | null;
}

export function SocialAuthButtons({
  onSocialLogin,
  loadingProvider,
}: SocialAuthButtonsProps) {
  return (
    <div className="flex flex-col gap-[12px] w-full px-6 sm:px-[48px] pt-[32px] pb-[48px]">
      <Button
        type="button"
        variant="secondary"
        disabled={loadingProvider !== null}
        onClick={() => onSocialLogin('google')}
        className="h-[44px] rounded-[12px] gap-[10px]"
      >
        <img src={googleIcon} alt="" className="size-[20px] shrink-0" />
        <span>{loadingProvider === 'google' ? 'Connecting...' : 'Sign in with Google'}</span>
      </Button>

      <Button
        type="button"
        variant="secondary"
        disabled={loadingProvider !== null}
        onClick={() => onSocialLogin('apple')}
        className="h-[44px] rounded-[12px] gap-[10px]"
      >
        <img src={appleIcon} alt="" className="size-[20px] shrink-0" />
        <span>{loadingProvider === 'apple' ? 'Connecting...' : 'Sign in with Apple'}</span>
      </Button>
    </div>
  );
}
