<script lang="ts">
import { Check, Copy } from '@lucide/svelte';
import { COMPARE_TABS } from '../lib/courseData';

let activeId = $state(COMPARE_TABS[0].id);
let copiedSide = $state<'blood' | 'rust' | null>(null);

const active = $derived(COMPARE_TABS.find((tab) => tab.id === activeId) ?? COMPARE_TABS[0]);

async function copyCode(text: string, side: 'blood' | 'rust'): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    copiedSide = side;
    setTimeout(() => {
      if (copiedSide === side) copiedSide = null;
    }, 2000);
  } catch {
    copiedSide = null;
  }
}
</script>

<div class="pixel-panel">
  <div
    class="flex flex-wrap border-b-2 border-[var(--line-strong)] bg-[var(--elevated)]"
    role="tablist"
    aria-label="Comparativa Blood vs Rust"
  >
    {#each COMPARE_TABS as tab}
      <button
        type="button"
        role="tab"
        aria-selected={activeId === tab.id}
        onclick={() => (activeId = tab.id)}
        class={`cursor-pointer border-r border-[var(--line)] px-4 py-3 font-mono text-xs font-semibold transition-colors ${
          activeId === tab.id
            ? 'bg-[var(--surface)] text-[var(--inti)] border-b-2 border-b-[var(--inti)]'
            : 'text-[var(--sub)] hover:text-[var(--ink)]'
        }`}
      >
        {tab.label}
      </button>
    {/each}
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-2 divide-y-2 lg:divide-y-0 lg:divide-x-2 divide-[var(--line-strong)]">
    <div class="p-4 sm:p-5 bg-[#0d0a15]">
      <div class="mb-3 flex items-center justify-between gap-2">
        <span class="font-pixel text-[11px] text-[#ff5263]">{active.bloodTitle}</span>
        <button
          type="button"
          onclick={() => copyCode(active.bloodCode, 'blood')}
          class="inline-flex cursor-pointer items-center gap-1.5 border border-white/20 bg-white/5 px-2 py-1 font-mono text-[11px] text-[#f5f1e6] hover:border-[#f4c430]"
        >
          {#if copiedSide === 'blood'}
            <Check size={12} class="text-[#34d399]" /> Copiado
          {:else}
            <Copy size={12} /> Copiar
          {/if}
        </button>
      </div>
      <pre class="overflow-x-auto font-mono text-xs leading-relaxed text-[#f5f1e6]"><code>{active.bloodCode}</code></pre>
    </div>

    <div class="p-4 sm:p-5 bg-[#0b1019]">
      <div class="mb-3 flex items-center justify-between gap-2">
        <span class="font-pixel text-[11px] text-[#22d3ee]">{active.rustTitle}</span>
        <button
          type="button"
          onclick={() => copyCode(active.rustCode, 'rust')}
          class="inline-flex cursor-pointer items-center gap-1.5 border border-white/20 bg-white/5 px-2 py-1 font-mono text-[11px] text-[#f5f1e6] hover:border-[#22d3ee]"
        >
          {#if copiedSide === 'rust'}
            <Check size={12} class="text-[#34d399]" /> Copiado
          {:else}
            <Copy size={12} /> Copiar
          {/if}
        </button>
      </div>
      <pre class="overflow-x-auto font-mono text-xs leading-relaxed text-[#f5f1e6]"><code>{active.rustCode}</code></pre>
    </div>
  </div>

  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t-2 border-[var(--line-strong)] bg-[var(--elevated)] px-5 py-3.5">
    <p class="text-sm text-[var(--sub)]">{active.note}</p>
    <span class="badge-pixel badge-ok shrink-0">{active.verified}</span>
  </div>
</div>
