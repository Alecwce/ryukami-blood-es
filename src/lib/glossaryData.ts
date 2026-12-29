export interface BloodTermDef {
  id: string;
  term: string;
  short: string;
  detail: string;
  bloodSnippet: string;
  equivalent: string;
  lessonSlug: string;
}

export const GLOSSARY_TERMS: BloodTermDef[] = [
  {
    id: 'view-str',
    term: 'view str',
    short: 'Préstamo de solo lectura sobre un texto sin copiarlo.',
    detail:
      "En lugar de duplicar la cadena en memoria, Blood devuelve una ventana (vista) prestada hacia una de las entradas. A diferencia de Rust, aquí no necesitas anotar lifetimes explícitos como <'a>.",
    bloodSnippet:
      'fn mayor(a: str, b: str) -> view str {\n    if a.len() >= b.len() { a } else { b }\n}',
    equivalent: "Rust: fn mayor<'a>(a: &'a str, b: &'a str) -> &'a str",
    lessonSlug: 'clase-01',
  },
  {
    id: 'needs',
    term: 'needs { ... }',
    short: 'Declara qué permisos o servicios externos usa una función.',
    detail:
      'Si una función lee archivos o variables de entorno, debe anunciarlo en su firma DESPUÉS del tipo de retorno. Así cualquier persona o agente IA ve efectos secundarios sin leer todo el cuerpo.',
    bloodSnippet:
      'fn leer(ruta: str) -> str needs { std.sys.Fs } fails { std.sys.IoError, std.Malformed }',
    equivalent: 'TypeScript/Python: implícito (cualquier función puede tocar disco).',
    lessonSlug: 'clase-05',
  },
  {
    id: 'fails',
    term: 'fails { ... }',
    short: 'Lista exacta de errores que la función puede devolver.',
    detail:
      'Va junto a needs, siempre después de -> T. Obliga a propagar con ? o manejar explícitamente cada fallo con catch.',
    bloodSnippet: 'fn validar_fila(linea: str) -> (str, str) fails { CsvError }',
    equivalent: 'Rust: Result<(String, String), CsvError>',
    lessonSlug: 'clase-05',
  },
  {
    id: 'provide',
    term: 'provide { ... }',
    short: 'Inyecta el servicio real o simulado dentro de un bloque.',
    detail:
      'Permite correr el mismo código de producción con std.sys.Host (disco real) o con std.sys.MemFs (memoria en pruebas) sin crear interfaces ni mocks manuales.',
    bloodSnippet:
      'provide { std.sys.MemFs } {\n    std.sys.write_text("demo.csv", "id,origen\\na,x\\na,y\\n")?\n}',
    equivalent: 'Rust: traits + TempDir o mocks manuales.',
    lessonSlug: 'clase-06',
  },
  {
    id: 'memfs',
    term: 'MemFs',
    short: 'Sistema de archivos temporal que vive solo en RAM.',
    detail:
      'Ideal para probar funciones que leen/escriben archivos sin tocar tu disco real ni dejar basura temporal. Requiere ejecución nativa (Clang 16+).',
    bloodSnippet: 'test "disco en memoria" {\n    provide { std.sys.MemFs } { ... }\n}',
    equivalent: 'Node/Python: memfs / pyfakefs (pero nativo en Blood).',
    lessonSlug: 'clase-06',
  },
  {
    id: 'option',
    term: '.Some / .None',
    short: 'Representa un valor opcional sin usar null.',
    detail:
      'Cuando el tipo Option<T> ya se conoce por el retorno o una anotación, Blood permite escribir variantes cortas con punto inicial (.Some(x) y .None).',
    bloodSnippet: 'if grupos.lookup(id) is .Some(fuentes) {\n    // usar fuentes\n}',
    equivalent: 'TypeScript: T | undefined (pero verificado por el compilador).',
    lessonSlug: 'clase-03',
  },
  {
    id: 'match',
    term: 'match',
    short: 'Selección exhaustiva sobre cada variante de un enum.',
    detail:
      'Obliga a cubrir todos los estados posibles. Si agregas una nueva variante a Severidad, el compilador avisa cada match pendiente.',
    bloodSnippet:
      'match s {\n    .Ok => "ok",\n    .Duplicada => "revisar",\n    .Critica => "critico",\n}',
    equivalent: 'TS: switch exhaustivo con never · Rust: match.',
    lessonSlug: 'clase-09',
  },
  {
    id: 'view-escapes',
    term: 'view_escapes',
    short: 'Error real cuando intentas guardar un préstamo que va a morir.',
    detail:
      'En un bucle for id in ids, Blood presta cada elemento. Si quieres guardarlo en un struct o Vec que saldrá de la función, debes clonar su propiedad con id.clone().',
    bloodSnippet: 'salida.push(Skill { id: id.clone(), copias: n })',
    equivalent: 'Rust: borrowed value does not live long enough (E0597).',
    lessonSlug: 'clase-10',
  },
  {
    id: 'u64',
    term: 'u64',
    short: 'Entero sin signo de 64 bits (solo cero y positivos).',
    detail:
      'Perfecto para conteos como copias de skills. Como no admite negativos, restar 1 a 0 daría underflow (trap en Blood); por eso verificamos if copies > 1.',
    bloodSnippet:
      'fn extra_definitions(copies: u64) -> u64 {\n    if copies > 1 { copies - 1 } else { 0 }\n}',
    equivalent: 'Rust: u64 (con copies.saturating_sub(1)).',
    lessonSlug: 'clase-01',
  },
  {
    id: 'export',
    term: '@export',
    short: 'Expone una función de Blood para llamarla desde C o WebAssembly.',
    detail:
      'También exige listar el nombre en ffi.symbols dentro de package.blood. Las funciones exportadas no usan fails; devuelven códigos i32 (ej. -1 error UTF-8).',
    bloodSnippet:
      '@export("diagnosticar_json")\npub fn wasm_diagnosticar_json(input: [u8], mut out: [u8]) -> i32',
    equivalent: 'Rust: #[no_mangle] pub extern "C" fn ...',
    lessonSlug: 'clase-13',
  },
  {
    id: 'derive-json',
    term: '@derive(std.Json)',
    short: 'Genera serialización y lectura JSON sin librerías externas.',
    detail:
      'Anotando un struct con @derive(std.Json), puedes convertirlo directo a texto JSON con std.json.encode(valor) — incluso compilado a WebAssembly.',
    bloodSnippet: '@derive(std.Json)\nstruct ResumenJson { total_ids: u64, conflictos: u64 }',
    equivalent: 'Rust: #[derive(Serialize, Deserialize)] (serde_json).',
    lessonSlug: 'clase-12',
  },
  {
    id: 'args',
    term: 'std.os.args()',
    short: 'Lee los argumentos escritos por el usuario en la terminal.',
    detail:
      'Trampa clásica: en Blood 0.0.25 args[0] ya es el PRIMER argumento del usuario (ej. inventario.csv), NO el nombre del programa ejecutable.',
    bloodSnippet:
      'let args = std.os.args()\nlet ruta = if args.len() > 0 { args[0] } else { "inventario.csv" }',
    equivalent: 'Rust: std::env::args().nth(1) · Node: process.argv[2].',
    lessonSlug: 'clase-07',
  },
  {
    id: 'try-catch',
    term: 'try / catch',
    short: 'Captura errores tipados y decide un camino de recuperación.',
    detail:
      'En Blood 0.0.25 cada rama del catch debe calificar el tipo de error (CsvError.Vacio => .None) y si devuelves .Some(...) conviene anotar el tipo de let.',
    bloodSnippet:
      'let r: Option<str> = try {\n    .Some(validar_fila(linea)?.1)\n} catch {\n    CsvError.Vacio => .None,\n    CsvError.SinComa => .None,\n}',
    equivalent: 'Rust: match validar_fila(linea) { Ok(v) => Some(v.1), Err(_) => None }.',
    lessonSlug: 'clase-11',
  },
  {
    id: 'nullish',
    term: '??',
    short: 'Operador de respaldo cuando un Option es .None.',
    detail:
      'Extrae el valor si es .Some(v), o devuelve el valor por defecto a la derecha si es .None. Mantiene el código limpio y legible.',
    bloodSnippet: 'r ?? "desconocido"',
    equivalent: 'JS/TS: r ?? "desconocido" · Rust: r.unwrap_or("desconocido").',
    lessonSlug: 'clase-11',
  },
];

export const GLOSSARY_BY_ID: Record<string, BloodTermDef> = Object.fromEntries(
  GLOSSARY_TERMS.map((item) => [item.id, item]),
);
