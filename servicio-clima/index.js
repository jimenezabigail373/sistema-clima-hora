/**
 * MICROSERVICIO DE CLIMA
 * ------------------------------------------------------------
 * Responsabilidad única: dado un par de coordenadas (latitud, longitud),
 * consultar la API EXTERNA Open-Meteo y devolver la temperatura actual.
 *
 * Open-Meteo se usa porque es gratuita, no requiere API key,
 * y es estable para fines académicos.
 * Documentación: https://open-meteo.com/
 *
 * Puerto: 3003
 *
 * Endpoint:
 *   GET /clima?lat=12.1364&lon=-86.2514
 */
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3003;
const OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast";

app.get("/health", (req, res) => {
  res.json({ servicio: "clima", estado: "ok" });
});

/**
 * GET /clima?lat=...&lon=...
 * Llama a la API externa Open-Meteo y devuelve la temperatura actual,
 * sensación térmica, humedad y velocidad del viento.
 */
app.get("/clima", async (req, res) => {
  const { lat, lon } = req.query;

  if (!lat || !lon) {
    return res.status(400).json({ error: "Debe enviar los parámetros 'lat' y 'lon'" });
  }

  try {
    const url = `${OPEN_METEO_URL}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m&timezone=auto`;

    const respuesta = await fetch(url);

    if (!respuesta.ok) {
      throw new Error(`Open-Meteo respondió con estado ${respuesta.status}`);
    }

    const datos = await respuesta.json();

    res.json({
      latitud: datos.latitude,
      longitud: datos.longitude,
      temperaturaActual: datos.current.temperature_2m,
      unidadTemperatura: datos.current_units.temperature_2m,
      sensacionTermica: datos.current.apparent_temperature,
      humedadRelativa: datos.current.relative_humidity_2m,
      velocidadViento: datos.current.wind_speed_10m,
      horaConsulta: datos.current.time,
    });
  } catch (error) {
    console.error("Error consultando Open-Meteo:", error.message);
    res.status(502).json({
      error: "No se pudo obtener el clima desde la API externa (Open-Meteo)",
      detalle: error.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Microservicio de CLIMA corriendo en http://localhost:${PORT}`);
});
