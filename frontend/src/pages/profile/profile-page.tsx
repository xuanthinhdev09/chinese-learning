import { useState } from 'react';
import { useAuthStore } from '../../stores/auth-store';
import { useGuestStore } from '../../stores/guest-store';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ProfileStatsGrid } from './profile-stats-grid';
import { ProfileEditForm } from './profile-edit-form';
import { ChangePasswordForm } from './change-password-form';

/**
 * Profile page: header card (view / inline edit), learning stats grid,
 * change-password card and logout.
 */
export default function ProfilePage() {
  const { user, logout } = useAuthStore();
  const isGuest = useGuestStore((s) => s.isGuest);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (isGuest) {
    return (
      <div className="max-w-md mx-auto animate-fade-in">
        <div className="card p-8 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary-light text-4xl">
            👤
          </div>
          <h1 className="text-2xl font-extrabold text-foreground mb-2">
            {t('guest.profileTitle')}
          </h1>
          <p className="text-muted mb-7">{t('guest.profileDesc')}</p>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link to="/register" className="btn-primary btn-md">
              {t('guest.bannerCta')}
            </Link>
            <Link to="/login" className="btn-ghost btn-md border border-border">
              {t('nav.login')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Profile Header */}
      <div className="card p-7 sm:p-8 text-center">
        {isEditing ? (
          <ProfileEditForm onCancel={() => setIsEditing(false)} />
        ) : (
          <>
            <div className="w-24 h-24 bg-primary-light border-2 border-primary/20 rounded-full mx-auto mb-4 flex items-center justify-center shadow-sm">
              <span className="text-4xl" aria-hidden="true">{user?.avatar ?? '👤'}</span>
            </div>
            <h1 className="text-2xl font-extrabold text-foreground">
              {user?.username}
            </h1>
            <p className="text-sm text-muted mb-5">{user?.email}</p>
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="btn-primary btn-md"
            >
              {t('profile.edit')}
            </button>
          </>
        )}
      </div>

      {/* Stats Grid */}
      <ProfileStatsGrid />

      {/* Change Password */}
      <div className="card p-6 sm:p-8">
        <ChangePasswordForm />
      </div>

      {/* Logout Button */}
      <button
        type="button"
        onClick={handleLogout}
        className="w-full rounded-xl border border-destructive/25 bg-destructive-light/60 text-destructive py-3 font-bold hover:bg-destructive hover:text-white transition-colors"
      >
        {t('nav.logout')}
      </button>
    </div>
  );
}
