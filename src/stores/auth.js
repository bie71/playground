import { defineStore } from 'pinia';
import { ref } from 'vue';
import { API_BASE } from './siteNav';

const TOKEN_KEY = 'idebox_playground_token';

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null);
  const token = ref(typeof window !== 'undefined' ? window.localStorage.getItem(TOKEN_KEY) || '' : '');
  const googleClientId = ref(import.meta.env.VITE_GOOGLE_CLIENT_ID || '');
  const localAuthEnabled = ref(false);
  const checking = ref(true);
  const signingIn = ref(false);
  const authError = ref('');

  const setSession = (newToken, newUser) => {
    token.value = newToken;
    user.value = newUser;
    if (typeof window !== 'undefined') {
      if (newToken) {
        window.localStorage.setItem(TOKEN_KEY, newToken);
      } else {
        window.localStorage.removeItem(TOKEN_KEY);
      }
    }
  };

  const fetchConfigAndSession = async () => {
    checking.value = true;
    try {
      const cfgRes = await fetch(`${API_BASE}/v1/auth/google/config`);
      if (cfgRes.ok) {
        const cfg = await cfgRes.json();
        if (cfg?.client_id && !googleClientId.value) {
          googleClientId.value = cfg.client_id;
        }
        localAuthEnabled.value = Boolean(cfg?.local_enabled);
      } else {
        localAuthEnabled.value = false;
      }

      if (token.value) {
        const meRes = await fetch(`${API_BASE}/v1/auth/google/me`, {
          headers: { Authorization: `Bearer ${token.value}` },
        });
        if (meRes.ok) {
          const meData = await meRes.json();
          user.value = meData.user || null;
        } else {
          setSession('', null);
        }
      }
    } catch {
      // Keep current state silently
    } finally {
      checking.value = false;
    }
  };

  const signInWithGoogleCredential = async (idToken) => {
    signingIn.value = true;
    authError.value = '';
    try {
      const res = await fetch(`${API_BASE}/v1/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_token: idToken }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Gagal login Google (HTTP ${res.status})`);
      }
      setSession(data.token, data.user);
      return data.user;
    } catch (err) {
      authError.value = err.message || 'Gagal verifikasi login Google.';
      throw err;
    } finally {
      signingIn.value = false;
    }
  };

  const localAuthRequest = async (endpoint, body, fallbackError) => {
    signingIn.value = true;
    authError.value = '';
    try {
      const res = await fetch(`${API_BASE}/v1/auth/local/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `${fallbackError} (HTTP ${res.status})`);
      }
      setSession(data.token, data.user);
      return data.user;
    } catch (err) {
      authError.value = err.message || fallbackError;
      throw err;
    } finally {
      signingIn.value = false;
    }
  };

  const registerLocal = (name, email, password) =>
    localAuthRequest('register', { name, email, password }, 'Gagal mendaftar akun lokal.');

  const loginLocal = (email, password) =>
    localAuthRequest('login', { email, password }, 'Gagal login akun lokal.');

  const logout = async () => {
    const current = token.value;
    setSession('', null);
    if (current) {
      fetch(`${API_BASE}/v1/auth/google/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${current}` },
      }).catch(() => {});
    }
  };

  const updateProfileName = async (name) => {
    if (!token.value) throw new Error('Sesi tidak valid.');
    const res = await fetch(`${API_BASE}/v1/playground/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.value}`,
      },
      body: JSON.stringify({ name }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Gagal memperbarui nama (HTTP ${res.status})`);
    }
    if (data.user) user.value = data.user;
    return data.user;
  };

  const uploadProfileAvatar = async (file) => {
    if (!token.value) throw new Error('Sesi tidak valid.');
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(`${API_BASE}/v1/playground/profile/avatar`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token.value}` },
      body: fd,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Gagal mengunggah foto profil (HTTP ${res.status})`);
    }
    if (data.user) user.value = data.user;
    return data.user;
  };

  const updatePrivacySettings = async (emailVisibility) => {
    if (!token.value) throw new Error('Sesi tidak valid.');
    const res = await fetch(`${API_BASE}/v1/playground/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.value}`,
      },
      body: JSON.stringify({ email_visibility: emailVisibility }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Gagal memperbarui privasi email (HTTP ${res.status})`);
    }
    if (data.user) user.value = data.user;
    return data.user;
  };

  const closeAccount = async () => {
    if (!token.value) throw new Error('Sesi tidak valid.');
    const res = await fetch(`${API_BASE}/v1/playground/account`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token.value}` },
    });
    if (!res.ok && res.status !== 204) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || `Gagal menutup akun (HTTP ${res.status})`);
    }
    setSession('', null);
  };

  return {
    user,
    token,
    googleClientId,
    localAuthEnabled,
    checking,
    signingIn,
    authError,
    fetchConfigAndSession,
    signInWithGoogleCredential,
    registerLocal,
    loginLocal,
    updateProfileName,
    uploadProfileAvatar,
    updatePrivacySettings,
    closeAccount,
    logout,
  };
});
