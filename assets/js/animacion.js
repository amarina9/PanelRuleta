// animacion.js — revelado secuencial de casillas

/**
 * Revela una lista de casillas estrictamente una detrás de otra.
 * No empieza la siguiente hasta que la anterior ha terminado su animación.
 * @param {HTMLElement[]} casillas
 * @param {number} duracionGiroMs
 * @param {number} pausaMs
 * @returns {Promise<void>}
 */
export async function revelarSecuencial(
  casillas,
  duracionGiroMs = 600,
  pausaMs = 120
) {
  for (const casilla of casillas) {
    await revelarUna(casilla, duracionGiroMs);
    if (pausaMs > 0) {
      await new Promise((r) => setTimeout(r, pausaMs));
    }
  }
}

/**
 * Revela una casilla con animación de giro.
 */
async function revelarUna(casilla, duracionGiroMs) {
  casilla.classList.add("revelada");
  const anim = casilla.animate(
    [
      { transform: "rotateY(0deg)" },
      { transform: "rotateY(90deg)", offset: 0.5 },
      { transform: "rotateY(0deg)" },
    ],
    { duration: duracionGiroMs, easing: "ease-in-out" }
  );
  await anim.finished.catch(() => {});
}
