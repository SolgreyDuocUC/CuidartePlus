const PG_BAD_INPUT_CODES = new Set([
  "22P02", // invalid_text_representation (e.g. invalid input syntax for type bigint)
  "22003", // numeric_value_out_of_range
  "22007", // invalid_datetime_format
  "22008", // datetime_field_overflow
  "23502", // not_null_violation
  "23503", // foreign_key_violation
  "23505", // unique_violation
  "23514", // check_violation
]);

/**
 * Middleware global de manejo de errores.
 * Registra el detalle completo en el servidor y devuelve un mensaje genérico al cliente
 * sin exponer trazas, consultas ni errores internos de PostgreSQL.
 */
function errorHandler(err, req, res, next) {
  console.error("[Error interno]", {
    method: req.method,
    path: req.originalUrl,
    code: err?.code,
    message: err?.message,
    stack: err?.stack,
  });

  if (res.headersSent) {
    return next(err);
  }

  const isBadInput =
    PG_BAD_INPUT_CODES.has(err?.code) ||
    err?.name === "MulterError" ||
    err?.status === 400 ||
    err?.type === "entity.parse.failed" ||
    err instanceof SyntaxError;

  const statusCode = isBadInput ? 400 : err?.status >= 400 && err?.status < 600 ? err.status : 500;

  return res.status(statusCode).json({
    mensaje: "Error interno o parámetro inválido",
    error: statusCode === 400 ? "Parámetro inválido" : "Error interno del servidor",
  });
}

module.exports = errorHandler;

