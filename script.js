/* ============================================================
   NutriBox Escolar - script.js (Caso 5)
   Funciones interactivas conectadas al DOM mediante eventos.
   ============================================================ */

/* ------------------------------------------------------------
   0) Menu de navegacion movil (mejora de UX)
   Muestra/oculta el menu al tocar el boton hamburguesa.
------------------------------------------------------------ */
const navToggle = document.getElementById("navToggle");
const siteNav = document.getElementById("siteNav");

navToggle.addEventListener("click", () => {
  const abierto = siteNav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", abierto);
});

// Cierra el menu al hacer clic en un enlace (en movil)
siteNav.querySelectorAll("a").forEach((enlace) => {
  enlace.addEventListener("click", () => {
    siteNav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

/* ------------------------------------------------------------
   1) Mostrar / ocultar detalles nutricionales de cada plan
   Cada boton .btn-toggle controla el bloque .plan-detalle
   que esta dentro de su misma tarjeta de plan.
------------------------------------------------------------ */
const botonesToggle = document.querySelectorAll(".btn-toggle");

botonesToggle.forEach((boton) => {
  boton.addEventListener("click", () => {
    const tarjeta = boton.closest(".plan-card");
    const detalle = tarjeta.querySelector(".plan-detalle");
    const oculto = detalle.hasAttribute("hidden");

    if (oculto) {
      detalle.removeAttribute("hidden");
      boton.textContent = "Ocultar detalles nutricionales";
      boton.setAttribute("aria-expanded", "true");
    } else {
      detalle.setAttribute("hidden", "");
      boton.textContent = "Ver detalles nutricionales";
      boton.setAttribute("aria-expanded", "false");
    }
  });
});

/* ------------------------------------------------------------
   2) Calculadora de suscripcion (calculo dinamico)
   Estima el costo segun cantidad de hijos, plan, dias por
   semana y periodo. Aplica 10% de descuento si hay 2+ hijos.
------------------------------------------------------------ */
const calcForm = document.getElementById("calcForm");
const calcTotal = document.getElementById("calcTotal");
const calcDetail = document.getElementById("calcDetail");

// Formatea numeros al estilo RD$
function formatoRD(valor) {
  return "RD$ " + valor.toLocaleString("es-DO");
}

function calcularSuscripcion() {
  const hijos = parseInt(document.getElementById("hijos").value) || 1;
  const precioPlan = parseInt(document.getElementById("planCalc").value);
  const dias = parseInt(document.getElementById("frecuencia").value);
  const semanas = parseInt(document.getElementById("periodo").value);

  const nombrePlan = document.getElementById("planCalc")
    .selectedOptions[0].text.split(" —")[0];

  // El precio del plan es por 5 dias; ajustamos si son 3 dias
  const factorDias = dias / 5;
  let total = precioPlan * factorDias * hijos * semanas;

  // Descuento del 10% para familias con 2 o mas hijos
  let textoDescuento = "";
  if (hijos >= 2) {
    total = total * 0.9;
    textoDescuento = " · 10% desc.";
  }

  total = Math.round(total);

  calcTotal.textContent = formatoRD(total);
  const periodoTxt = semanas === 1 ? "semanal" : "mensual";
  calcDetail.textContent =
    `${hijos} ${hijos === 1 ? "hijo" : "hijos"} · ${nombrePlan} · ${dias} dias · ${periodoTxt}${textoDescuento}`;
}

// Recalcula cada vez que cambia un campo del formulario
calcForm.addEventListener("input", calcularSuscripcion);
calcularSuscripcion(); // Calculo inicial al cargar

/* ------------------------------------------------------------
   3) Filtro de planes por tipo de necesidad
   Muestra solo las tarjetas cuya categoria coincide con el
   filtro seleccionado (regular, deportivo, sin-lactosa...).
------------------------------------------------------------ */
const filtroBotones = document.querySelectorAll(".filtro-btn");
const planCards = document.querySelectorAll(".plan-card");
const noResult = document.getElementById("noResult");

filtroBotones.forEach((boton) => {
  boton.addEventListener("click", () => {
    // Estado visual del boton activo
    filtroBotones.forEach((b) => b.classList.remove("is-active"));
    boton.classList.add("is-active");

    const filtro = boton.dataset.filtro;
    let visibles = 0;

    planCards.forEach((card) => {
      const categorias = card.dataset.categoria;
      if (filtro === "todos" || categorias.includes(filtro)) {
        card.style.display = "flex";
        visibles++;
      } else {
        card.style.display = "none";
      }
    });

    // Mensaje cuando no hay resultados
    noResult.hidden = visibles !== 0;
  });
});

/* ------------------------------------------------------------
   Botones "Elegir plan": preseleccionan el plan en el
   formulario de contacto (mejora de flujo de UX).
------------------------------------------------------------ */
document.querySelectorAll(".btn-elegir").forEach((boton) => {
  boton.addEventListener("click", () => {
    const plan = boton.dataset.plan;
    const select = document.getElementById("planSel");
    if (select) select.value = plan;
  });
});

/* ------------------------------------------------------------
   4) Validacion del formulario de solicitud
   Valida nombre, telefono, correo, centro educativo, plan y
   restricciones. Muestra mensajes de error claros por campo.
------------------------------------------------------------ */
const formSolicitud = document.getElementById("formSolicitud");
const confirmacion = document.getElementById("confirmacion");

// Muestra u oculta el error de un campo concreto
function mostrarError(id, mensaje) {
  const campo = document.getElementById(id);
  const error = document.querySelector(`.error[data-for="${id}"]`);
  if (mensaje) {
    campo.classList.add("invalid");
    error.textContent = mensaje;
    return false;
  } else {
    campo.classList.remove("invalid");
    error.textContent = "";
    return true;
  }
}

function validarFormulario() {
  let valido = true;

  // Nombre: al menos 3 caracteres
  const nombre = document.getElementById("nombre").value.trim();
  valido &= mostrarError("nombre", nombre.length < 3 ? "Ingresa tu nombre completo." : "");

  // Telefono: 10 digitos (acepta guiones y espacios)
  const telefono = document.getElementById("telefono").value.trim();
  const telNumeros = telefono.replace(/\D/g, "");
  valido &= mostrarError("telefono", telNumeros.length < 10 ? "Ingresa un telefono de 10 digitos." : "");

  // Correo: formato valido con expresion regular
  const correo = document.getElementById("correo").value.trim();
  const correoOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
  valido &= mostrarError("correo", !correoOk ? "Ingresa un correo valido." : "");

  // Centro educativo
  const centro = document.getElementById("centro").value.trim();
  valido &= mostrarError("centro", centro.length < 3 ? "Indica el centro educativo." : "");

  // Plan seleccionado
  const plan = document.getElementById("planSel").value;
  valido &= mostrarError("planSel", plan === "" ? "Selecciona un plan." : "");

  // Restricciones (obligatorio: escribir 'Ninguna' si no aplica)
  const restricciones = document.getElementById("restricciones").value.trim();
  valido &= mostrarError("restricciones", restricciones.length === 0 ? "Escribe las restricciones o 'Ninguna'." : "");

  return Boolean(valido);
}

/* ------------------------------------------------------------
   5) Mensaje de confirmacion dinamico
   Al enviar un formulario valido, se genera un resumen con
   los datos de la solicitud.
------------------------------------------------------------ */
formSolicitud.addEventListener("submit", (evento) => {
  evento.preventDefault(); // Evita recargar la pagina

  if (!validarFormulario()) {
    confirmacion.hidden = true;
    return;
  }

  const nombre = document.getElementById("nombre").value.trim();
  const centro = document.getElementById("centro").value.trim();
  const plan = document.getElementById("planSel").value;
  const restricciones = document.getElementById("restricciones").value.trim();

  // Construye el resumen dinamico de la solicitud
  confirmacion.innerHTML = `
    <h3>✅ ¡Solicitud enviada, ${nombre}!</h3>
    <p>Recibimos tu solicitud. Te contactaremos pronto para activar la suscripcion.</p>
    <ul>
      <li><strong>Plan:</strong> ${plan}</li>
      <li><strong>Centro educativo:</strong> ${centro}</li>
      <li><strong>Restricciones:</strong> ${restricciones}</li>
    </ul>
  `;
  confirmacion.hidden = false;

  formSolicitud.reset();
  confirmacion.scrollIntoView({ behavior: "smooth", block: "center" });
});