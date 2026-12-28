// app.js — orquestación: carga de paneles, estado global, eventos

import {
  renderizarPanel,
  casillasDeLetra,
  normalizar,
  casillasPendientes,
  letrasPendientesUnicas,
  validarPanel,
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
const elNumeracion = document.getElementById("numeracion");
const elPanel = document.getElementById("panel");
const elTeclado = document.getElementById("teclado");
const elMensaje = document.getElementById("mensaje");
const btnAnterior = document.getElementById("btn-anterior");
const btnAleatorio = document.getElementById("btn-aleatorio");
const btnSiguiente = document.getElementById("btn-siguiente");
const btnRevelar = document.getElementById("btn-revelar");
const btnSolucionar = document.getElementById("btn-solucionar");
const btnReiniciar = document.getElementById("btn-reiniciar");
const btnVerSolucion = document.getElementById("btn-ver-solucion");

const overlaySolucion = document.getElementById("overlay-solucion");
const overlayCategoria = document.getElementById("overlay-categoria");
const overlayFrase = document.getElementById("overlay-frase");

async function cargarPaneles() {
  try {
    const resp = await fetch("./paneles/paneles.json", { cache: "no-store" });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status} al cargar paneles.json`);
    }
    const datos = await resp.json();
    estado.paneles = datos.paneles || [];
    estado.indicePanel = 0;

    const avisos = [];
    estado.paneles.forEach((p) => {
      avisos.push(...validarPanel(p));
    });
    if (avisos.length) {
      console.warn("Avisos de validación de paneles:\n" + avisos.join("\n"));
      mostrarMensaje(
        `⚠ ${avisos.length} aviso(s) en los paneles. Revisa la consola.`,
        "error"
      );
    }
  } catch (err) {
    console.error("Error cargando paneles:", err);
    elCategoria.textContent = "Error";
    mostrarMensaje(
      "No se pudo cargar la biblioteca de paneles: " + err.message,
      "error"
    );
    throw err;
  }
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
  elNumeracion.textContent = `${estado.indicePanel + 1} / ${estado.paneles.length}`;
  renderizarPanel(elPanel, panel);
  renderizarTeclado(elTeclado, () => {
    limpiarMensaje();
  });

  estado.letrasUsadas = new Set();
  estado.revelando = false;
  limpiarMensaje();
  ocultarOverlaySolucion();
  actualizarBotones();
}

function actualizarBotones() {
  btnAnterior.disabled = estado.revelando;
  btnAleatorio.disabled = estado.revelando;
  btnSiguiente.disabled = estado.revelando;
  btnRevelar.disabled = estado.revelando;
  btnSolucionar.disabled = estado.revelando;
  btnReiniciar.disabled = estado.revelando;
  btnVerSolucion.disabled = estado.revelando;
}

function mostrarOverlaySolucion() {
  const panel = panelActual();
  if (!panel) return;
  overlayCategoria.textContent = panel.categoria;
  overlayFrase.textContent = panel.filas.filter((f) => f && f.trim()).join(" ");
  overlaySolucion.hidden = false;
}

function ocultarOverlaySolucion() {
  overlaySolucion.hidden = true;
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

  await revelarSecuencial(pendientes, 120, 15);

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

function irAAleatorio() {
  if (estado.paneles.length <= 1) return;
  let nuevo;
  do {
    nuevo = Math.floor(Math.random() * estado.paneles.length);
  } while (nuevo === estado.indicePanel);
  estado.indicePanel = nuevo;
  renderizarTodo();
}

function reiniciarPanel() {
  renderizarPanel(elPanel, panelActual());
  limpiarTeclado();
  estado.letrasUsadas = new Set();
  estado.revelando = false;
  limpiarMensaje();
  ocultarOverlaySolucion();
  actualizarBotones();
}

function conectarEventos() {
  btnRevelar.addEventListener("click", revelarSeleccionada);
  btnSolucionar.addEventListener("click", solucionarPanel);
  btnAnterior.addEventListener("click", irAAnterior);
  btnSiguiente.addEventListener("click", irASiguiente);
  btnAleatorio.addEventListener("click", irAAleatorio);
  btnReiniciar.addEventListener("click", reiniciarPanel);

  // Overlay solución: mantener pulsado
  btnVerSolucion.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    mostrarOverlaySolucion();
  });
  btnVerSolucion.addEventListener("pointerup", ocultarOverlaySolucion);
  btnVerSolucion.addEventListener("pointercancel", ocultarOverlaySolucion);
  btnVerSolucion.addEventListener("pointerleave", ocultarOverlaySolucion);

  // Accesibilidad teclado
  btnVerSolucion.addEventListener("keydown", (e) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      mostrarOverlaySolucion();
    }
  });
  btnVerSolucion.addEventListener("keyup", (e) => {
    if (e.key === " " || e.key === "Enter") {
      ocultarOverlaySolucion();
    }
  });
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
