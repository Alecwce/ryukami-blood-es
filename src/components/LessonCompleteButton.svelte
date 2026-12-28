<script lang="ts">
import { Check, Square } from '@lucide/svelte';

interface Props {
  slug: string;
}

const { slug }: Props = $props();
const STORAGE_KEY = 'blood-es-progress';
let completed = $state(false);

function readList(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

$effect(() => {
  completed = readList().includes(slug);
});

function toggle(): void {
  const list = readList();
  const next = list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug];
  completed = next.includes(slug);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage block
  }
  window.dispatchEvent(new CustomEvent('blood-progress-updated'));
}
</script>

<button
  type="button"
  onclick={toggle}
  aria-pressed={completed}
  class={`inline-flex cursor-pointer items-center gap-2 border-2 px-4 py-2.5 font-pixel text-xs transition-colors ${
    completed
      ? 'border-[#8a5a00] bg-[#f4c430] text-[#14121f]'
      : 'border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--inti)]'
  }`}
>
  {#if completed}
    <Check size={15} />
    <span>Clase completada</span>
  {:else}
    <Square size={15} />
    <span>Marcar clase completada</span>
  {/if}
</button>
