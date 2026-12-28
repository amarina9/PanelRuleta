// animacion.js — revelado secuencial de casillas (estricto, una tras otra)

/**
 * Revela una lista de casillas estrictamente una detrás de otra.
 * No empieza la siguiente hasta que la anterior ha terminado su animación.
 * @param {HTMLElement[]} casillas
 * @param {number} duracionGiroMs - duración del giro de cada casilla
 * @param {number} pausaMs - pausa entre casillas
 * @returns {Promise<void>}
 */
export async function revelarSecuencial(
  casillas,
  duracionGiroMs = 600,
  pausaMs = 120
) {
  for (const casilla of casillas) {
    casilla.classList.add("revelada");

    const anim = casilla.animate(
      [
        { transform: "rotateY(0deg)" },
        { transform: "rotateY(90deg)", offset: 0.5 },
        { transform: "rotateY(0deg)" },
      ],
      { duration: duracionGiroMs, easing: "ease-in-out" }
    );

    // Espera a que termine la animación de esta casilla
    await anim.finished.catch(() => {});

    // Pausa breve entre casillas para dar ritmo
    if (pausaMs > 0) {
      await new Promise((r) => setTimeout(r, pausaMs));
    }
  }
}
