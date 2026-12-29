<script lang="ts">
import { CircleHelp, Lightbulb, RotateCcw } from '@lucide/svelte';

interface Props {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hint?: string;
}

const { prompt, options, correctIndex, explanation, hint }: Props = $props();
let chosen = $state<number | null>(null);
const revealed = $derived(chosen !== null);
const isCorrect = $derived(chosen === correctIndex);
</script>

<div class="my-6 border-2 border-[var(--inti)] bg-[var(--surface)] p-5">
  <div class="flex items-center justify-between gap-2">
    <div class="flex items-center gap-2 font-pixel text-xs text-[var(--inti)]">
      <CircleHelp size={15} />
      <span>Reto de predicción</span>
    </div>
    {#if revealed}
      <button
        type="button"
        onclick={() => (chosen = null)}
        class="inline-flex min-h-8 cursor-pointer items-center gap-1.5 border border-[var(--line-strong)] bg-[var(--bg)] px-2.5 font-mono text-[11px] text-[var(--sub)] hover:border-[var(--inti)] hover:text-[var(--inti)]"
      >
        <RotateCcw size={12} />
        <span>Reiniciar</span>
      </button>
    {/if}
  </div>
  <p class="mt-2.5 text-sm font-medium text-[var(--ink)]">{prompt}</p>

  {#if hint}
    <details class="mt-3 border border-[var(--line-strong)] bg-[var(--elevated)] px-3 py-2 text-xs text-[var(--sub)]">
      <summary class="flex cursor-pointer items-center gap-1.5 font-mono font-semibold text-[var(--laguna)] select-none">
        <Lightbulb size={13} /> Ver pista antes de responder
      </summary>
      <p class="mt-2 leading-relaxed text-[var(--ink)]">{hint}</p>
    </details>
  {/if}

  <div class="mt-4 grid gap-2.5">
    {#each options as option, idx}
      <button
        type="button"
        onclick={() => (chosen = idx)}
        aria-pressed={chosen === idx}
        class={`cursor-pointer min-h-11 border-2 px-3.5 py-2.5 text-left text-sm transition-colors ${
          chosen === null
            ? 'border-[var(--line-strong)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--laguna)]'
            : idx === correctIndex
              ? 'border-[var(--ok)] bg-[color-mix(in_srgb,var(--ok)_16%,transparent)] text-[var(--ink)]'
              : chosen === idx
                ? 'border-[var(--blood)] bg-[color-mix(in_srgb,var(--blood)_16%,transparent)] text-[var(--ink)]'
                : 'border-[var(--line)] bg-[var(--bg)] text-[var(--sub)]'
        }`}
      >
        <span class="font-mono text-xs text-[var(--inti)] mr-2">{String.fromCharCode(65 + idx)}.</span>
        {option}
      </button>
    {/each}
  </div>

  {#if revealed}
    <div aria-live="polite" class="mt-4 border-t border-[var(--line)] pt-3 text-sm leading-relaxed text-[var(--sub)]">
      <strong class={isCorrect ? 'text-[var(--ok)]' : 'text-[var(--blood)]'}>
        {isCorrect ? 'Predicción correcta:' : 'Ojo con este caso:'}
      </strong>
      {' '}{explanation}
    </div>
  {/if}
</div>
