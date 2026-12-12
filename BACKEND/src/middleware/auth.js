const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "inseguro";

// Lista negra en memoria: token -> timestamp de expiración en ms
const revokedTokens = new Map();

function cleanupExpiredTokens() {
  const now = Date.now();
  for (const [token, expiresAt] of revokedTokens.entries()) {
    if (expiresAt <= now) {
      revokedTokens.delete(token);
    }
  }
}

/**
 * Agrega un token JWT a la lista negra hasta su expiración.
 */
function revokeToken(token, expSeconds) {
  if (!token) return;
  cleanupExpiredTokens();
  const expiresAt = expSeconds ? expSeconds * 1000 : Date.now() + 30 * 60 * 1000;
  revokedTokens.set(token, expiresAt);
}

/**
 * Verifica si un token JWT fue revocado.
 */
function isTokenRevoked(token) {
  if (!token) return false;
  const expiresAt = revokedTokens.get(token);
  if (!expiresAt) return false;
  if (expiresAt <= Date.now()) {
    revokedTokens.delete(token);
    return false;
  }
  return true;
}

function extractBearerToken(req) {
  const auth = req.headers.authorization || "";
  if (!auth.startsWith("Bearer ")) return null;
  return auth.substring(7).trim() || null;
}

/**
 * Verifica el JWT del header Authorization y rechaza tokens revocados.
 */
function getUserFromAuthHeader(req) {
  const token = extractBearerToken(req);
  if (!token || isTokenRevoked(token)) return null;
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

/**
 * Middleware Express para proteger rutas con JWT y lista de revocación.
 */
function authMiddleware(req, res, next) {
  const authUser = getUserFromAuthHeader(req);
  if (!authUser) {
    return res.status(401).json({
      error: "No autorizado",
      glosa: "Token inválido o revocado",
    });
  }
  req.user = authUser;
  next();
}

module.exports = {
  authMiddleware,
  extractBearerToken,
  getUserFromAuthHeader,
  revokeToken,
  isTokenRevoked,
};

