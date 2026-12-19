<template>
  <div
    class="fixed inset-x-0 bottom-0 top-[var(--header-height)] z-[110] flex items-start justify-center overflow-y-auto bg-black/75 px-2 py-3 sm:inset-0 sm:items-center sm:px-4"
    @click.self="inbox.closeInbox()"
  >
    <div
      class="pg-card flex h-[calc(100dvh-var(--header-height)-1.5rem)] w-full max-w-4xl flex-col overflow-hidden sm:h-[min(82dvh,680px)]"
    >
      <div
        class="flex items-center justify-between gap-2 px-4 py-3"
        style="border-bottom: 1px solid var(--border-subtle)"
      >
        <div>
          <h2 class="text-base font-extrabold">Inbox</h2>
          <p class="text-[11px]" style="color: var(--text-dim)">Chat pribadi khusus teman mutual</p>
        </div>
        <button type="button" class="btn btn-outline btn-sm" @click="inbox.closeInbox()">✕</button>
      </div>

      <div class="flex min-h-0 flex-1">
        <aside
          class="w-full shrink-0 sm:w-72"
          :class="inbox.activeConversationId ? 'hidden sm:block' : 'block'"
          style="border-right: 1px solid var(--border-subtle)"
        >
          <PlaygroundInboxConversationList :inbox="inbox" />
        </aside>
        <section
          class="min-w-0 flex-1"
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
import PlaygroundInboxConversationList from './PlaygroundInboxConversationList.vue';
import PlaygroundInboxThread from './PlaygroundInboxThread.vue';
import PlaygroundInboxViewOnceModal from './PlaygroundInboxViewOnceModal.vue';

defineProps({
  inbox: { type: Object, required: true },
});
</script>
