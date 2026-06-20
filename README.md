# Hora y Clima Mundial — Sistema con Microservicios

Sistema web que permite seleccionar un país y consultar su **hora actual**, su **temperatura actual**, y compararlas siempre contra **Nicaragua**, incluyendo la **diferencia horaria** entre ambos.

Construido con una arquitectura de **microservicios + API Gateway + APIs externas**.

---

## 1. Arquitectura

```
                         ┌─────────────────────┐
   Usuario (navegador) ─▶│   FRONTEND (HTML/JS) │
                         └──────────┬───────────┘
                                    │  fetch()
                                    ▼
                         ┌─────────────────────┐
                         │   API GATEWAY :3000  │  ← único punto de entrada
                         └──────────┬───────────┘
                  ┌─────────────────┼─────────────────┐
                  ▼                 ▼                 ▼
        ┌──────────────────┐ ┌──────────────┐ ┌──────────────────┐
        │ Microservicio     │ │ Microservicio │ │ Microservicio     │
        │ PAÍSES      :3001 │ │ HORA    :3002 │ │ CLIMA       :3003 │
        │ (catálogo local)  │ │ (cálculo Intl) │ │ (API externa)     │
        └──────────────────┘ └──────────────┘ └─────────┬─────────┘
                                                          ▼
                                            API externa: Open-Meteo
                                          (https://open-meteo.com)
```

### ¿Por qué esta arquitectura?

| Microservicio | Responsabilidad única | ¿Usa API externa? |
|---|---|---|
| **Países** | Mantiene el catálogo de países (código, nombre, zona horaria IANA, coordenadas) | No, datos propios |
| **Hora** | Calcula la hora actual de cualquier zona horaria y la diferencia contra Nicaragua | No, usa el motor `Intl` nativo de JavaScript (más confiable que depender de una API externa de hora, que puede caerse) |
| **Clima** | Consulta la temperatura actual según coordenadas | Sí, [Open-Meteo](https://open-meteo.com) (gratuita, sin necesidad de API key) |
| **Gateway** | Único punto de contacto del frontend; combina las respuestas de los 3 microservicios en una sola | No directamente, pero orquesta a los que sí la usan |

Cada microservicio:
- Corre en su **propio proceso** y **puerto independiente**.
- Tiene su **propio `package.json`** (sus propias dependencias).
- Puede levantarse, detenerse o reemplazarse **sin afectar a los demás**.
- Se comunica vía **HTTP + JSON** (API REST), que es el estándar para microservicios.

---

## 2. Requisitos previos

- [Node.js](https://nodejs.org/) versión 18 o superior (incluye `fetch` nativo).
- Conexión a internet (para el microservicio de Clima).

Verifica tu versión de Node:
```bash
node -v
```

---

## 3. Instalación

Desde la carpeta raíz del proyecto, instala las dependencias de **cada microservicio** (son independientes entre sí):

```bash
cd servicio-paises && npm install && cd ..
cd servicio-hora && npm install && cd ..
cd servicio-clima && npm install && cd ..
cd gateway && npm install && cd ..
```

---

## 4. Ejecución

Debes abrir **4 terminales distintas** (una por cada microservicio + el gateway), ya que cada uno es un proceso independiente. Esto es intencional: así se ve claramente que son servicios separados.

**Terminal 1 — Microservicio de Países:**
```bash
cd servicio-paises
npm start
```

**Terminal 2 — Microservicio de Hora:**
```bash
cd servicio-hora
npm start
```

**Terminal 3 — Microservicio de Clima:**
```bash
cd servicio-clima
npm start
```

**Terminal 4 — API Gateway** (levantar de último, después de los 3 anteriores):
```bash
cd gateway
npm start
```

Cuando los 4 estén corriendo, verás algo como:
```
✅ Microservicio de PAÍSES corriendo en http://localhost:3001
✅ Microservicio de HORA corriendo en http://localhost:3002
✅ Microservicio de CLIMA corriendo en http://localhost:3003
✅ API GATEWAY corriendo en http://localhost:3000
```

### Abrir el frontend

Simplemente abre el archivo `frontend/index.html` directamente en tu navegador (doble clic), o sírvelo con cualquier servidor estático, por ejemplo:

```bash
cd frontend
npx serve .
```

---

## 5. Cómo probarlo sin frontend (opcional, para la defensa de la tarea)

Puedes demostrar que los microservicios funcionan de forma independiente usando `curl` o el navegador:

```bash
# Health check de cada servicio
curl http://localhost:3001/health
curl http://localhost:3002/health
curl http://localhost:3003/health
curl http://localhost:3000/health

# Lista de países (vía Gateway)
curl http://localhost:3000/api/paises

# Resumen completo de un país comparado con Nicaragua (vía Gateway)
curl http://localhost:3000/api/resumen/JP    # Japón
curl http://localhost:3000/api/resumen/ES    # España
curl http://localhost:3000/api/resumen/US    # Estados Unidos

# Probar un microservicio de forma AISLADA (sin pasar por el Gateway)
curl "http://localhost:3002/hora?timezone=Asia/Tokyo"
curl "http://localhost:3003/clima?lat=12.1364&lon=-86.2514"
```

Esto es justamente lo que se espera poder demostrar en una arquitectura de microservicios: **cada pieza funciona y se puede probar por separado**, y el Gateway es quien las une.

---

## 6. Estructura de carpetas

```
sistema-mundial/
├── servicio-paises/      → Microservicio 1: catálogo de países
│   ├── index.js
│   ├── paises.js
│   └── package.json
├── servicio-hora/        → Microservicio 2: cálculo de hora y diferencia horaria
│   ├── index.js
│   └── package.json
├── servicio-clima/       → Microservicio 3: consulta de clima (Open-Meteo)
│   ├── index.js
│   └── package.json
├── gateway/               → API Gateway: orquesta los 3 microservicios
│   ├── index.js
│   └── package.json
├── frontend/              → Interfaz web (HTML/CSS/JS puro)
│   ├── index.html
│   ├── estilos.css
│   └── script.js
└── README.md
```

---

## 7. Ampliar el catálogo de países

Para agregar más países, solo edita `servicio-paises/paises.js` y agrega un objeto con esta forma:

```js
{ codigo: "PE", nombre: "Perú", timezone: "America/Lima", lat: -12.0464, lon: -77.0428 }
```

El `codigo` debe ser único, y el `timezone` debe ser un identificador IANA válido (puedes consultar la lista oficial en [Wikipedia - List of tz database time zones](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones)).

No necesitas modificar ningún otro microservicio: el catálogo se reparte automáticamente al resto del sistema a través del Gateway.

---

## 8. Notas técnicas para la sustentación

- **¿Por qué no se usó una API externa para la hora?** Se evaluó WorldTimeAPI, pero presenta historial de caídas e inestabilidad. Para una entrega académica que depende de una demo en vivo, es más robusto calcular la hora localmente usando el estándar `Intl.DateTimeFormat` de JavaScript (que internamente usa la base de datos IANA de zonas horarias), evitando un punto de fallo externo innecesario.
- **¿Por qué Open-Meteo para el clima?** Es gratuita, no requiere registro ni API key, y es ampliamente usada en proyectos académicos y reales.
- **Patrón aplicado:** API Gateway + microservicios independientes comunicados por HTTP/REST, cada uno con responsabilidad única (Single Responsibility), siguiendo buenas prácticas de arquitecturas distribuidas.
