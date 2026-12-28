// teclado.js — render del teclado y gestión de selección de letra

const LETRAS = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split("");
const VOCALES = new Set(["A", "E", "I", "O", "U"]);

let letraSeleccionada = null;

/**
 * Renderiza el teclado en el contenedor.
 * @param {HTMLElement} contenedor
 * @param {(letra: string) => void} onSeleccion
 */
export function renderizarTeclado(contenedor, onSeleccion) {
  contenedor.innerHTML = "";

  LETRAS.forEach((letra) => {
    const boton = document.createElement("button");
    boton.className = "tecla" + (VOCALES.has(letra) ? " vocal" : "");
    boton.textContent = letra;
    boton.dataset.letra = letra;
    boton.type = "button";
    boton.addEventListener("click", () => {
      if (boton.classList.contains("usada")) return;
      seleccionar(letra, boton, contenedor);
      onSeleccion(letra);
    });
    contenedor.appendChild(boton);
  });

  letraSeleccionada = null;
}

function seleccionar(letra, boton, contenedor) {
  // Quitar selección anterior
  contenedor.querySelectorAll(".tecla.seleccionada").forEach((b) => {
    b.classList.remove("seleccionada");
  });
  boton.classList.add("seleccionada");
  letraSeleccionada = letra;
}

/** Devuelve la letra seleccionada actualmente, o null */
export function getLetraSeleccionada() {
  return letraSeleccionada;
}

/** Marca una letra como usada (roja) */
export function marcarUsada(letra) {
  const boton = document.querySelector(`.tecla[data-letra="${letra}"]`);
  if (!boton) return;
  boton.classList.remove("seleccionada");
  boton.classList.add("usada");
  if (letraSeleccionada === letra) letraSeleccionada = null;
}

/** Limpia todas las marcas de usada y selección (para reiniciar/navegar) */
export function limpiarTeclado() {
  document.querySelectorAll(".tecla").forEach((b) => {
    b.classList.remove("usada", "seleccionada");
  });
  letraSeleccionada = null;
}
