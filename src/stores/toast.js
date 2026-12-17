import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useToastStore = defineStore('toast', () => {
  const visible = ref(false);
  const message = ref('');
  let timer = null;

  const showToast = (msg, duration = 3500) => {
    message.value = msg;
    visible.value = true;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      visible.value = false;
    }, duration);
  };

  const hideToast = () => {
    visible.value = false;
    if (timer) clearTimeout(timer);
  };

  return { visible, message, showToast, hideToast };
});
