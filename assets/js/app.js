// app.js — Fase 1: carga de paneles y render estático
// La interactividad completa llega en fases posteriores.

const estado = {
  paneles: [],
  indicePanel: 0,
};

async function cargarPaneles() {
  const resp = await fetch("./paneles/paneles.json", { cache: "no-store" });
  const datos = await resp.json();
  estado.paneles = datos.paneles || [];
  estado.indicePanel = 0;
}

async function iniciar() {
  await cargarPaneles();
  renderizarTodo();
}

function renderizarTodo() {
  const panel = estado.paneles[estado.indicePanel];
  if (!panel) return;

  document.getElementById("categoria").textContent = panel.categoria;
  renderizarPanel(panel);
  renderizarTeclado();
}

function renderizarPanel(panel) {
  const cont = document.getElementById("panel");
  cont.innerHTML = "";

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
          divCasilla.dataset.letra = car.toUpperCase();
          divCasilla.textContent = car;
        }
        divFila.appendChild(divCasilla);
      }
    }

    cont.appendChild(divFila);
  });
}

function renderizarTeclado() {
  const letras = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split("");
  const vocales = new Set(["A", "E", "I", "O", "U"]);
  const cont = document.getElementById("teclado");
  cont.innerHTML = "";

  letras.forEach((letra) => {
    const boton = document.createElement("button");
    boton.className = "tecla" + (vocales.has(letra) ? " vocal" : "");
    boton.textContent = letra;
    boton.dataset.letra = letra;
    // Sin listener en Fase 1: todavía no hay interactividad.
    cont.appendChild(boton);
  });
}

document.addEventListener("DOMContentLoaded", iniciar);
