/**
 * FRONTEND - LÓGICA DE CONSUMO DEL API GATEWAY
 * ------------------------------------------------------------
 * Este script NO habla directamente con los microservicios.
 * Solo conoce la dirección del API GATEWAY, que es quien internamente
 * orquesta a los microservicios de países, hora y clima.
 */

// Cambia esta URL si despliegas el Gateway en otro lugar (ej. Render, Railway, etc.)
const URL_GATEWAY = "http://localhost:3000";

const selectorPais = document.getElementById("selectorPais");
const mensajeEstado = document.getElementById("mensajeEstado");
const comparador = document.getElementById("comparador");

/**
 * Al cargar la página: pedirle al Gateway la lista de países
 * para llenar el <select>.
 */
async function cargarPaises() {
  try {
    const respuesta = await fetch(`${URL_GATEWAY}/api/paises`);
    if (!respuesta.ok) throw new Error("El Gateway respondió con error");

    const paises = await respuesta.json();

    selectorPais.innerHTML = '<option value="">-- Selecciona un país --</option>';

    paises
      // Nicaragua ya se muestra siempre como referencia, así que la quitamos
      // de la lista de selección para no duplicarla.
      .filter((pais) => pais.codigo !== "NI")
      .forEach((pais) => {
        const opcion = document.createElement("option");
        opcion.value = pais.codigo;
        opcion.textContent = `${pais.bandera ? pais.bandera + " " : ""}${pais.nombre}`;
        selectorPais.appendChild(opcion);
      });

    mensajeEstado.textContent = `${paises.length} países disponibles.`;
  } catch (error) {
    console.error(error);
    mensajeEstado.textContent =
      "No se pudo conectar con el servidor. Verifica que el API Gateway esté corriendo en " + URL_GATEWAY;
    mensajeEstado.classList.add("panel-seleccion__estado--error");
  }
}

/**
 * Cuando el usuario selecciona un país: pedir al Gateway el "resumen"
 * (que internamente combina país + hora + clima + diferencia horaria).
 */
async function consultarResumen(codigoPais) {
  if (!codigoPais) {
    comparador.hidden = true;
    return;
  }

  mensajeEstado.textContent = "Consultando microservicios...";
  mensajeEstado.classList.remove("panel-seleccion__estado--error");

  try {
    const respuesta = await fetch(`${URL_GATEWAY}/api/resumen/${codigoPais}`);
    if (!respuesta.ok) throw new Error("El Gateway respondió con error");

    const datos = await respuesta.json();
    pintarResultado(datos);

    mensajeEstado.textContent = "Datos actualizados correctamente.";
  } catch (error) {
    console.error(error);
    mensajeEstado.textContent = "Ocurrió un error al consultar los microservicios.";
    mensajeEstado.classList.add("panel-seleccion__estado--error");
    comparador.hidden = true;
  }
}

/**
 * Devuelve un emoji de clima según el código de tiempo y si es de día o noche.
 * Open-Meteo da "weather_code" pero como pedimos solo temperatura, inferimos
 * un ícono razonable a partir de la temperatura y la hora (día/noche).
 */
function obtenerIconoClima(temperaturaC, esDeDia) {
  if (temperaturaC === null || temperaturaC === undefined) return "❓";
  if (temperaturaC >= 30) return esDeDia ? "🔥" : "🌙";
  if (temperaturaC >= 22) return esDeDia ? "☀️" : "🌤️";
  if (temperaturaC >= 14) return esDeDia ? "⛅" : "☁️";
  if (temperaturaC >= 5) return "🌥️";
  return "❄️";
}

/**
 * Determina si, según la hora local (formato HH:MM:SS), es de día (6am-6pm)
 * o de noche, para mostrar un ícono de sol o luna junto al reloj.
 */
function esHorarioDiurno(horaExactaTexto) {
  const horas = parseInt(horaExactaTexto.split(":")[0], 10);
  return horas >= 6 && horas < 18;
}

/**
 * Toma la respuesta combinada del Gateway y la pinta en las tarjetas.
 */
function pintarResultado(datos) {
  const { paisSeleccionado, nicaragua, diferenciaHoras, mensajeDiferencia } = datos;

  // --- País seleccionado ---
  document.getElementById("banderaPais").textContent = paisSeleccionado.bandera || "🌎";
  document.getElementById("nombrePais").textContent = paisSeleccionado.nombre;
  document.getElementById("horaPais").textContent = paisSeleccionado.hora.horaExacta;
  document.getElementById("fechaPais").textContent = paisSeleccionado.hora.fechaHoraLegible;

  const esDiaPais = esHorarioDiurno(paisSeleccionado.hora.horaExacta);
  document.getElementById("iconoDiaNochePais").textContent = esDiaPais ? "☀️" : "🌙";

  pintarClima(paisSeleccionado.clima, esDiaPais, {
    temp: "tempPais",
    sensacion: "sensacionPais",
    humedad: "humedadPais",
    viento: "vientoPais",
    icono: "iconoClimaPais",
  });

  // --- Nicaragua ---
  document.getElementById("horaNicaragua").textContent = nicaragua.hora.horaExacta;
  document.getElementById("fechaNicaragua").textContent = nicaragua.hora.fechaHoraLegible;

  const esDiaNicaragua = esHorarioDiurno(nicaragua.hora.horaExacta);
  document.getElementById("iconoDiaNocheNicaragua").textContent = esDiaNicaragua ? "☀️" : "🌙";

  pintarClima(nicaragua.clima, esDiaNicaragua, {
    temp: "tempNicaragua",
    sensacion: "sensacionNicaragua",
    humedad: "humedadNicaragua",
    viento: "vientoNicaragua",
    icono: "iconoClimaNicaragua",
  });

  // --- Diferencia horaria ---
  document.getElementById("textoDiferencia").textContent =
    `${mensajeDiferencia} (${diferenciaHoras >= 0 ? "+" : ""}${diferenciaHoras}h)`;

  comparador.hidden = false;

  // Pequeña animación de actualización (clase que se quita y pone para
  // reiniciar la transición CSS cada vez que cambian los datos)
  document.querySelectorAll(".tarjeta").forEach((tarjeta) => {
    tarjeta.classList.remove("tarjeta--actualizada");
    requestAnimationFrame(() => tarjeta.classList.add("tarjeta--actualizada"));
  });
}

function pintarClima(clima, esDeDia, idsElementos) {
  if (clima.error) {
    document.getElementById(idsElementos.temp).textContent = "N/D";
    document.getElementById(idsElementos.sensacion).textContent = "Clima no disponible";
    document.getElementById(idsElementos.humedad).textContent = "";
    document.getElementById(idsElementos.viento).textContent = "";
    document.getElementById(idsElementos.icono).textContent = "❓";
    return;
  }

  document.getElementById(idsElementos.temp).textContent =
    `${Math.round(clima.temperaturaActual)}°C`;
  document.getElementById(idsElementos.sensacion).textContent =
    `Sensación: ${Math.round(clima.sensacionTermica)}°C`;
  document.getElementById(idsElementos.humedad).textContent =
    `Humedad: ${clima.humedadRelativa}%`;
  document.getElementById(idsElementos.viento).textContent =
    `Viento: ${clima.velocidadViento} km/h`;
  document.getElementById(idsElementos.icono).textContent =
    obtenerIconoClima(clima.temperaturaActual, esDeDia);
}

// Eventos
selectorPais.addEventListener("change", (evento) => {
  consultarResumen(evento.target.value);
});

// Iniciar
cargarPaises();
