<script lang="ts">
import { Search, X } from '@lucide/svelte';

interface PagefindResultData {
  url: string;
  meta: { title?: string };
  excerpt: string;
}

interface PagefindSearchHit {
  data: () => Promise<PagefindResultData>;
}

interface PagefindModule {
  search: (query: string) => Promise<{ results: PagefindSearchHit[] }>;
}

let dialogEl = $state<HTMLDialogElement | null>(null);
let inputEl = $state<HTMLInputElement | null>(null);
let query = $state('');
let results = $state<PagefindResultData[]>([]);
let loading = $state(false);
let unavailable = $state(false);
let pagefindMod: PagefindModule | null = null;

function openModal(): void {
  if (!dialogEl) return;
  dialogEl.showModal();
  queueMicrotask(() => inputEl?.focus());
}

function closeModal(): void {
  dialogEl?.close();
}

function onBackdropClick(e: MouseEvent): void {
  if (e.target === dialogEl) {
    closeModal();
  }
}

function onDialogKeydown(e: KeyboardEvent): void {
  if (e.key === 'Escape') {
    e.preventDefault();
    closeModal();
  }
}

$effect(() => {
  const onKey = (e: KeyboardEvent) => {
    if (
      e.key === '/' &&
      !dialogEl?.open &&
      document.activeElement?.tagName !== 'INPUT' &&
      document.activeElement?.tagName !== 'TEXTAREA'
    ) {
      e.preventDefault();
      openModal();
    }
  };
  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
});

async function runSearch(value: string): Promise<void> {
  query = value;
  const trimmed = value.trim();
  if (!trimmed) {
    results = [];
    unavailable = false;
    return;
  }
  loading = true;
  unavailable = false;
  try {
    if (!pagefindMod) {
      const path = '/pagefind/pagefind.js';
      pagefindMod = (await import(/* @vite-ignore */ path)) as PagefindModule;
    }
    const res = await pagefindMod.search(trimmed);
    const items = await Promise.all(res.results.slice(0, 8).map((hit) => hit.data()));
    results = items;
  } catch {
    unavailable = true;
    results = [];
  } finally {
    loading = false;
  }
}

function stripExcerpt(html: string): string {
  return html.replace(/<[^>]+>/g, '');
}
</script>

<button
  type="button"
  onclick={openModal}
  aria-label="Buscar en el curso"
  class="inline-flex h-9 items-center gap-2 border-2 border-[var(--line-strong)] bg-[var(--surface)] px-3 text-xs font-mono text-[var(--sub)] transition-colors hover:border-[var(--inti)] hover:text-[var(--ink)] cursor-pointer"
>
  <Search size={14} />
  <span class="hidden sm:inline">Buscar</span>
  <kbd class="hidden sm:inline border border-[var(--line-strong)] bg-[var(--elevated)] px-1.5 py-0.5 text-[10px] text-[var(--inti)]">/</kbd>
</button>

<dialog
  bind:this={dialogEl}
  class="search-dialog"
  aria-label="Buscar clases y referencia de Blood"
  onclick={onBackdropClick}
  onkeydown={onDialogKeydown}
  {...({ closedby: 'any' } as Record<string, string>)}
>
  <div class="flex items-center gap-3 border-b-2 border-[var(--line-strong)] bg-[var(--elevated)] px-4 py-3">
    <Search size={16} class="shrink-0 text-[var(--inti)]" />
    <input
      bind:this={inputEl}
      type="search"
      value={query}
      oninput={(e) => runSearch((e.currentTarget as HTMLInputElement).value)}
      placeholder="Buscar: view str, extra_definitions, MemFs..."
      class="search-input w-full bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none"
    />
    <button
      type="button"
      onclick={closeModal}
      aria-label="Cerrar buscador"
      class="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--blood)] cursor-pointer"
    >
      <X size={15} />
    </button>
  </div>

  <div class="max-h-[60dvh] overflow-y-auto p-4">
    {#if loading}
      <p class="font-mono text-xs text-[var(--sub)]">Buscando en el índice Pagefind…</p>
    {:else if unavailable}
      <p class="text-sm text-[var(--sub)]">
        El índice Pagefind se genera al compilar (<code class="font-mono text-[var(--laguna)]">pnpm build</code>). Prueba la vista de producción (<code class="font-mono text-[var(--laguna)]">pnpm preview</code>).
      </p>
    {:else if query.trim() && results.length === 0}
      <p class="text-sm text-[var(--sub)]">Sin resultados para «{query}». Prueba con <code class="font-mono text-[var(--laguna)]">view str</code>, <code class="font-mono text-[var(--laguna)]">Map</code> o <code class="font-mono text-[var(--laguna)]">radar</code>.</p>
    {:else if results.length > 0}
      <ul class="divide-y divide-[var(--line)]">
        {#each results as item}
          <li class="pagefind-ui-result py-3">
            <a
              href={item.url}
              onclick={closeModal}
              class="block group"
            >
              <span class="font-pixel text-xs text-[var(--inti)] group-hover:underline">
                {item.meta.title ?? item.url}
              </span>
              <p class="mt-1 text-xs leading-relaxed text-[var(--sub)]">
                {stripExcerpt(item.excerpt)}
              </p>
            </a>
          </li>
        {/each}
      </ul>
    {:else}
      <p class="text-sm text-[var(--sub)]">
        Escribe cualquier término de las 15 clases o de la referencia de Blood <code class="font-mono text-[var(--inti)]">v0.0.25</code>. Pulsa <kbd class="border border-[var(--line-strong)] bg-[var(--elevated)] px-1.5 py-0.5 text-[11px]">Esc</kbd> para cerrar.
      </p>
    {/if}
  </div>
</dialog>

<style>
  .search-input::-webkit-search-cancel-button,
  .search-input::-webkit-search-decoration {
    -webkit-appearance: none;
    appearance: none;
    display: none;
  }
</style>
