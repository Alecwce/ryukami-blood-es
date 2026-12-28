<script lang="ts">
import { Play, RotateCcw, Sparkles } from '@lucide/svelte';

interface BloodWasmExports {
  memory: WebAssembly.Memory;
  __wasm_call_ctors?: () => void;
  blood_alloc: (size: number, align: number) => number;
  blood_free: (ptr: number, size: number) => void;
  extra_definitions: (copies: bigint) => bigint;
  analizar_csv: (inPtr: number, inLen: number, outPtr: number, outCap: number) => number;
}

const PRESETS = [
  {
    id: 'base',
    label: 'Inventario base',
    csv: 'id,origen\nreview,global\ndeploy,proyecto\nreview,proyecto\nformat,global\ndeploy,equipo\nreview,equipo\n',
  },
  {
    id: 'clean',
    label: 'Sin conflictos',
    csv: 'id,origen\nlint,global\ntest,proyecto\ndeploy,equipo\n',
  },
  {
    id: 'multi',
    label: 'Multi-agente',
    csv: 'id,origen\nreview,opencode\nreview,claude\nreview,codex\nsearch,opencode\nsearch,antigravity\nfmt,equipo\n',
  },
];

let csvText = $state(PRESETS[0].csv);
let output = $state('Cargando módulo WebAssembly…');
let engine = $state<'loading' | 'wasm' | 'js'>('loading');
let wasmBytes = $state(0);
let elapsedMs = $state(0);
let wasmExports: BloodWasmExports | null = null;

function fallbackAnalyze(texto: string): string {
  const counts = new Map<string, number>();
  const lines = texto.split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(',');
    if (parts.length !== 2) continue;
    const id = parts[0].trim();
    const origen = parts[1].trim();
    if (!id || !origen) continue;
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  const ids = [...counts.keys()].sort();
  let res = '';
  for (const id of ids) {
    const n = counts.get(id) ?? 0;
    if (n > 1) res += `${id}: ${n - 1}\n`;
  }
  return res;
}

function runAnalysis(input: string): void {
  const t0 = performance.now();
  if (wasmExports) {
    const enc = new TextEncoder();
    const raw = enc.encode(input);
    const inLen = raw.length;
    const outCap = Math.max(4096, inLen * 2);
    const inPtr = wasmExports.blood_alloc(Math.max(1, inLen), 16) >>> 0;
    const outPtr = wasmExports.blood_alloc(outCap, 16) >>> 0;
    if (inPtr === 0 || outPtr === 0) {
      output = 'Error: blood_alloc devolvió 0.';
      return;
    }
    try {
      if (inLen > 0) {
        new Uint8Array(wasmExports.memory.buffer, inPtr, inLen).set(raw);
      }
      const written = wasmExports.analizar_csv(inPtr, inLen, outPtr, outCap);
      if (written === -1) {
        output = 'Error (-1): entrada UTF-8 inválida.';
      } else if (written === -2) {
        output = 'Error (-2): buffer de salida insuficiente.';
      } else {
        const view = new Uint8Array(wasmExports.memory.buffer, outPtr, written);
        const decoded = new TextDecoder().decode(view);
        output = decoded.length > 0 ? decoded : '(sin conflictos detectados)';
      }
    } finally {
      wasmExports.blood_free(inPtr, Math.max(1, inLen));
      wasmExports.blood_free(outPtr, outCap);
    }
    engine = 'wasm';
  } else {
    const decoded = fallbackAnalyze(input);
    output = decoded.length > 0 ? decoded : '(sin conflictos detectados)';
    engine = 'js';
  }
  elapsedMs = Math.max(0.01, performance.now() - t0);
}

$effect(() => {
  let cancelled = false;
  (async () => {
    try {
      const res = await fetch('/wasm/blood_radar.wasm');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = await res.arrayBuffer();
      wasmBytes = buf.byteLength;
      const { instance } = await WebAssembly.instantiate(buf, {});
      if (cancelled) return;
      const ex = instance.exports as unknown as BloodWasmExports;
      ex.__wasm_call_ctors?.();
      wasmExports = ex;
      runAnalysis(csvText);
    } catch {
      if (cancelled) return;
      wasmExports = null;
      runAnalysis(csvText);
    }
  })();
  return () => {
    cancelled = true;
  };
});

function loadPreset(csv: string): void {
  csvText = csv;
  runAnalysis(csv);
}

const conflictLines = $derived(
  output.startsWith('(') || output.startsWith('Error') || output.startsWith('Cargando')
    ? 0
    : output
        .trim()
        .split('\n')
        .filter((l) => l.length > 0).length,
);
</script>

<div class="pixel-panel overflow-hidden" data-playground>
  <div class="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[var(--line-strong)] bg-[var(--elevated)] px-4 py-3">
    <div class="flex flex-wrap items-center gap-2">
      <Sparkles size={15} class="text-[var(--inti)]" />
      <span class="font-pixel text-xs text-[var(--ink)]">Playground Blood WASM</span>
      {#if engine === 'wasm'}
        <span class="badge-pixel badge-ok">
          WASM REAL · Blood 0.0.25 ({Math.round(wasmBytes / 1024)} KB)
        </span>
      {:else if engine === 'js'}
        <span class="badge-pixel badge-inti">Modo espejo JS</span>
      {:else}
        <span class="badge-pixel">Inicializando…</span>
      {/if}
    </div>

    <div class="flex flex-wrap gap-1.5">
      {#each PRESETS as preset}
        <button
          type="button"
          onclick={() => loadPreset(preset.csv)}
          class="cursor-pointer min-h-8 border border-[var(--line-strong)] bg-[var(--surface)] px-2.5 font-mono text-[11px] font-semibold text-[var(--sub)] transition-colors hover:border-[var(--inti)] hover:text-[var(--inti)]"
        >
          {preset.label}
        </button>
      {/each}
    </div>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-2 divide-y-2 lg:divide-y-0 lg:divide-x-2 divide-[var(--line-strong)]">
    <div class="p-4 sm:p-5 bg-[var(--surface)] space-y-3">
      <label for="wasm-csv-input" class="flex items-center justify-between font-mono text-xs text-[var(--inti)]">
        <span>Entrada CSV (<code>id,origen</code>)</span>
        <button
          type="button"
          onclick={() => loadPreset(PRESETS[0].csv)}
          class="inline-flex cursor-pointer items-center gap-1 text-[var(--sub)] hover:text-[var(--ink)]"
        >
          <RotateCcw size={12} /> Restaurar
        </button>
      </label>
      <textarea
        id="wasm-csv-input"
        bind:value={csvText}
        rows={8}
        spellcheck="false"
        class="w-full border-2 border-[var(--line-strong)] bg-[#0d1117] p-3 font-mono text-xs leading-relaxed text-[#f5f1e6] focus:border-[var(--laguna)] focus:outline-none"
      ></textarea>
      <button
        type="button"
        onclick={() => runAnalysis(csvText)}
        class="btn-blood min-h-10 w-full justify-center"
      >
        <Play size={14} />
        <span>Ejecutar en {engine === 'wasm' ? 'Blood WASM' : 'analizador'}</span>
      </button>
    </div>

    <div class="p-4 sm:p-5 bg-[#0d1117] flex flex-col justify-between gap-4">
      <div class="space-y-3">
        <div class="flex items-center justify-between font-mono text-xs">
          <span class="font-pixel text-[11px] text-[#34d399]">SALIDA DEL COMPILADO</span>
          <span class="text-[#c5beb0]">{elapsedMs.toFixed(2)} ms</span>
        </div>
        <pre
          data-playground-output
          class="min-h-[168px] overflow-x-auto border border-white/15 bg-[#070a0f] p-4 font-mono text-xs sm:text-sm leading-relaxed text-[#f5f1e6]"
        ><code>{output}</code></pre>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3 font-mono text-[11px] text-[#c5beb0]">
        <span>Conflictos detectados: <strong class="text-[#f4c430]">{conflictLines}</strong></span>
        <span>0 servidor · 0 imports · ejecutado local en tu navegador</span>
      </div>
    </div>
  </div>
</div>
