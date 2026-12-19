<template>
  <div
    class="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4"
    @click.self="$emit('close')"
  >
    <button
      type="button"
      class="btn btn-outline btn-sm fixed right-5 top-5 text-white"
      @click="$emit('close')"
    >
      ✕ Tutup
    </button>
    <img :src="url" alt="Preview penuh" class="max-h-[90vh] max-w-full rounded-xl object-contain" />
  </div>
</template>

<script setup>
defineProps({
  url: { type: String, required: true },
});
defineEmits(['close']);
</script>
