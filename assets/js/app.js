// app.js — orquestación: carga de paneles, estado global, eventos

import { renderizarPanel, casillasDeLetra, normalizar } from "./panel.js";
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
    // Al seleccionar una letra, limpiamos mensajes previos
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
    // No está en el panel: mensaje de error y marcamos como usada
    mostrarMensaje(`La letra ${letra} no está en el panel.`, "error");
    marcarUsada(letra);
    estado.letrasUsadas.add(letra);
    return;
  }

  // Revelado secuencial
  estado.revelando = true;
  actualizarBotones();
  limpiarMensaje();

  await revelarSecuencial(casillas, 600, 120);

  marcarUsada(letra);
  estado.letrasUsadas.add(letra);
  estado.revelando = false;
  actualizarBotones();

  mostrarMensaje(`Letra ${letra} revelada (${casillas.length} casilla${casillas.length > 1 ? "s" : ""}).`, "ok");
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
