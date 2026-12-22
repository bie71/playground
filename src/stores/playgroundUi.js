import { defineStore } from 'pinia';
import { ref } from 'vue';

export const usePlaygroundUiStore = defineStore('playgroundUi', () => {
  const activeView = ref('beranda');
  const requestState = ref(null);

  const setView = (view) => {
    activeView.value = view;
  };

  const request = (type, payload = null) => {
    requestState.value = { type, payload, ts: Date.now() };
  };

  const clearRequest = () => {
    requestState.value = null;
  };

  return { activeView, setView, requestState, request, clearRequest };
});
