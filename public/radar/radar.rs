use std::{collections::BTreeMap, env, fs, io};

fn informe(texto: &str) -> String {
    let mut grupos = BTreeMap::new();
    for linea in texto.lines().skip(1) {
        let mut campos = linea.split(',').map(str::trim);
        if let (Some(id), Some(origen), None) = (campos.next(), campos.next(), campos.next()) {
            if !id.is_empty() && !origen.is_empty() {
                *grupos.entry(id).or_insert(0_u64) += 1;
            }
        }
    }
    let mut salida = String::new();
    for (id, copias) in grupos {
        if copias > 1 {
            salida.push_str(&format!("{id}: {}\n", copias.saturating_sub(1)));
        }
    }
    salida
}

fn main() -> io::Result<()> {
    let ruta = env::args().nth(1).unwrap_or_else(|| "inventario.csv".into());
    print!("{}", informe(&fs::read_to_string(ruta)?));
    Ok(())
}
