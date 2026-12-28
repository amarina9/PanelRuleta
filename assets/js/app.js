// app.js — orquestación: carga de paneles, estado global, eventos

import {
  renderizarPanel,
  casillasDeLetra,
  normalizar,
  casillasPendientes,
  letrasPendientesUnicas,
} from "./panel.js";
import {
  renderizarTeclado,
  getLetraSeleccionada,
  marcarUsada,
  limpiarTeclado,
} from "./teclado.js";
import { revelarSecuencial } from "./animacion.js";

const estado = {
  paneles: [],
  indicePanel: 0,
  letrasUsadas: new Set(),
  revelando: false,
};

const elCategoria = document.getElementById("categoria");
const elPanel = document.getElementById("panel");
const elTeclado = document.getElementById("teclado");
const elMensaje = document.getElementById("mensaje");
const btnAnterior = document.getElementById("btn-anterior");
const btnSiguiente = document.getElementById("btn-siguiente");
const btnRevelar = document.getElementById("btn-revelar");
const btnSolucionar = document.getElementById("btn-solucionar");
const btnReiniciar = document.getElementById("btn-reiniciar");

async function cargarPaneles() {
  const resp = await fetch("./paneles/paneles.json", { cache: "no-store" });
  const datos = await resp.json();
  estado.paneles = datos.paneles || [];
  estado.indicePanel = 0;
}

function panelActual() {
  return estado.paneles[estado.indicePanel];
}

function mostrarMensaje(texto, tipo = "") {
  elMensaje.textContent = texto;
  elMensaje.className = "mensaje" + (tipo ? " " + tipo : "");
}

function limpiarMensaje() {
  elMensaje.textContent = "";
  elMensaje.className = "mensaje";
}

function renderizarTodo() {
  const panel = panelActual();
  if (!panel) return;

  elCategoria.textContent = panel.categoria;
  renderizarPanel(elPanel, panel);
  renderizarTeclado(elTeclado, () => {
    limpiarMensaje();
  });

  estado.letrasUsadas = new Set();
  estado.revelando = false;
  limpiarMensaje();
  actualizarBotones();
}

function actualizarBotones() {
  btnAnterior.disabled = estado.revelando;
  btnSiguiente.disabled = estado.revelando;
  btnRevelar.disabled = estado.revelando;
  btnSolucionar.disabled = estado.revelando;
  btnReiniciar.disabled = estado.revelando;
}

async function revelarSeleccionada() {
  if (estado.revelando) return;

  const letra = getLetraSeleccionada();
  if (!letra) {
    mostrarMensaje("Selecciona una letra primero.", "error");
    return;
  }
  if (estado.letrasUsadas.has(letra)) {
    mostrarMensaje(`La letra ${letra} ya está revelada.`, "error");
    return;
  }

  const casillas = casillasDeLetra(normalizar(letra));

  if (casillas.length === 0) {
    mostrarMensaje(`La letra ${letra} no está en el panel.`, "error");
    marcarUsada(letra);
    estado.letrasUsadas.add(letra);
    return;
  }

  estado.revelando = true;
  actualizarBotones();
  limpiarMensaje();

  await revelarSecuencial(casillas, 600, 120);

  marcarUsada(letra);
  estado.letrasUsadas.add(letra);
  estado.revelando = false;
  actualizarBotones();

  mostrarMensaje(
    `Letra ${letra} revelada (${casillas.length} casilla${casillas.length > 1 ? "s" : ""}).`,
    "ok"
  );
}

async function solucionarPanel() {
  if (estado.revelando) return;

  const pendientes = casillasPendientes();
  if (pendientes.length === 0) {
    mostrarMensaje("El panel ya está completamente revelado.", "ok");
    return;
  }

  const letrasPend = letrasPendientesUnicas();

  estado.revelando = true;
  actualizarBotones();
  limpiarMensaje();

  // Revelado rápido de todo lo que queda
  await revelarSecuencial(pendientes, 220, 40);

  // Marcar como usadas todas las letras que estaban pendientes
  letrasPend.forEach((l) => {
    marcarUsada(l);
    estado.letrasUsadas.add(l);
  });

  estado.revelando = false;
  actualizarBotones();

  mostrarMensaje("Panel solucionado.", "ok");
}

function irAAnterior() {
  estado.indicePanel =
    (estado.indicePanel - 1 + estado.paneles.length) % estado.paneles.length;
  renderizarTodo();
}

function irASiguiente() {
  estado.indicePanel = (estado.indicePanel + 1) % estado.paneles.length;
  renderizarTodo();
}

function reiniciarPanel() {
  renderizarPanel(elPanel, panelActual());
  limpiarTeclado();
  estado.letrasUsadas = new Set();
  estado.revelando = false;
  limpiarMensaje();
  actualizarBotones();
}

function conectarEventos() {
  btnRevelar.addEventListener("click", revelarSeleccionada);
  btnSolucionar.addEventListener("click", solucionarPanel);
  btnAnterior.addEventListener("click", irAAnterior);
  btnSiguiente.addEventListener("click", irASiguiente);
  btnReiniciar.addEventListener("click", reiniciarPanel);
}

async function iniciar() {
  await cargarPaneles();
  conectarEventos();
  renderizarTodo();
}

document.addEventListener("DOMContentLoaded", iniciar);

// Registro del service worker (PWA / offline)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .catch((err) => console.warn("SW no registrado:", err));
  });
}
