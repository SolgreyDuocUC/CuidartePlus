/**
 * Extrae y valida parámetros de paginación desde req.query.
 * Soporta `page` + `limit`, o `offset` + `limit`.
 */
function parsePagination(query = {}, defaultLimit = 20, maxLimit = 100) {
  const parsedLimit = Number.parseInt(query.limit, 10);
  const limit =
    Number.isFinite(parsedLimit) && parsedLimit > 0
      ? Math.min(parsedLimit, maxLimit)
      : defaultLimit;

  const parsedPage = Number.parseInt(query.page, 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const parsedOffset = Number.parseInt(query.offset, 10);
  const offset =
    Number.isFinite(parsedOffset) && parsedOffset >= 0
      ? parsedOffset
      : (page - 1) * limit;

  return { limit, offset, page };
}

function setPaginationHeaders(res, { total, page, limit }) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  res.set({
    "X-Total-Count": String(total),
    "X-Page": String(page),
    "X-Limit": String(limit),
    "X-Total-Pages": String(totalPages),
  });
}

module.exports = { parsePagination, setPaginationHeaders };

