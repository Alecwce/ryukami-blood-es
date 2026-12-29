<script lang="ts">
import { ArrowRight, BookMarked, X } from '@lucide/svelte';
import { GLOSSARY_BY_ID, GLOSSARY_TERMS } from '../lib/glossaryData';

let dialogEl = $state<HTMLDialogElement | null>(null);
let selectedId = $state(GLOSSARY_TERMS[0].id);
let filter = $state('');

const active = $derived(GLOSSARY_BY_ID[selectedId] ?? GLOSSARY_TERMS[0]);
const visibleTerms = $derived(
  filter.trim()
    ? GLOSSARY_TERMS.filter((t) =>
        `${t.term} ${t.short} ${t.equivalent}`.toLowerCase().includes(filter.trim().toLowerCase()),
      )
    : GLOSSARY_TERMS,
);

function openGlossary(id?: string): void {
  if (id && GLOSSARY_BY_ID[id]) {
    selectedId = id;
  }
  dialogEl?.showModal();
}

function closeGlossary(): void {
  dialogEl?.close();
}

function onBackdropClick(e: MouseEvent): void {
  if (e.target === dialogEl) closeGlossary();
}

function onDialogKeydown(e: KeyboardEvent): void {
  if (e.key === 'Escape') {
    e.preventDefault();
    closeGlossary();
  }
}

$effect(() => {
  const onOpen = (ev: Event) => {
    const custom = ev as CustomEvent<{ id?: string }>;
    openGlossary(custom.detail?.id);
  };
  window.addEventListener('open-blood-term', onOpen);
  return () => window.removeEventListener('open-blood-term', onOpen);
});
</script>

<button
  type="button"
  onclick={() => openGlossary()}
  aria-label="Abrir glosario interactivo de Blood"
  class="inline-flex h-9 items-center gap-1.5 border-2 border-[var(--line-strong)] bg-[var(--surface)] px-2.5 font-mono text-xs font-semibold text-[var(--sub)] transition-colors hover:border-[var(--laguna)] hover:text-[var(--laguna)] cursor-pointer"
>
  <BookMarked size={14} />
  <span class="hidden lg:inline">Glosario</span>
</button>

<dialog
  bind:this={dialogEl}
  class="glossary-dialog"
  aria-label="Glosario interactivo de Blood 0.0.25"
  onclick={onBackdropClick}
  onkeydown={onDialogKeydown}
  {...({ closedby: 'any' } as Record<string, string>)}
>
  <div class="flex items-center justify-between gap-3 border-b-2 border-[var(--line-strong)] bg-[var(--elevated)] px-5 py-3.5">
    <div class="flex items-center gap-2">
      <BookMarked size={16} class="text-[var(--inti)]" />
      <span class="font-pixel text-xs text-[var(--inti)]">GLOSARIO INTERACTIVO · BLOOD v0.0.25</span>
    </div>
    <button
      type="button"
      onclick={closeGlossary}
      aria-label="Cerrar glosario"
      class="inline-flex h-9 w-9 cursor-pointer items-center justify-center border-2 border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--blood)]"
    >
      <X size={16} />
    </button>
  </div>

  <div class="grid grid-cols-1 md:grid-cols-12 max-h-[72dvh] overflow-y-auto">
    <div class="md:col-span-5 border-b-2 md:border-b-0 md:border-r-2 border-[var(--line-strong)] p-4 space-y-3 bg-[var(--bg)]">
      <input
        type="text"
        bind:value={filter}
        placeholder="Filtrar: view str, MemFs, catch..."
        class="w-full border-2 border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--laguna)] focus:outline-none"
      />
      <div class="flex flex-wrap md:flex-col gap-1.5 max-h-[260px] md:max-h-[420px] overflow-y-auto pr-1">
        {#each visibleTerms as item}
          <button
            type="button"
            onclick={() => (selectedId = item.id)}
            aria-pressed={selectedId === item.id}
            class={`cursor-pointer border px-3 py-2 text-left transition-colors ${
              selectedId === item.id
                ? 'border-[var(--inti)] bg-[var(--elevated)] text-[var(--inti)]'
                : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--laguna)]'
            }`}
          >
            <span class="block font-mono text-xs font-semibold">{item.term}</span>
            <span class="hidden md:block mt-0.5 text-[11px] text-[var(--sub)] leading-snug">{item.short}</span>
          </button>
        {/each}
      </div>
    </div>

    <div class="md:col-span-7 p-5 space-y-4 bg-[var(--surface)]">
      <div>
        <span class="badge-pixel badge-laguna font-mono text-[11px]">Concepto clave</span>
        <h3 class="mt-2 font-pixel text-lg text-[var(--ink)]">{active.term}</h3>
        <p class="mt-1 text-sm font-semibold text-[var(--inti)]">{active.short}</p>
      </div>

      <p class="text-sm leading-relaxed text-[var(--sub)]">{active.detail}</p>

      <pre class="overflow-x-auto border-2 border-[var(--line-strong)] bg-[#0d1117] p-3.5 font-mono text-xs leading-relaxed text-[#f5f1e6]"><code>{active.bloodSnippet}</code></pre>

      <div class="border-l-4 border-[var(--laguna)] bg-[var(--elevated)] px-3.5 py-2.5 font-mono text-xs text-[var(--ink)]">
        <span class="block text-[10px] uppercase tracking-wider text-[var(--laguna)] mb-0.5">Equivalente mental</span>
        {active.equivalent}
      </div>

      <a
        href={`/clases/${active.lessonSlug}/`}
        onclick={closeGlossary}
        class="btn-blood min-h-10"
      >
        <span>Ver en {active.lessonSlug.replace('-', ' ')}</span>
        <ArrowRight size={14} />
      </a>
    </div>
  </div>
</dialog>

<style>
  dialog.glossary-dialog {
    margin: 7vh auto auto;
    width: min(95vw, 820px);
    max-height: 86dvh;
    background-color: var(--surface);
    color: var(--ink);
    border: 2px solid var(--inti);
    padding: 0;
    box-shadow: 0 24px 80px rgba(0, 0, 0, 0.62);
  }

  dialog.glossary-dialog::backdrop {
    background-color: rgba(5, 4, 12, 0.78);
    backdrop-filter: blur(6px);
  }
</style>
