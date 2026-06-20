/**
 * API GATEWAY
 * ------------------------------------------------------------
 * Es el ÚNICO punto de entrada que consulta el frontend.
 * Su trabajo es orquestar (llamar y combinar) las respuestas de
 * los 3 microservicios independientes:
 *
 *    - servicio-paises  (puerto 3001)
 *    - servicio-hora     (puerto 3002)
 *    - servicio-clima    (puerto 3003)
 *
 * Esto es un patrón clásico de microservicios: el frontend NUNCA
 * habla directamente con cada microservicio, sino que pasa siempre
 * por el Gateway. Así, si un microservicio cambia de dirección o
 * de tecnología internamente, el frontend no se entera ni se rompe.
 *
 * Puerto: 3000
 */
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Direcciones de cada microservicio (en un entorno real, estarían
// en variables de entorno, no escritas directamente en el código)
const URL_SERVICIO_PAISES = process.env.URL_PAISES || "http://localhost:3001";
const URL_SERVICIO_HORA = process.env.URL_HORA || "http://localhost:3002";
const URL_SERVICIO_CLIMA = process.env.URL_CLIMA || "http://localhost:3003";

app.get("/health", (req, res) => {
  res.json({ servicio: "gateway", estado: "ok" });
});

/**
 * GET /api/paises
 * Simplemente reenvía la solicitud al microservicio de países.
 * El frontend usa esto para llenar el <select> con la lista de países.
 */
app.get("/api/paises", async (req, res) => {
  try {
    const respuesta = await fetch(`${URL_SERVICIO_PAISES}/paises`);
    const datos = await respuesta.json();
    res.json(datos);
  } catch (error) {
    res.status(502).json({ error: "No se pudo contactar al microservicio de países" });
  }
});

/**
 * GET /api/resumen/:codigoPais
 * Este es el endpoint principal que usa el frontend.
 * Orquesta los 3 microservicios:
 *   1. Pide los datos del país seleccionado (timezone, coordenadas)
 *   2. Pide los datos de Nicaragua (timezone, coordenadas)
 *   3. Con esos datos, pide la hora (incluye diferencia horaria)
 *   4. Pide el clima del país seleccionado
 *   5. Pide el clima de Nicaragua
 *   6. Combina todo en una sola respuesta para el frontend
 */
app.get("/api/resumen/:codigoPais", async (req, res) => {
  const codigoPais = req.params.codigoPais.toUpperCase();

  try {
    // Paso 1: obtener datos del país seleccionado y de Nicaragua en paralelo
    const [respPais, respNicaragua] = await Promise.all([
      fetch(`${URL_SERVICIO_PAISES}/paises/${codigoPais}`),
      fetch(`${URL_SERVICIO_PAISES}/paises/NI`),
    ]);

    if (!respPais.ok) {
      return res.status(404).json({ error: `País '${codigoPais}' no encontrado en el catálogo` });
    }

    const datosPais = await respPais.json();
    const datosNicaragua = await respNicaragua.json();

    // Paso 2: con la timezone del país, pedir la hora (el microservicio de
    // hora ya calcula internamente la diferencia contra Nicaragua)
    // y en paralelo pedir el clima de ambos países.
    const [respHora, respClimaPais, respClimaNicaragua] = await Promise.all([
      fetch(`${URL_SERVICIO_HORA}/hora?timezone=${encodeURIComponent(datosPais.timezone)}`),
      fetch(`${URL_SERVICIO_CLIMA}/clima?lat=${datosPais.lat}&lon=${datosPais.lon}`),
      fetch(`${URL_SERVICIO_CLIMA}/clima?lat=${datosNicaragua.lat}&lon=${datosNicaragua.lon}`),
    ]);

    const datosHora = await respHora.json();
    const datosClimaPais = await respClimaPais.json();
    const datosClimaNicaragua = await respClimaNicaragua.json();

    // Paso 3: combinar todo en una sola respuesta clara para el frontend
    res.json({
      paisSeleccionado: {
        ...datosPais,
        hora: datosHora.pais,
        clima: datosClimaPais,
      },
      nicaragua: {
        ...datosNicaragua,
        hora: datosHora.nicaragua,
        clima: datosClimaNicaragua,
      },
      diferenciaHoras: datosHora.diferenciaHoras,
      mensajeDiferencia: datosHora.mensajeDiferencia,
    });
  } catch (error) {
    console.error("Error en el Gateway:", error.message);
    res.status(500).json({ error: "Error orquestando los microservicios", detalle: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`✅ API GATEWAY corriendo en http://localhost:${PORT}`);
  console.log(`   -> Países conectado en: ${URL_SERVICIO_PAISES}`);
  console.log(`   -> Hora conectado en:    ${URL_SERVICIO_HORA}`);
  console.log(`   -> Clima conectado en:   ${URL_SERVICIO_CLIMA}`);
});
