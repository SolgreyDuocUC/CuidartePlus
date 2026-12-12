/**
 * Normaliza un RUT/RUN removiendo los puntos y espacios, y dejando el dígito verificador en mayúscula.
 * Ejemplo: "12.345.678-k" -> "12345678-K"
 */
function normalizeRut(rut) {
  if (!rut || typeof rut !== "string") return rut;
  return rut.replace(/\./g, "").replace(/\s+/g, "").toUpperCase();
}

/**
 * Valida un RUN/RUT chileno usando el algoritmo Módulo 11.
 */
function isValidRut(rut) {
  if (!rut || typeof rut !== "string") return false;
  const cleaned = normalizeRut(rut);
  if (!/^[0-9]{1,8}-[0-9K]$/.test(cleaned)) return false;

  const [body, dv] = cleaned.split("-");
  let sum = 0;
  let multiplier = 2;

  for (let i = body.length - 1; i >= 0; i--) {
    sum += Number(body[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }

  const remainder = 11 - (sum % 11);
  const expectedDv =
    remainder === 11 ? "0" : remainder === 10 ? "K" : String(remainder);

  return dv === expectedDv;
}

module.exports = {
  normalizeRut,
  isValidRut,
};
