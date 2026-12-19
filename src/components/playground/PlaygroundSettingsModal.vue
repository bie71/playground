<template>
  <div
    class="fixed inset-x-0 bottom-0 top-[var(--header-height)] z-[100] flex items-start justify-center overflow-y-auto bg-black/75 px-4 py-4 sm:inset-0 sm:items-center"
    @click.self="profile.closeSettingsModal"
  >
    <div class="pg-card my-auto w-full max-w-lg max-h-[calc(100dvh-var(--header-height)-2rem)] space-y-5 overflow-y-auto p-6">
      <div class="flex items-center justify-between gap-3">
        <div>
          <h2 class="text-lg font-extrabold">Pengaturan Akun</h2>
          <p class="text-xs" style="color: var(--text-muted)">
            Ubah foto profil, nama tampilan, atau tutup akun Playground Anda.
          </p>
        </div>
        <button
          type="button"
          class="btn btn-outline btn-sm"
          :disabled="profile.settingsSaving || profile.closingAccount"
          @click="profile.closeSettingsModal"
        >
          ✕
        </button>
      </div>

      <!-- Edit Photo & Name Form -->
      <form class="space-y-4" @submit.prevent="profile.saveProfileSettings">
        <div class="flex items-center gap-4">
          <img
            v-if="profile.settingsForm.avatarPreviewUrl || auth.user.avatar_url"
            :src="profile.settingsForm.avatarPreviewUrl || auth.user.avatar_url"
            :alt="auth.user.name"
            class="h-16 w-16 shrink-0 rounded-full object-cover"
            style="border: 2px solid var(--border-hover)"
            referrerpolicy="no-referrer"
          />
          <div
            v-else
            class="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-xl font-bold"
            style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan); border: 2px solid var(--border-hover)"
          >
            {{ (profile.settingsForm.name || auth.user.name || 'U').charAt(0).toUpperCase() }}
          </div>

          <div class="space-y-1.5">
            <input
              ref="avatarInputRef"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              class="hidden"
              @change="handleAvatarFileChange"
            />
            <div class="flex flex-wrap gap-2">
              <button
                type="button"
                class="btn btn-outline btn-sm text-xs"
                :disabled="profile.settingsSaving || profile.closingAccount"
                @click="triggerAvatarPicker"
              >
                📷 Pilih Foto Baru
              </button>
              <button
                v-if="profile.settingsForm.avatarFile"
                type="button"
                class="btn btn-outline btn-sm text-xs text-rose-400"
                :disabled="profile.settingsSaving || profile.closingAccount"
                @click="profile.clearSelectedAvatar"
              >
                Batal Foto
              </button>
            </div>
            <p class="text-[11px]" style="color: var(--text-dim)">
              JPG, PNG, WebP, atau GIF (maks 5 MB). Disimpan ke penyimpanan media server.
            </p>
          </div>
        </div>

        <div>
          <label class="mb-1 block text-xs font-semibold" style="color: var(--text-muted)">
            Email Google (Terhubung)
          </label>
          <input
            type="text"
            :value="auth.user.email"
            disabled
            class="pg-input cursor-not-allowed text-sm opacity-65"
          />
        </div>

        <div>
          <label class="mb-1 block text-xs font-semibold" style="color: var(--text-muted)">
            Privasi Email
          </label>
          <div class="flex flex-wrap items-center gap-1.5">
            <button
              v-for="opt in EMAIL_VISIBILITY_OPTIONS"
              :key="opt.id"
              type="button"
              :title="opt.desc"
              class="rounded-full px-2.5 py-1 text-xs font-medium transition"
              :style="
                profile.settingsForm.emailVisibility === opt.id
                  ? 'background: rgba(56, 189, 248, 0.2); border: 1px solid rgba(56, 189, 248, 0.55); color: var(--accent-cyan); font-weight: 700;'
                  : 'background: var(--bg-input); border: 1px solid var(--border-subtle); color: var(--text-muted);'
              "
              :disabled="profile.settingsSaving || profile.closingAccount"
              @click="profile.settingsForm.emailVisibility = opt.id"
            >
              {{ opt.icon }} {{ opt.label }}
            </button>
          </div>
          <p class="mt-1 text-[11px]" style="color: var(--text-dim)">
            Email Anda ditampilkan di postingan &amp; komentar sesuai pilihan ini.
          </p>
        </div>

        <div>
          <label for="pg-settings-name" class="mb-1 block text-xs font-semibold" style="color: var(--text-muted)">
            Nama Tampilan
          </label>
          <input
            id="pg-settings-name"
            v-model="profile.settingsForm.name"
            type="text"
            maxlength="80"
            class="pg-input text-sm"
            placeholder="Masukkan nama tampilan Anda..."
            :disabled="profile.settingsSaving || profile.closingAccount"
          />
        </div>

        <p v-if="profile.settingsError" class="text-xs text-rose-400">{{ profile.settingsError }}</p>

        <div class="flex justify-end">
          <button
            type="submit"
            class="btn btn-primary btn-sm"
            :disabled="profile.settingsSaving || profile.closingAccount || !profile.canSaveSettings"
          >
            {{ profile.settingsSaving ? 'Menyimpan...' : 'Simpan Profil' }}
          </button>
        </div>
      </form>

      <!-- Danger Zone: Close Account -->
      <div
        class="space-y-3 rounded-xl p-4"
        style="background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.35)"
      >
        <p class="text-xs font-bold uppercase tracking-wider text-rose-400">
          Zona Berbahaya — Tutup Akun
        </p>
        <p class="text-xs leading-relaxed" style="color: var(--text-muted)">
          Menutup akun akan menghapus profil Playground, seluruh postingan, foto yang tersimpan di penyimpanan media, komentar, reaction, dan daftar pertemanan Anda secara permanen. Jika suatu saat login Google lagi, akun baru akan dibuat dari awal.
        </p>
        <div>
          <label for="pg-close-confirm" class="mb-1 block text-[11px] font-semibold text-rose-300">
            Ketik <span class="font-mono">TUTUP AKUN</span> untuk konfirmasi:
          </label>
          <input
            id="pg-close-confirm"
            v-model="profile.closeConfirmText"
            type="text"
            class="pg-input text-xs"
            placeholder="TUTUP AKUN"
            :disabled="profile.closingAccount || profile.settingsSaving"
          />
        </div>
        <p v-if="profile.closeAccountError" class="text-xs text-rose-400">{{ profile.closeAccountError }}</p>
        <div class="flex justify-end">
          <button
            type="button"
            class="btn btn-outline btn-sm border-rose-500/60 text-xs text-rose-400 hover:bg-rose-500/15"
            :disabled="profile.closingAccount || profile.settingsSaving || profile.closeConfirmText.trim().toUpperCase() !== 'TUTUP AKUN'"
            @click="profile.handleCloseAccount"
          >
            {{ profile.closingAccount ? 'Menutup Akun...' : 'Tutup Akun Permanen' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { EMAIL_VISIBILITY_OPTIONS } from '../../constants/playground';

const props = defineProps({
  profile: { type: Object, required: true },
});
const auth = useAuthStore();
const avatarInputRef = ref(null);

const triggerAvatarPicker = () => {
  if (avatarInputRef.value) {
    avatarInputRef.value.value = '';
    avatarInputRef.value.click();
  }
};

const handleAvatarFileChange = (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  props.profile.handleAvatarSelected(file);
};
</script>
