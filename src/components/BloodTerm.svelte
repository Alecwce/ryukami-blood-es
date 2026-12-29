<script lang="ts">
import { BookOpen } from '@lucide/svelte';
import { GLOSSARY_BY_ID } from '../lib/glossaryData';

interface Props {
  id: string;
  label?: string;
}

const { id, label }: Props = $props();
const item = $derived(GLOSSARY_BY_ID[id]);
const uid = $derived(`term-pop-${id}-${Math.random().toString(36).slice(2, 7)}`);

function openFull(): void {
  window.dispatchEvent(new CustomEvent('open-blood-term', { detail: { id } }));
}
</script>

{#if item}
  <button
    type="button"
    popovertarget={uid}
    class="inline-flex items-baseline gap-1 cursor-pointer border-b-2 border-dotted border-[var(--laguna)] font-mono text-[0.92em] font-semibold text-[var(--laguna)] hover:text-[var(--inti)] hover:border-[var(--inti)] transition-colors"
    aria-label={`Explicar concepto ${item.term}`}
  >
    <span>{label ?? item.term}</span>
    <span class="text-[0.72em] text-[var(--inti)]" aria-hidden="true">?</span>
  </button>

  <div
    id={uid}
    popover="auto"
    class="blood-popover border-2 border-[var(--inti)] bg-[var(--surface)] p-4 text-left text-[var(--ink)] shadow-2xl"
  >
    <p class="font-pixel text-xs text-[var(--inti)]">{item.term}</p>
    <p class="mt-1.5 text-xs font-semibold text-[var(--ink)]">{item.short}</p>
    <p class="mt-1.5 text-xs leading-relaxed text-[var(--sub)]">{item.detail}</p>
    <p class="mt-2 border-l-2 border-[var(--laguna)] pl-2 font-mono text-[11px] text-[var(--laguna)]">
      {item.equivalent}
    </p>
    <div class="mt-3 flex flex-wrap gap-2">
      <button
        type="button"
        popovertarget={uid}
        popovertargetaction="hide"
        onclick={openFull}
        class="inline-flex min-h-8 cursor-pointer items-center gap-1.5 border border-[var(--inti)] bg-[var(--elevated)] px-2.5 font-mono text-[11px] font-semibold text-[var(--inti)] hover:bg-[var(--inti-fill)] hover:text-[#14121f]"
      >
        <BookOpen size={12} /> Abrir en glosario
      </button>
    </div>
  </div>
{/if}

<style>
  .blood-popover {
    width: min(92vw, 360px);
    inset: auto;
    margin: auto;
  }
  .blood-popover::backdrop {
    background-color: rgba(5, 4, 12, 0.35);
  }
</style>
