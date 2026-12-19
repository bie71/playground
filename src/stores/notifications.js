import { computed, ref } from 'vue';
import { defineStore } from 'pinia';

const SOUND_KEY = 'idebox_playground_notif_sound';
const MAX_ITEMS = 80;

export const useNotificationStore = defineStore('notifications', () => {
  const items = ref([]);
  const inboxUnread = ref(0);
  const soundEnabled = ref(
    typeof window === 'undefined' ? true : window.localStorage.getItem(SOUND_KEY) !== 'off',
  );

  const unreadCount = computed(() => items.value.filter((item) => !item.read).length);

  let audioCtx = null;
  let pendingSound = false;

  const ensureAudioContext = () => {
    if (typeof window === 'undefined') return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    return audioCtx;
  };

  const scheduleChime = (ctx) => {
    const now = ctx.currentTime;
    const notes = [
      { at: now, freq: 880, duration: 0.16 },
      { at: now + 0.11, freq: 1318.51, duration: 0.24 },
    ];
    notes.forEach(({ at, freq, duration }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, at);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.18, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(at);
      osc.stop(at + duration + 0.02);
    });
  };

  const playChime = () => {
    if (!soundEnabled.value) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      pendingSound = true;
      ctx
        .resume()
        .then(() => {
          if (pendingSound && ctx.state === 'running') {
            pendingSound = false;
            scheduleChime(ctx);
          }
        })
        .catch(() => {});
      return;
    }
    scheduleChime(ctx);
  };

  const unlockAudio = () => {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(() => {
          if (pendingSound && ctx.state === 'running') {
            pendingSound = false;
            scheduleChime(ctx);
          }
        })
        .catch(() => {});
    } else if (pendingSound) {
      pendingSound = false;
      if (soundEnabled.value) scheduleChime(ctx);
    }
  };

  const toggleSound = () => {
    soundEnabled.value = !soundEnabled.value;
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(SOUND_KEY, soundEnabled.value ? 'on' : 'off');
    }
    if (soundEnabled.value) {
      pendingSound = false;
      playChime();
    }
  };

  const addNotifications = (entries = []) => {
    const seen = new Set(items.value.map((item) => item.key));
    const added = [];
    for (const entry of entries) {
      const key = entry.key;
      if (!key || seen.has(key)) continue;
      seen.add(key);
      added.push({
        id: key,
        read: false,
        time: new Date().toISOString(),
        body: '',
        actor: null,
        postId: null,
        ...entry,
      });
    }
    if (added.length === 0) return added;
    items.value = [...added, ...items.value].slice(0, MAX_ITEMS);
    playChime();
    return added;
  };

  const markRead = (id) => {
    const found = items.value.find((item) => item.id === id);
    if (found) found.read = true;
  };

  const markAllRead = () => {
    items.value.forEach((item) => {
      item.read = true;
    });
  };

  const setInboxUnread = (count) => {
    inboxUnread.value = Math.max(0, Number(count) || 0);
  };

  const clearNotifications = () => {
    items.value = [];
    inboxUnread.value = 0;
  };

  return {
    items,
    unreadCount,
    inboxUnread,
    soundEnabled,
    addNotifications,
    markRead,
    markAllRead,
    clearNotifications,
    setInboxUnread,
    toggleSound,
    unlockAudio,
  };
});
