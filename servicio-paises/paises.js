/**
 * Catálogo de países.
 * Cada país tiene:
 *  - codigo: código ISO usado como identificador
 *  - nombre: nombre para mostrar en el frontend
 *  - timezone: identificador IANA (usado para calcular la hora local)
 *  - lat / lon: coordenadas de la capital (usadas para consultar el clima)
 *
 * NOTA ACADÉMICA: esta lista se puede ampliar fácilmente agregando
 * más objetos siguiendo la misma estructura.
 */
const paises = [
  { codigo: "NI", nombre: "Nicaragua",        bandera: "🇳🇮", timezone: "America/Managua",      lat: 12.1364, lon: -86.2514 },
  { codigo: "US", nombre: "Estados Unidos",   bandera: "🇺🇸", timezone: "America/New_York",     lat: 38.9072, lon: -77.0369 },
  { codigo: "MX", nombre: "México",           bandera: "🇲🇽", timezone: "America/Mexico_City",  lat: 19.4326, lon: -99.1332 },
  { codigo: "ES", nombre: "España",           bandera: "🇪🇸", timezone: "Europe/Madrid",        lat: 40.4168, lon: -3.7038  },
  { codigo: "AR", nombre: "Argentina",        bandera: "🇦🇷", timezone: "America/Argentina/Buenos_Aires", lat: -34.6037, lon: -58.3816 },
  { codigo: "CO", nombre: "Colombia",         bandera: "🇨🇴", timezone: "America/Bogota",       lat: 4.7110,  lon: -74.0721 },
  { codigo: "CR", nombre: "Costa Rica",       bandera: "🇨🇷", timezone: "America/Costa_Rica",   lat: 9.9281,  lon: -84.0907 },
  { codigo: "HN", nombre: "Honduras",         bandera: "🇭🇳", timezone: "America/Tegucigalpa",  lat: 14.0723, lon: -87.1921 },
  { codigo: "SV", nombre: "El Salvador",      bandera: "🇸🇻", timezone: "America/El_Salvador",  lat: 13.6929, lon: -89.2182 },
  { codigo: "GT", nombre: "Guatemala",        bandera: "🇬🇹", timezone: "America/Guatemala",    lat: 14.6349, lon: -90.5069 },
  { codigo: "PA", nombre: "Panamá",           bandera: "🇵🇦", timezone: "America/Panama",       lat: 8.9824,  lon: -79.5199 },
  { codigo: "BR", nombre: "Brasil",           bandera: "🇧🇷", timezone: "America/Sao_Paulo",    lat: -23.5505, lon: -46.6333 },
  { codigo: "CL", nombre: "Chile",            bandera: "🇨🇱", timezone: "America/Santiago",     lat: -33.4489, lon: -70.6693 },
  { codigo: "JP", nombre: "Japón",            bandera: "🇯🇵", timezone: "Asia/Tokyo",           lat: 35.6762, lon: 139.6503 },
  { codigo: "CN", nombre: "China",            bandera: "🇨🇳", timezone: "Asia/Shanghai",        lat: 39.9042, lon: 116.4074 },
  { codigo: "FR", nombre: "Francia",          bandera: "🇫🇷", timezone: "Europe/Paris",         lat: 48.8566, lon: 2.3522   },
  { codigo: "DE", nombre: "Alemania",         bandera: "🇩🇪", timezone: "Europe/Berlin",        lat: 52.5200, lon: 13.4050  },
  { codigo: "GB", nombre: "Reino Unido",      bandera: "🇬🇧", timezone: "Europe/London",        lat: 51.5072, lon: -0.1276  },
  { codigo: "AU", nombre: "Australia",        bandera: "🇦🇺", timezone: "Australia/Sydney",     lat: -33.8688, lon: 151.2093 },
  { codigo: "IN", nombre: "India",            bandera: "🇮🇳", timezone: "Asia/Kolkata",         lat: 28.6139, lon: 77.2090  },
  { codigo: "CA", nombre: "Canadá",           bandera: "🇨🇦", timezone: "America/Toronto",      lat: 45.4215, lon: -75.6972 },
  { codigo: "RU", nombre: "Rusia",            bandera: "🇷🇺", timezone: "Europe/Moscow",        lat: 55.7558, lon: 37.6173  },
  { codigo: "EG", nombre: "Egipto",           bandera: "🇪🇬", timezone: "Africa/Cairo",         lat: 30.0444, lon: 31.2357  },
  { codigo: "ZA", nombre: "Sudáfrica",        bandera: "🇿🇦", timezone: "Africa/Johannesburg",  lat: -25.7479, lon: 28.2293 },
  { codigo: "KR", nombre: "Corea del Sur",    bandera: "🇰🇷", timezone: "Asia/Seoul",           lat: 37.5665, lon: 126.9780 },
];

module.exports = paises;
