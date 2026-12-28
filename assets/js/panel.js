// panel.js — render del panel con cuadrícula fija (12/14/14/12)

const CAPACIDAD_FILAS = [12, 14, 14, 12];

/**
 * Renderiza las filas del panel en el contenedor indicado.
 * Cada fila se rellena hasta su capacidad con huecos invisibles,
 * de modo que las filas quedan alineadas como en el panel de TV.
 * @param {HTMLElement} contenedor
 * @param {{filas: string[]}} panel
 */
export function renderizarPanel(contenedor, panel) {
  contenedor.innerHTML = "";

  CAPACIDAD_FILAS.forEach((capacidad, i) => {
    const textoFila = (panel.filas[i] || "").trimEnd();
    const divFila = document.createElement("div");
    divFila.className = "fila";

    // Si la fila está vacía del todo, la ocultamos (paneles de 2 filas centrales, etc.)
    if (textoFila.trim() === "") {
      divFila.classList.add("vacia");
      contenedor.appendChild(divFila);
      return;
    }

    // Construimos las casillas reales (letra o espacio)
    const casillas = [];
    for (const car of textoFila) {
      if (car === " ") {
        casillas.push({ tipo: "espacio" });
      } else {
        casillas.push({ tipo: "letra", caracter: car, normalizada: normalizar(car) });
      }
    }

    if (casillas.length > capacidad) {
      console.warn(
        `Fila ${i + 1} excede su capacidad (${casillas.length}/${capacidad}): "${textoFila}"`
      );
    }

    // Rellenamos con huecos invisibles hasta la capacidad, repartidos a ambos lados
    // para centrar el contenido (como en el panel original)
    const huecosTotales = Math.max(0, capacidad - casillas.length);
    const huecosIzq = Math.floor(huecosTotales / 2);
    const huecosDer = huecosTotales - huecosIzq;

    for (let h = 0; h < huecosIzq; h++) {
      divFila.appendChild(crearHueco());
    }

    casillas.slice(0, capacidad).forEach((c) => {
      if (c.tipo === "espacio") {
        divFila.appendChild(crearEspacio());
      } else {
        divFila.appendChild(crearCasillaLetra(c.caracter, c.normalizada));
      }
    });

    for (let h = 0; h < huecosDer; h++) {
      divFila.appendChild(crearHueco());
    }

    contenedor.appendChild(divFila);
  });
}

function crearHueco() {
  const div = document.createElement("div");
  div.className = "casilla hueco";
  return div;
}

function crearEspacio() {
  const div = document.createElement("div");
  div.className = "casilla espacio";
  return div;
}

function crearCasillaLetra(caracter, normalizada) {
  const div = document.createElement("div");
  div.className = "casilla letra";
  div.dataset.letra = normalizada;
  div.textContent = caracter;
  return div;
}

/**
 * Devuelve todas las casillas .casilla.letra que coinciden con la letra dada,
 * teniendo en cuenta acentos (A coincide con A, Á, À...).
 * @param {string} letra - letra base normalizada (A-Z, Ñ)
 * @returns {HTMLElement[]}
 */
export function casillasDeLetra(letra) {
  return Array.from(document.querySelectorAll("#panel .casilla.letra")).filter(
    (c) => c.dataset.letra === letra
  );
}

/**
 * Normaliza un carácter a su letra base sin acento y en mayúsculas.
 */
export function normalizar(car) {
  const mayus = car.toUpperCase();
  if (mayus === "Ñ") return "Ñ";
  const base = mayus.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return base;
}

/**
 * Devuelve todas las casillas de letra que aún no han sido reveladas,
 * en orden visual (fila por fila, de izquierda a derecha).
 * @returns {HTMLElement[]}
 */
export function casillasPendientes() {
  return Array.from(document.querySelectorAll("#panel .casilla.letra")).filter(
    (c) => !c.classList.contains("revelada")
  );
}

/**
 * Devuelve las letras normalizadas únicas presentes en las casillas pendientes.
 * @returns {Set<string>}
 */
export function letrasPendientesUnicas() {
  const set = new Set();
  casillasPendientes().forEach((c) => set.add(c.dataset.letra));
  return set;
}


/**
 * Valida que un panel cumple las capacidades por fila.
 * Devuelve un array de avisos (vacío si todo OK).
 * @param {{id: string, filas: string[]}} panel
 * @returns {string[]}
 */
export function validarPanel(panel) {
  const avisos = [];
  if (!panel.filas || panel.filas.length !== 4) {
    avisos.push(`Panel ${panel.id}: debe tener exactamente 4 filas.`);
    return avisos;
  }
  panel.filas.forEach((fila, i) => {
    const len = (fila || "").length;
    if (len > CAPACIDAD_FILAS[i]) {
      avisos.push(
        `Panel ${panel.id}, fila ${i + 1}: "${fila}" tiene ${len} caracteres (máx ${CAPACIDAD_FILAS[i]}).`
      );
    }
  });
  return avisos;
}
