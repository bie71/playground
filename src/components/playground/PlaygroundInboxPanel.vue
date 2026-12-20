<template>
  <div
    ref="overlayRef"
    class="fixed inset-0 z-[110] flex items-stretch justify-center bg-black/75 p-0 sm:items-center sm:p-4"
    :style="overlayStyle"
    @click.self="inbox.closeInbox()"
  >
    <div
      class="pg-card pg-inbox-card flex h-full min-h-0 w-full max-w-4xl flex-col overflow-hidden sm:h-[min(82dvh,680px)]"
    >
      <div
        class="flex shrink-0 items-center justify-between gap-2 px-4 py-3"
        style="border-bottom: 1px solid var(--border-subtle); padding-top: max(0.75rem, env(safe-area-inset-top))"
      >
        <div>
          <h2 class="text-base font-extrabold">Inbox</h2>
          <p class="text-[11px]" style="color: var(--text-dim)">Chat pribadi khusus teman mutual</p>
        </div>
        <button type="button" class="btn btn-outline btn-sm" aria-label="Tutup inbox" @click="inbox.closeInbox()">✕</button>
      </div>

      <div class="flex min-h-0 flex-1">
        <aside
          class="min-h-0 w-full shrink-0 sm:w-72"
          :class="inbox.activeConversationId ? 'hidden sm:block' : 'block'"
          style="border-right: 1px solid var(--border-subtle)"
        >
          <PlaygroundInboxConversationList :inbox="inbox" />
        </aside>
        <section
          class="min-h-0 min-w-0 flex-1"
          :class="inbox.activeConversationId ? 'flex' : 'hidden sm:flex'"
        >
          <PlaygroundInboxThread :inbox="inbox" />
        </section>
      </div>
    </div>

    <PlaygroundInboxViewOnceModal :inbox="inbox" />
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue';
import PlaygroundInboxConversationList from './PlaygroundInboxConversationList.vue';
import PlaygroundInboxThread from './PlaygroundInboxThread.vue';
import PlaygroundInboxViewOnceModal from './PlaygroundInboxViewOnceModal.vue';

defineProps({
  inbox: { type: Object, required: true },
});

const overlayRef = ref(null);
const overlayStyle = ref({});

const isMobile = () => window.matchMedia('(max-width: 639px)').matches;

const syncViewport = () => {
  if (!isMobile()) {
    overlayStyle.value = {};
    return;
  }
  const vv = window.visualViewport;
  if (!vv) {
    overlayStyle.value = {};
    return;
  }
  overlayStyle.value = {
    top: `${Math.round(vv.offsetTop)}px`,
    left: `${Math.round(vv.offsetLeft)}px`,
    width: `${Math.round(vv.width)}px`,
    height: `${Math.round(vv.height)}px`,
    bottom: 'auto',
    right: 'auto',
  };
};

onMounted(() => {
  syncViewport();
  window.addEventListener('resize', syncViewport);
  window.addEventListener('orientationchange', syncViewport);
  window.visualViewport?.addEventListener('resize', syncViewport);
  window.visualViewport?.addEventListener('scroll', syncViewport);
});

onUnmounted(() => {
  window.removeEventListener('resize', syncViewport);
  window.removeEventListener('orientationchange', syncViewport);
  window.visualViewport?.removeEventListener('resize', syncViewport);
  window.visualViewport?.removeEventListener('scroll', syncViewport);
});
</script>
