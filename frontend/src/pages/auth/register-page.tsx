import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../stores/auth-store';
import { useGuestStore } from '../../stores/guest-store';
import { translateApiError } from '../../utils/translate-api-error';
import { Button, Input } from '../../components/ui';
import { LanguageToggle } from '../../components/layout/language-toggle/language-toggle';
import { ThemeToggle } from '../../components/layout/theme-toggle';
import { MoonGateBackdrop } from '../../components/common/study-decor';

type ErrorKind = '' | 'mismatch' | 'tooShort' | 'api';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { register } = useAuthStore();
  const { enterGuestMode } = useGuestStore();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [errorKind, setErrorKind] = useState<ErrorKind>('');
  const [isLoading, setIsLoading] = useState(false);

  const showApiError = (err: unknown, fallbackKey: string) => {
    setErrorKind('api');
    setError(translateApiError(err, t) || t(fallbackKey));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setErrorKind('');

    if (password !== confirmPassword) {
      setErrorKind('mismatch');
      setError(t('auth.register.mismatch'));
      return;
    }

    if (password.length < 8) {
      setErrorKind('tooShort');
      setError(t('auth.register.passwordTooShort'));
      return;
    }

    setIsLoading(true);

    try {
      await register(email, username, password);
      navigate('/dashboard');
    } catch (err) {
      showApiError(err, 'auth.register.failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-12 bg-background overflow-hidden">
      <MoonGateBackdrop />
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10 flex items-center gap-2">
        <ThemeToggle />
        <LanguageToggle />
      </div>

      <div className="relative z-10 max-w-md w-full">
        {/* Brand Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="seal-stamp w-18 h-18 rounded-2xl mx-auto mb-4 text-5xl">
            书
          </div>
          <h1 className="text-3xl font-extrabold text-foreground font-display flex items-baseline justify-center gap-2">
            <span>Thư Phòng</span>
            <span className="calligraphy-text text-2xl font-normal text-primary">书房</span>
          </h1>
          <p className="mt-1.5 text-sm text-muted">{t('auth.register.subtitle')}</p>
        </div>

        {/* Register Card */}
        <div className="card-elevated p-7 sm:p-8 animate-slide-up">
          <h2 className="text-2xl font-bold text-foreground mb-6">{t('auth.register.title')}</h2>

          {error && (
            <div className="mb-4 p-3.5 bg-destructive-light/70 border border-destructive/20 text-destructive rounded-xl animate-shake">
              <div className="flex items-center gap-2">
                <span aria-hidden="true">⚠️</span>
                <span className="text-sm font-medium">{error}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              id="username"
              type="text"
              label={t('auth.register.username')}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              minLength={3}
              maxLength={20}
              placeholder="username"
              error={error && !username ? t('auth.register.usernameRequired') : ''}
            />

            <Input
              id="email"
              type="email"
              label={t('auth.email')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="email@example.com"
              error={error && !email ? t('auth.register.emailRequired') : ''}
            />

            <Input
              id="password"
              type="password"
              label={t('auth.password')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              placeholder={t('auth.register.passwordPlaceholder')}
              error={error && !password ? t('auth.register.passwordRequired') : ''}
            />

            <Input
              id="confirmPassword"
              type="password"
              label={t('auth.register.confirmPassword')}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={8}
              placeholder={t('auth.register.confirmPlaceholder')}
              error={
                error && !confirmPassword
                  ? t('auth.register.confirmRequired')
                  : errorKind !== 'tooShort' && error && password !== confirmPassword
                  ? t('auth.register.mismatchShort')
                  : ''
              }
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              fullWidth
              className="mt-2"
            >
              {isLoading ? t('auth.register.submitting') : t('auth.register.submit')}
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-surface px-2.5 text-muted">{t('auth.or')}</span>
            </div>
          </div>

          {/* Guest mode */}
          <Button
            type="button"
            variant="secondary"
            size="lg"
            fullWidth
            className="mb-4"
            onClick={() => {
              enterGuestMode();
              navigate('/learn');
            }}
          >
            {t('auth.continueAsGuest')}
          </Button>

          {/* Login link */}
          <div className="text-center">
            <span className="text-sm text-muted">{t('auth.register.hasAccount')} </span>
            <Link
              to="/login"
              className="text-sm text-primary-dark font-bold hover:underline ml-1"
            >
              {t('auth.register.loginLink')}
            </Link>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-xs text-muted">
            {t('auth.register.footer')}
          </p>
        </div>
      </div>
    </div>
  );
}
