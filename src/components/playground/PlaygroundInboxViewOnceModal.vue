<template>
  <div
    v-if="inbox.viewOnce.open"
    class="fixed inset-0 z-[130] flex items-center justify-center bg-black/90 p-4"
    @click.self="inbox.closeViewOnce()"
  >
    <div class="pg-card w-full max-w-lg space-y-3 p-4">
      <div class="flex items-center justify-between gap-2">
        <p class="text-sm font-bold">Foto Sekali Lihat</p>
        <button type="button" class="btn btn-outline btn-sm" @click="inbox.closeViewOnce()">
          Tutup
        </button>
      </div>
      <p v-if="inbox.viewOnce.loading" class="py-10 text-center text-xs" style="color: var(--text-muted)">
        Membuka foto...
      </p>
      <p v-else-if="inbox.viewOnce.error" class="py-10 text-center text-xs text-rose-400">
        {{ inbox.viewOnce.error }}
      </p>
      <img
        v-else-if="inbox.viewOnce.url"
        :src="inbox.viewOnce.url"
        alt="Foto sekali lihat"
        class="max-h-[70vh] w-full rounded-xl object-contain"
        draggable="false"
      />
      <p class="text-center text-[11px]" style="color: var(--text-dim)">
        Foto ini hanya bisa dibuka satu kali dan akan dihapus setelah ditutup.
      </p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  inbox: { type: Object, required: true },
});
</script>
