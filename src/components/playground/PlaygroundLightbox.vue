<template>
  <div
    class="fixed inset-0 z-[140] flex items-center justify-center bg-black/90 p-0 sm:p-4"
    role="dialog"
    aria-modal="true"
    @click.self="$emit('close')"
  >
    <button
      type="button"
      class="btn btn-outline btn-sm fixed right-3 top-3 z-10 text-white"
      style="top: max(0.75rem, env(safe-area-inset-top)); right: max(0.75rem, env(safe-area-inset-right))"
      @click="$emit('close')"
    >
      ✕ Tutup
    </button>
    <img
      :src="url"
      alt="Preview penuh"
      class="max-h-[100dvh] max-w-full object-contain sm:max-h-[90dvh] sm:rounded-xl"
      @click="$event.stopPropagation()"
    />
  </div>
</template>

<script setup>
defineProps({
  url: { type: String, required: true },
});
defineEmits(['close']);
</script>
