# Blood desde Cero ES · Taller Andino

Web educativa gratuita de **Ryukami Academy** creada por **Alex II Lazo** (Chupaca & Huancayo, Junín, Perú) para aprender **Blood (`anomalyco/blood`, v0.0.25 pre-alfa)** en español construyendo un analizador de conflictos de *skills* para agentes IA, comparado paso a paso con **Rust 1.100.1**.

## Identidad Visual — *Andean Cyber-Loom*

- **Tipografía (SIL OFL 1.1, libre uso comercial):** `Geist Pixel` (títulos y Chakana), `Geist Mono` (código y terminal) e `IBM Plex Sans` (solo subsets `latin` / `latin-ext` para lectura larga).
- **Paleta:** Obsidiana (`#09080F`), Rojo Cochinilla (`#E03140` / `#FF5263`), Oro Inti (`#F4C430`), Laguna Andina (`#22D3EE`) y Algodón Crudo (`#F6F1E4`).
- **Componentes propios:** Dragón-Llama pixel art, tocapus, cordillera con parallax suave, Chakana interactiva (`localStorage`), comparador Blood vs Rust resaltado con Shiki y buscador estático Pagefind en español.

## Stack

- **Astro 7.5** + **MDX** + **Svelte 5** + **Tailwind CSS 4**
- **Pagefind 1.6** (búsqueda offline en español) + **Shiki 4** (resaltado en build)
- **@astrojs/sitemap** + **Biome 2.6** + **TypeScript 6**

## Comandos locales

```bash
pnpm install
pnpm dev       # Desarrollo en http://127.0.0.1:4321
pnpm check     # Validación astro check
pnpm lint      # Lint/formato con Biome
pnpm build     # Compila dist/ + índice Pagefind + sitemap
pnpm preview   # Vista previa estática en http://127.0.0.1:4322
```

## Verificación real de Blood `0.0.25`

```bash
blood --version
# blood 0.0.25 (store vintage #e480e909)

# Pruebas puras (sin necesitar Clang)
cd public/inicio && blood check && blood test --engine vm

# Equivalente Rust (1.100.1)
rustc --test public/inicio/extra.rs -o extra_tests && ./extra_tests
rustc public/radar/radar.rs -o cli && ./cli public/inventario.csv
```

> Para pruebas con efectos de host (`std.sys.MemFs`) y compilación nativa (`blood run`), instala `clang` y `lld` en Linux x86_64: `sudo apt update && sudo apt install -y clang lld`.

## Despliegue en Cloudflare Pages

| Ajuste | Valor |
| :--- | :--- |
| Build command | `pnpm build` |
| Output directory | `dist` |
| Dominio objetivo | `learn.ryukamilabs.com` |
| Headers y cache | `public/_headers` (CSP/seguridad + cache inmutable `/_astro/*`) |
