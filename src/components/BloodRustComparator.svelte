<script lang="ts">
import { Check, Copy } from '@lucide/svelte';
import { COMPARE_TABS } from '../lib/courseData';

interface Props {
  highlighted?: Record<string, { bloodHtml: string; rustHtml: string }>;
}

const { highlighted = {} }: Props = $props();
let activeId = $state(COMPARE_TABS[0].id);
let copiedSide = $state<'blood' | 'rust' | null>(null);
let tabRefs = $state<Record<string, HTMLButtonElement | null>>({});

const active = $derived(COMPARE_TABS.find((tab) => tab.id === activeId) ?? COMPARE_TABS[0]);
const activeHtml = $derived(highlighted[active.id]);

function selectByIndex(idx: number): void {
  const normalized = (idx + COMPARE_TABS.length) % COMPARE_TABS.length;
  const target = COMPARE_TABS[normalized];
  activeId = target.id;
  tabRefs[target.id]?.focus();
}

function onTabKeydown(e: KeyboardEvent, idx: number): void {
  if (e.key === 'ArrowRight') {
    e.preventDefault();
    selectByIndex(idx + 1);
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    selectByIndex(idx - 1);
  } else if (e.key === 'Home') {
    e.preventDefault();
    selectByIndex(0);
  } else if (e.key === 'End') {
    e.preventDefault();
    selectByIndex(COMPARE_TABS.length - 1);
  }
}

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
    {#each COMPARE_TABS as tab, idx}
      {@const selected = activeId === tab.id}
      <button
        type="button"
        role="tab"
        id={`tab-${tab.id}`}
        aria-selected={selected}
        aria-controls={`panel-${tab.id}`}
        tabindex={selected ? 0 : -1}
        bind:this={tabRefs[tab.id]}
        onclick={() => (activeId = tab.id)}
        onkeydown={(e) => onTabKeydown(e, idx)}
        class={`cursor-pointer min-h-11 border-r border-[var(--line)] px-4 py-3 font-mono text-xs font-semibold transition-colors ${
          selected
            ? 'bg-[var(--surface)] text-[var(--inti)] border-b-2 border-b-[var(--inti)]'
            : 'text-[var(--sub)] hover:text-[var(--ink)]'
        }`}
      >
        {tab.label}
      </button>
    {/each}
  </div>

  <div
    role="tabpanel"
    id={`panel-${active.id}`}
    aria-labelledby={`tab-${active.id}`}
    tabindex="0"
  >
    <div class="grid grid-cols-1 lg:grid-cols-2 divide-y-2 lg:divide-y-0 lg:divide-x-2 divide-[var(--line-strong)]">
      <div class="p-4 sm:p-5 bg-[#0d1117]">
        <div class="mb-3 flex items-center justify-between gap-2">
          <span class="font-pixel text-[11px] text-[#ff5263]">{active.bloodTitle}</span>
          <button
            type="button"
            onclick={() => copyCode(active.bloodCode, 'blood')}
            class="inline-flex min-h-9 cursor-pointer items-center gap-1.5 border border-white/20 bg-white/5 px-3 font-mono text-xs text-[#f5f1e6] hover:border-[#f4c430]"
          >
            {#if copiedSide === 'blood'}
              <Check size={13} class="text-[#34d399]" /> Copiado
            {:else}
              <Copy size={13} /> Copiar
            {/if}
          </button>
        </div>
        {#if activeHtml?.bloodHtml}
          <div class="shiki-box overflow-x-auto">{@html activeHtml.bloodHtml}</div>
        {:else}
          <pre class="overflow-x-auto font-mono text-xs leading-relaxed text-[#f5f1e6]"><code>{active.bloodCode}</code></pre>
        {/if}
      </div>

      <div class="p-4 sm:p-5 bg-[#0d1117]">
        <div class="mb-3 flex items-center justify-between gap-2">
          <span class="font-pixel text-[11px] text-[#22d3ee]">{active.rustTitle}</span>
          <button
            type="button"
            onclick={() => copyCode(active.rustCode, 'rust')}
            class="inline-flex min-h-9 cursor-pointer items-center gap-1.5 border border-white/20 bg-white/5 px-3 font-mono text-xs text-[#f5f1e6] hover:border-[#22d3ee]"
          >
            {#if copiedSide === 'rust'}
              <Check size={13} class="text-[#34d399]" /> Copiado
            {:else}
              <Copy size={13} /> Copiar
            {/if}
          </button>
        </div>
        {#if activeHtml?.rustHtml}
          <div class="shiki-box overflow-x-auto">{@html activeHtml.rustHtml}</div>
        {:else}
          <pre class="overflow-x-auto font-mono text-xs leading-relaxed text-[#f5f1e6]"><code>{active.rustCode}</code></pre>
        {/if}
      </div>
    </div>

    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t-2 border-[var(--line-strong)] bg-[var(--elevated)] px-5 py-3.5">
      <p class="text-sm text-[var(--sub)]">{active.note}</p>
      <span class="badge-pixel badge-ok shrink-0">{active.verified}</span>
    </div>
  </div>
</div>
