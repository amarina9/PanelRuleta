// panel.js — render del panel y utilidades de casillas

/**
 * Renderiza las filas del panel en el contenedor indicado.
 * @param {HTMLElement} contenedor
 * @param {{filas: string[]}} panel
 */
export function renderizarPanel(contenedor, panel) {
  contenedor.innerHTML = "";

  panel.filas.forEach((fila) => {
    const divFila = document.createElement("div");
    divFila.className = "fila";

    if (!fila || fila.trim() === "") {
      divFila.classList.add("vacia");
    } else {
      for (const car of fila) {
        const divCasilla = document.createElement("div");
        if (car === " ") {
          divCasilla.className = "casilla espacio";
        } else {
          divCasilla.className = "casilla letra";
          divCasilla.dataset.letra = normalizar(car);
          divCasilla.textContent = car;
        }
        divFila.appendChild(divCasilla);
      }
    }

    contenedor.appendChild(divFila);
  });
}

/**
 * Devuelve todas las casillas .casilla.letra que coinciden con la letra dada,
 * teniendo en cuenta acentos (A coincide con A, Á, À...).
 * @param {string} letra - letra base normalizada (A-Z, Ñ)
 * @returns {HTMLElement[]}
 */
export function casillasDeLetra(letra) {
  const variantes = variantesDe(letra);
  return Array.from(document.querySelectorAll("#panel .casilla.letra")).filter(
    (c) => variantes.has(c.dataset.letra)
  );
}

/**
 * Normaliza un carácter a su letra base sin acento y en mayúsculas.
 * Los caracteres no alfabéticos se devuelven tal cual.
 */
export function normalizar(car) {
  const mayus = car.toUpperCase();
  const base = mayus.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  // La Ñ se descompone en N + tilde, así que la recuperamos:
  if (mayus === "Ñ") return "Ñ";
  if (base === "N" && mayus === "Ñ") return "Ñ";
  return base;
}

/**
 * Conjunto de variantes normalizadas que se consideran la misma letra.
 * Ej: para "A" → {"A"} (ya normalizadas todas a su base).
 * Como normalizamos todo a base, en realidad basta con {"A"}.
 * Mantenemos esta función por claridad y por si queremos añadir casos especiales.
 */
function variantesDe(letra) {
  return new Set([letra]);
}
