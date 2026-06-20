/**
 * MICROSERVICIO DE HORA
 * ------------------------------------------------------------
 * Responsabilidad única: calcular la hora actual de un país
 * (a partir de su timezone IANA) y la diferencia horaria
 * respecto a Nicaragua.
 *
 * No depende de ninguna API externa: usa el motor de Internationalización
 * (Intl) que ya viene incluido en Node.js / JavaScript, por lo tanto
 * es rápido y nunca se "cae" por culpa de un servicio externo.
 *
 * Puerto: 3002
 *
 * Endpoint:
 *   GET /hora?timezone=America/Managua
 *   GET /hora?timezone=Asia/Tokyo&comparar=America/Managua
 */
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3002;
const TIMEZONE_NICARAGUA = "America/Managua";

app.get("/health", (req, res) => {
  res.json({ servicio: "hora", estado: "ok" });
});

/**
 * Obtiene el offset UTC (en minutos) de una timezone en el momento actual.
 * Esto es lo que permite calcular la diferencia horaria entre dos países,
 * tomando en cuenta automáticamente el horario de verano (DST) si aplica.
 */
function obtenerOffsetMinutos(timezone, fecha = new Date()) {
  // Truco: formateamos la misma fecha en UTC y en la timezone deseada,
  // y comparamos la diferencia en milisegundos.
  const fechaUTC = new Date(fecha.toLocaleString("en-US", { timeZone: "UTC" }));
  const fechaTZ = new Date(fecha.toLocaleString("en-US", { timeZone: timezone }));
  return (fechaTZ.getTime() - fechaUTC.getTime()) / (1000 * 60); // minutos
}

/**
 * Devuelve un objeto con la hora formateada de una timezone específica.
 */
function obtenerHoraDeTimezone(timezone) {
  const ahora = new Date();

  const formateador = new Intl.DateTimeFormat("es-NI", {
    timeZone: timezone,
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  const horaISO = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(ahora);

  return {
    timezone,
    fechaHoraLegible: formateador.format(ahora),
    horaExacta: horaISO,
    offsetMinutos: obtenerOffsetMinutos(timezone, ahora),
  };
}

/**
 * GET /hora?timezone=Asia/Tokyo
 * Devuelve la hora de la timezone solicitada + la hora de Nicaragua
 * + la diferencia horaria entre ambas (en horas, con signo).
 */
app.get("/hora", (req, res) => {
  const { timezone } = req.query;

  if (!timezone) {
    return res.status(400).json({ error: "Debe enviar el parámetro 'timezone'" });
  }

  try {
    const horaPais = obtenerHoraDeTimezone(timezone);
    const horaNicaragua = obtenerHoraDeTimezone(TIMEZONE_NICARAGUA);

    // Diferencia horaria = (offset del país - offset de Nicaragua) en horas
    const diferenciaHoras = (horaPais.offsetMinutos - horaNicaragua.offsetMinutos) / 60;

    res.json({
      pais: horaPais,
      nicaragua: horaNicaragua,
      diferenciaHoras: diferenciaHoras,
      mensajeDiferencia:
        diferenciaHoras === 0
          ? "Misma hora que Nicaragua"
          : diferenciaHoras > 0
          ? `${Math.abs(diferenciaHoras)} hora(s) ADELANTE de Nicaragua`
          : `${Math.abs(diferenciaHoras)} hora(s) ATRÁS de Nicaragua`,
    });
  } catch (error) {
    // Esto pasa si el timezone enviado no es un identificador IANA válido
    res.status(400).json({ error: `Timezone inválido: ${timezone}` });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Microservicio de HORA corriendo en http://localhost:${PORT}`);
});
