<template>
  <section class="pg-card p-5">
    <div v-if="auth.checking" class="text-sm" style="color: var(--text-muted)">
      Memeriksa sesi Google Anda...
    </div>

    <!-- Logged-in User Profile Card -->
    <div v-else-if="auth.user" class="space-y-4">
      <div class="flex items-center gap-3.5">
        <img
          v-if="auth.user.avatar_url"
          :src="auth.user.avatar_url"
          :alt="auth.user.name"
          class="h-14 w-14 shrink-0 rounded-full object-cover"
          style="border: 2px solid var(--border-hover)"
          referrerpolicy="no-referrer"
        />
        <div
          v-else
          class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-bold"
          style="background: rgba(56, 189, 248, 0.16); color: var(--accent-cyan); border: 2px solid var(--border-hover)"
        >
          {{ (auth.user.name || 'U').charAt(0).toUpperCase() }}
        </div>
        <div class="min-w-0 flex-1">
          <span
            class="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold"
            style="background: rgba(16, 185, 129, 0.12); color: #6ee7b7; border: 1px solid rgba(16, 185, 129, 0.25)"
          >
            <span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
            Terhubung Google
          </span>
          <p class="mt-1 truncate text-base font-bold leading-tight" :title="auth.user.name">
            {{ auth.user.name }}
          </p>
          <p class="truncate text-xs" style="color: var(--text-muted)" :title="auth.user.email">
            {{ auth.user.email }}
          </p>
        </div>
      </div>

      <div class="space-y-2 pt-2" style="border-top: 1px solid var(--border-subtle)">
        <div class="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            class="btn btn-sm justify-center px-2"
            :class="feedFilter === 'all' ? 'btn-primary' : 'btn-outline'"
            @click="$emit('select-filter', 'all')"
          >
            Semua
          </button>
          <button
            type="button"
            class="btn btn-sm justify-center px-2"
            :class="feedFilter === 'friends' ? 'btn-primary' : 'btn-outline'"
            @click="$emit('select-filter', 'friends')"
          >
            Teman
          </button>
          <button
            type="button"
            class="btn btn-sm justify-center px-2"
            :class="feedFilter === 'mine' ? 'btn-primary' : 'btn-outline'"
            @click="$emit('select-filter', 'mine')"
          >
            Saya
          </button>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <button
            type="button"
            class="btn btn-outline btn-sm justify-center px-2"
            @click="$emit('open-settings')"
          >
            ⚙️ Pengaturan
          </button>
          <button
            type="button"
            class="btn btn-outline btn-sm justify-center px-2 text-rose-400"
            @click="$emit('logout')"
          >
            Keluar Akun
          </button>
        </div>
      </div>
    </div>

    <!-- Guest / Google Sign-In Card -->
    <div v-else class="space-y-4">
      <div class="flex items-start gap-3">
        <div
          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
          style="background: rgba(239, 68, 68, 0.12); border: 1px solid rgba(239, 68, 68, 0.25)"
          aria-hidden="true"
        >
          <svg width="22" height="22" viewBox="0 0 24 24">
            <path fill="#EA4335" d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" />
          </svg>
        </div>
        <div>
          <p class="font-bold leading-snug">Masuk dengan Akun Google</p>
          <p class="mt-1 text-xs leading-relaxed" style="color: var(--text-muted)">
            Pengunjung publik dapat melihat feed (read-only). Masuk dengan Google untuk posting, reaction, dan komentar.
          </p>
        </div>
      </div>

      <p v-if="auth.authError" class="text-xs text-rose-400">
        {{ auth.authError }}
      </p>
      <p v-if="!auth.googleClientId && !auth.localAuthEnabled && !auth.checking" class="text-xs text-amber-400">
        GOOGLE_OAUTH_CLIENT_ID belum dikonfigurasi di server API.
      </p>

      <div v-if="auth.googleClientId" class="pt-1">
        <div ref="googleBtnRef" class="min-h-[40px]"></div>
        <span v-if="auth.signingIn" class="mt-1 block text-xs" style="color: var(--accent-cyan)">
          Memverifikasi akun...
        </span>
      </div>

      <!-- Local-only auth (khusus development, aktif hanya jika LOCAL_AUTH_ENABLED=true) -->
      <div
        v-if="auth.localAuthEnabled"
        class="space-y-3 rounded-xl p-3"
        style="background: var(--bg-input); border: 1px dashed var(--border-hover)"
      >
        <div class="flex items-center justify-between gap-2">
          <p class="text-xs font-semibold" style="color: var(--accent-cyan)">
            {{ localAuthMode === 'register' ? 'Daftar Akun Lokal (Dev)' : 'Masuk Akun Lokal (Dev)' }}
          </p>
          <div class="flex gap-1">
            <button
              type="button"
              class="rounded-md px-2 py-1 text-[11px] font-semibold"
              :style="localAuthMode === 'login' ? 'background: rgba(56, 189, 248, 0.18); color: var(--accent-cyan)' : 'color: var(--text-muted)'"
              @click="localAuthMode = 'login'; auth.authError = ''"
            >
              Masuk
            </button>
            <button
              type="button"
              class="rounded-md px-2 py-1 text-[11px] font-semibold"
              :style="localAuthMode === 'register' ? 'background: rgba(56, 189, 248, 0.18); color: var(--accent-cyan)' : 'color: var(--text-muted)'"
              @click="localAuthMode = 'register'; auth.authError = ''"
            >
              Daftar
            </button>
          </div>
        </div>
        <form class="space-y-2" @submit.prevent="submitLocalAuth">
          <input
            v-if="localAuthMode === 'register'"
            v-model="localAuthForm.name"
            type="text"
            required
            maxlength="80"
            class="pg-input w-full py-2 text-xs"
            placeholder="Nama tampilan"
            autocomplete="name"
          />
          <input
            v-model="localAuthForm.email"
            type="email"
            required
            maxlength="254"
            class="pg-input w-full py-2 text-xs"
            placeholder="Email"
            autocomplete="email"
          />
          <input
            v-model="localAuthForm.password"
            type="password"
            required
            minlength="6"
            maxlength="128"
            class="pg-input w-full py-2 text-xs"
            placeholder="Password (min. 6 karakter)"
            :autocomplete="localAuthMode === 'register' ? 'new-password' : 'current-password'"
          />
          <button
            type="submit"
            class="btn btn-primary btn-sm w-full justify-center text-xs"
            :disabled="auth.signingIn"
          >
            {{
              auth.signingIn
                ? 'Memproses...'
                : localAuthMode === 'register'
                  ? 'Daftar & Masuk'
                  : 'Masuk dengan Email'
            }}
          </button>
        </form>
        <p class="text-[11px] leading-relaxed" style="color: var(--text-dim)">
          Fitur lokal untuk development. Tidak tersedia di production kecuali server secara eksplisit mengaktifkan LOCAL_AUTH_ENABLED.
        </p>
      </div>
    </div>
  </section>
</template>

<script setup>
import { nextTick, onMounted, reactive, ref, watch } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { useToastStore } from '../../stores/toast';

defineProps({
  feedFilter: { type: String, default: 'all' },
});
const emit = defineEmits(['select-filter', 'open-settings', 'logout', 'authenticated']);

const auth = useAuthStore();
const toast = useToastStore();

const googleBtnRef = ref(null);
const localAuthMode = ref('login');
const localAuthForm = reactive({
  name: '',
  email: '',
  password: '',
});

const submitLocalAuth = async () => {
  if (auth.signingIn) return;
  try {
    if (localAuthMode.value === 'register') {
      await auth.registerLocal(localAuthForm.name.trim(), localAuthForm.email.trim(), localAuthForm.password);
      toast.showToast('Akun lokal berhasil dibuat dan Anda telah masuk!');
    } else {
      await auth.loginLocal(localAuthForm.email.trim(), localAuthForm.password);
      toast.showToast('Berhasil masuk dengan akun lokal!');
    }
    localAuthForm.password = '';
    emit('authenticated');
  } catch (err) {
    toast.showToast(err.message || 'Gagal memproses login lokal.');
  }
};

const initGoogleButton = () => {
  if (auth.user || !auth.googleClientId || !googleBtnRef.value) return;
  const gsi = window.google?.accounts?.id;
  if (!gsi) {
    setTimeout(initGoogleButton, 350);
    return;
  }
  gsi.initialize({
    client_id: auth.googleClientId,
    callback: async (response) => {
      if (!response?.credential) return;
      try {
        await auth.signInWithGoogleCredential(response.credential);
        toast.showToast('Berhasil masuk dengan akun Google!');
        emit('authenticated');
      } catch (err) {
        toast.showToast(err.message || 'Gagal login dengan Google.');
      }
    },
  });
  googleBtnRef.value.innerHTML = '';
  gsi.renderButton(googleBtnRef.value, {
    theme: 'filled_blue',
    size: 'large',
    text: 'signin_with',
    shape: 'pill',
  });
};

watch(
  () => [auth.checking, auth.googleClientId, auth.user],
  async () => {
    if (!auth.checking && !auth.user && auth.googleClientId) {
      await nextTick();
      initGoogleButton();
    }
  }
);

onMounted(() => {
  initGoogleButton();
});
</script>
