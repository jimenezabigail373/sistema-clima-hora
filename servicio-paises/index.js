/**
 * MICROSERVICIO DE PAÍSES
 * ------------------------------------------------------------
 * Responsabilidad única: exponer el catálogo de países disponibles
 * y los datos necesarios (timezone, coordenadas) para que otros
 * microservicios (hora, clima) puedan trabajar con ellos.
 *
 * Puerto: 3001
 *
 * Endpoints:
 *   GET /paises            -> lista todos los países
 *   GET /paises/:codigo    -> detalle de un país por su código ISO
 */
const express = require("express");
const cors = require("cors");
const paises = require("./paises");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

// Health check: útil para que el Gateway u otros servicios verifiquen que está vivo
app.get("/health", (req, res) => {
  res.json({ servicio: "paises", estado: "ok" });
});

// Lista completa de países
app.get("/paises", (req, res) => {
  res.json(paises);
});

// Detalle de un país específico
app.get("/paises/:codigo", (req, res) => {
  const codigo = req.params.codigo.toUpperCase();
  const pais = paises.find((p) => p.codigo === codigo);

  if (!pais) {
    return res.status(404).json({ error: `País con código '${codigo}' no encontrado` });
  }

  res.json(pais);
});

app.listen(PORT, () => {
  console.log(`✅ Microservicio de PAÍSES corriendo en http://localhost:${PORT}`);
});
