import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useChangePasswordMutation } from './hooks/use-profile-hooks';
import { translateApiError } from '../../utils/translate-api-error';

export function ChangePasswordForm() {
  const { t } = useTranslation();
  const changePasswordMutation = useChangePasswordMutation();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [clientError, setClientError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setClientError('');
    setSuccessMessage('');

    if (newPassword.length < 8) {
      setClientError(t('profile.newPasswordTooShort'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setClientError(t('profile.passwordMismatch'));
      return;
    }

    changePasswordMutation.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          setSuccessMessage(t('profile.passwordChanged'));
          setCurrentPassword('');
          setNewPassword('');
          setConfirmPassword('');
        },
      }
    );
  };

  const errorMessage = clientError
    || (changePasswordMutation.error ? translateApiError(changePasswordMutation.error, t) : '');

  return (
    <form onSubmit={handleSubmit} className="text-left">
      <h3 className="text-lg font-extrabold text-foreground mb-4">{t('profile.passwordTitle')}</h3>

      <div className="space-y-4 mb-5">
        <div>
          <label
            htmlFor="current-password"
            className="block text-sm font-semibold text-foreground mb-1.5"
          >
            {t('profile.currentPassword')}
          </label>
          <input
            id="current-password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="input"
            required
          />
        </div>
        <div>
          <label
            htmlFor="new-password"
            className="block text-sm font-semibold text-foreground mb-1.5"
          >
            {t('profile.newPassword')}
          </label>
          <input
            id="new-password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="input"
            required
          />
        </div>
        <div>
          <label
            htmlFor="confirm-password"
            className="block text-sm font-semibold text-foreground mb-1.5"
          >
            {t('profile.confirmNewPassword')}
          </label>
          <input
            id="confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="input"
            required
          />
        </div>
      </div>

      {errorMessage && (
        <p className="text-sm text-destructive mb-4" role="alert">
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p className="text-sm text-accent font-semibold mb-4" role="status">
          {successMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={changePasswordMutation.isPending}
        className="btn-primary btn-md"
      >
        {changePasswordMutation.isPending ? t('profile.changing') : t('profile.passwordTitle')}
      </button>
    </form>
  );
}
