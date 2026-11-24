import { useState } from 'react';
import { useAuthStore } from '../../stores/auth-store';
import { useTranslation } from 'react-i18next';
import { useUpdateProfileMutation } from './hooks/use-profile-hooks';
import { AvatarEmojiPicker } from './avatar-emoji-picker';
import { translateApiError } from '../../utils/translate-api-error';

export interface ProfileEditFormProps {
  onCancel: () => void;
}

export function ProfileEditForm({ onCancel }: ProfileEditFormProps) {
  const user = useAuthStore((s) => s.user);
  const { t } = useTranslation();
  const updateProfileMutation = useUpdateProfileMutation();

  const [username, setUsername] = useState(user?.username ?? '');
  const [avatar, setAvatar] = useState(user?.avatar ?? '👤');
  const [clientError, setClientError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setClientError('');

    if (username.trim().length < 3 || username.trim().length > 20) {
      setClientError(t('profile.usernameLength'));
      return;
    }

    const payload: { username?: string; avatar?: string } = {};
    if (username.trim() !== user?.username) payload.username = username.trim();
    if (avatar !== user?.avatar) payload.avatar = avatar;

    if (Object.keys(payload).length === 0) {
      onCancel();
      return;
    }

    updateProfileMutation.mutate(payload, { onSuccess: onCancel });
  };

  const errorMessage = clientError
    || (updateProfileMutation.error ? translateApiError(updateProfileMutation.error, t) : '');

  return (
    <form onSubmit={handleSubmit} className="text-left space-y-5">
      <div>
        <label className="block text-sm font-semibold text-foreground mb-2">
          {t('profile.avatarPickerLabel')}
        </label>
        <AvatarEmojiPicker value={avatar} onChange={setAvatar} />
      </div>

      <div>
        <label
          htmlFor="username"
          className="block text-sm font-semibold text-foreground mb-1.5"
        >
          {t('profile.username')}
        </label>
        <input
          id="username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="input"
          placeholder={t('profile.usernamePlaceholder')}
        />
      </div>

      {errorMessage && (
        <p className="text-sm text-destructive" role="alert">
          {errorMessage}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={updateProfileMutation.isPending}
          className="btn-primary btn-md flex-1"
        >
          {updateProfileMutation.isPending ? t('profile.saving') : t('common.save')}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={updateProfileMutation.isPending}
          className="btn-ghost btn-md flex-1 border border-border"
        >
          {t('common.cancel')}
        </button>
      </div>
    </form>
  );
}
