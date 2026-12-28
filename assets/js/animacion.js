// animacion.js — revelado secuencial de casillas

/**
 * Revela una lista de casillas de forma secuencial.
 * @param {HTMLElement[]} casillas - elementos .casilla a revelar
 * @param {number} retardoMs - ms entre casilla y casilla
 * @returns {Promise<void>} se resuelve cuando termina la animación
 */
export function revelarSecuencial(casillas, retardoMs = 180) {
  return new Promise((resolve) => {
    if (!casillas.length) {
      resolve();
      return;
    }
    casillas.forEach((casilla, i) => {
      setTimeout(() => {
        casilla.classList.add("revelada");
        // Pequeño "golpe" visual al girar
        casilla.animate(
          [
            { transform: "rotateY(0deg)" },
            { transform: "rotateY(90deg)" },
            { transform: "rotateY(0deg)" },
          ],
          { duration: 350, easing: "ease-in-out" }
        );
        if (i === casillas.length - 1) {
          // Esperamos a que termine la última animación antes de resolver
          setTimeout(resolve, 350);
        }
      }, i * retardoMs);
    });
  });
}
