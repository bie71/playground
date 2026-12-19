import { computed, reactive, ref } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import { validateImageFile } from '../utils/playground';

export const usePlaygroundProfile = ({
  onProfileUpdated = () => {},
  onAccountClosed = async () => {},
} = {}) => {
  const auth = useAuthStore();
  const toast = useToastStore();

  const showSettingsModal = ref(false);
  const settingsSaving = ref(false);
  const settingsError = ref('');
  const closingAccount = ref(false);
  const closeConfirmText = ref('');
  const closeAccountError = ref('');
  const settingsForm = reactive({
    name: '',
    emailVisibility: 'private',
    avatarFile: null,
    avatarPreviewUrl: '',
  });

  const clearSelectedAvatar = () => {
    if (settingsForm.avatarPreviewUrl) {
      URL.revokeObjectURL(settingsForm.avatarPreviewUrl);
    }
    settingsForm.avatarFile = null;
    settingsForm.avatarPreviewUrl = '';
  };

  const openSettingsModal = () => {
    if (!auth.user) return;
    clearSelectedAvatar();
    settingsForm.name = auth.user.name || '';
    settingsForm.emailVisibility = auth.user.email_visibility || 'private';
    settingsError.value = '';
    closeConfirmText.value = '';
    closeAccountError.value = '';
    showSettingsModal.value = true;
  };

  const closeSettingsModal = () => {
    if (settingsSaving.value || closingAccount.value) return;
    clearSelectedAvatar();
    showSettingsModal.value = false;
  };

  const handleAvatarSelected = (file) => {
    if (!file) return;
    const error = validateImageFile(file, 'foto');
    if (error) {
      toast.showToast(error);
      return;
    }
    clearSelectedAvatar();
    settingsForm.avatarFile = file;
    settingsForm.avatarPreviewUrl = URL.createObjectURL(file);
  };

  const canSaveSettings = computed(() => {
    if (!auth.user) return false;
    const trimmedName = settingsForm.name.trim();
    const nameChanged = trimmedName.length > 0 && trimmedName !== (auth.user.name || '');
    const emailVisibilityChanged =
      (settingsForm.emailVisibility || 'private') !== (auth.user.email_visibility || 'private');
    return Boolean(settingsForm.avatarFile) || nameChanged || emailVisibilityChanged;
  });

  const saveProfileSettings = async () => {
    if (!auth.user || settingsSaving.value || !canSaveSettings.value) return;
    settingsSaving.value = true;
    settingsError.value = '';
    try {
      let updatedUser = auth.user;
      if (settingsForm.avatarFile) {
        updatedUser = await auth.uploadProfileAvatar(settingsForm.avatarFile);
      }
      const trimmedName = settingsForm.name.trim();
      if (trimmedName && trimmedName !== (updatedUser?.name || '')) {
        updatedUser = await auth.updateProfileName(trimmedName);
      }
      if (
        (settingsForm.emailVisibility || 'private') !==
        (updatedUser?.email_visibility || 'private')
      ) {
        updatedUser = await auth.updatePrivacySettings(settingsForm.emailVisibility || 'private');
      }
      onProfileUpdated(updatedUser);
      clearSelectedAvatar();
      showSettingsModal.value = false;
      toast.showToast('Pengaturan Playground berhasil diperbarui!');
    } catch (err) {
      settingsError.value = err.message || 'Gagal memperbarui profil.';
    } finally {
      settingsSaving.value = false;
    }
  };

  const handleCloseAccount = async () => {
    if (!auth.user || closingAccount.value) return;
    if (closeConfirmText.value.trim().toUpperCase() !== 'TUTUP AKUN') return;
    closingAccount.value = true;
    closeAccountError.value = '';
    try {
      await auth.closeAccount();
      clearSelectedAvatar();
      showSettingsModal.value = false;
      await onAccountClosed();
      toast.showToast('Akun Playground Anda telah ditutup permanen.');
    } catch (err) {
      closeAccountError.value = err.message || 'Gagal menutup akun.';
    } finally {
      closingAccount.value = false;
    }
  };

  return {
    showSettingsModal,
    settingsSaving,
    settingsError,
    closingAccount,
    closeConfirmText,
    closeAccountError,
    settingsForm,
    canSaveSettings,
    clearSelectedAvatar,
    openSettingsModal,
    closeSettingsModal,
    handleAvatarSelected,
    saveProfileSettings,
    handleCloseAccount,
  };
};
