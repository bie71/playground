import { reactive, ref } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useToastStore } from '../stores/toast';
import { API_BASE } from '../stores/siteNav';
import { authHeaders } from '../utils/playground';

const WORD_LEN = 5;
const MAX_GUESSES = 6;

export const usePlaygroundWordle = () => {
  const auth = useAuthStore();
  const toast = useToastStore();

  const open = ref(false);
  const loading = ref(false);
  const submitting = ref(false);
  const error = ref('');
  const day = ref('');
  const guesses = ref([]);
  const won = ref(false);
  const solved = ref(false);
  const answer = ref('');
  const clue = ref('');
  const winnersToday = ref(0);
  const shareText = ref('');
  const draft = ref('');

  const load = async () => {
    if (!auth.user || !auth.token || loading.value) return;
    loading.value = true;
    error.value = '';
    try {
      const res = await fetch(`${API_BASE}/v1/playground/wordle`, {
        headers: authHeaders(auth.token),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      apply(res, await res.json());
    } catch {
      error.value = 'Gagal memuat Wordle harian.';
    } finally {
      loading.value = false;
    }
  };

  const apply = (res, data) => {
    day.value = data.day || '';
    guesses.value = data.guesses || [];
    won.value = Boolean(data.won);
    solved.value = Boolean(data.solved);
    answer.value = data.answer || '';
    clue.value = data.clue || '';
    winnersToday.value = data.winners_today || 0;
    shareText.value = data.share_text || '';
  };

  const submit = async () => {
    const guess = draft.value.trim().toLowerCase();
    if (!guess || submitting.value) return;
    if (guess.length !== WORD_LEN) {
      error.value = `Tebakan harus ${WORD_LEN} huruf.`;
      return;
    }
    submitting.value = true;
    error.value = '';
    try {
      const res = await fetch(`${API_BASE}/v1/playground/wordle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders(auth.token) },
        body: JSON.stringify({ guess }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      guesses.value = [...guesses.value, { guess, tiles: data.tiles }];
      won.value = Boolean(data.won);
      solved.value = Boolean(data.solved);
      answer.value = data.answer || '';
      clue.value = data.clue || '';
      winnersToday.value = data.winners_today || 0;
      shareText.value = data.share_text || '';
      draft.value = '';
    } catch (err) {
      error.value = err.message || 'Gagal mengirim tebakan.';
    } finally {
      submitting.value = false;
    }
  };

  const share = async () => {
    if (!shareText.value) return;
    const text = shareText.value;
    try {
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }
    } catch {
      // user cancelled or unsupported — fall through to clipboard
    }
    try {
      await navigator.clipboard.writeText(text);
      toast.showToast('Hasil disalin ke clipboard!');
    } catch {
      toast.showToast('Tidak bisa menyalin. Coba manual.');
    }
  };

  const reset = () => {
    open.value = false;
    loading.value = false;
    submitting.value = false;
    error.value = '';
    day.value = '';
    guesses.value = [];
    won.value = false;
    solved.value = false;
    answer.value = '';
    clue.value = '';
    winnersToday.value = 0;
    shareText.value = '';
    draft.value = '';
  };

  return {
    open,
    loading,
    submitting,
    error,
    day,
    guesses,
    won,
    solved,
    answer,
    clue,
    winnersToday,
    shareText,
    draft,
    WORD_LEN,
    MAX_GUESSES,
    load,
    submit,
    share,
    reset,
  };
};
