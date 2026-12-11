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

export default function LoginPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { login, logout } = useAuthStore();
  const { enterGuestMode } = useGuestStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(translateApiError(err, t) || t('auth.login.failed'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestMode = async () => {
    try {
      await logout();
    } catch {
      // Still enter guest mode even if the logout request fails.
    }
    enterGuestMode();
    navigate('/learn');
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
          <p className="mt-1.5 text-sm text-muted">{t('auth.login.tagline')}</p>
        </div>

        {/* Login Card */}
        <div className="card-elevated p-7 sm:p-8 animate-slide-up">
          <h2 className="text-2xl font-bold text-foreground mb-6">{t('auth.login.title')}</h2>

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
              id="email"
              type="email"
              label={t('auth.email')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="email@example.com"
              error={error && !email ? t('auth.login.emailRequired') : ''}
            />

            <Input
              id="password"
              type="password"
              label={t('auth.password')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              error={error && !password ? t('auth.login.passwordRequired') : ''}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              fullWidth
              className="mt-2"
            >
              {isLoading ? t('auth.login.submitting') : t('auth.login.submit')}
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
            onClick={handleGuestMode}
          >
            {t('auth.continueAsGuest')}
          </Button>

          {/* Register link */}
          <div className="text-center">
            <span className="text-sm text-muted">{t('auth.login.noAccount')} </span>
            <Link
              to="/register"
              className="text-sm text-primary-dark font-bold hover:underline ml-1"
            >
              {t('auth.login.registerLink')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
