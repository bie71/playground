<template>
  <div v-if="toast.visible" class="toast" role="status" aria-live="polite">
    <span>{{ toast.message }}</span>
    <button
      type="button"
      class="text-xs opacity-70 hover:opacity-100"
      aria-label="Tutup notifikasi"
      @click="toast.hideToast"
    >
      ✕
    </button>
  </div>
</template>

<script setup>
import { useToastStore } from '../stores/toast';
const toast = useToastStore();
</script>
