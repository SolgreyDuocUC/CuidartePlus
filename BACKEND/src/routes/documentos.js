const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const express = require("express");
const multer = require("multer");
const { pool } = require("../db");
const { getUserFromAuthHeader } = require("../middleware/auth");

const router = express.Router();

const uploadsDir = path.join(__dirname, "..", "..", "uploads", "documentos");
fs.mkdirSync(uploadsDir, { recursive: true });

const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx",
  ".jpg",
  ".jpeg",
  ".png",
]);

const ALLOWED_MIMES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "image/jpeg",
  "image/jpg",
  "image/png",
]);

const MIME_BY_EXTENSION = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
};

let storageSchemaReadyPromise = null;
function ensureDocumentStorageSchema() {
  if (!storageSchemaReadyPromise) {
    storageSchemaReadyPromise = pool
      .query(
        `ALTER TABLE documentos_examen ADD COLUMN IF NOT EXISTS ruta_archivo TEXT;
         ALTER TABLE documentos_examen ALTER COLUMN documento DROP NOT NULL;`
      )
      .catch((err) => {
        storageSchemaReadyPromise = null;
        throw err;
      });
  }
  return storageSchemaReadyPromise;
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const isValidExt = ALLOWED_EXTENSIONS.has(ext);
    const isValidMime = ALLOWED_MIMES.has(file.mimetype);

    if (isValidExt && isValidMime) {
      cb(null, true);
    } else {
      const err = new Error(
        "Tipo de archivo no permitido. Solo se permiten PDF, DOC, PPT, JPG o PNG"
      );
      err.status = 400;
      cb(err, false);
    }
  },
});

function removeUploadedFileQuietly(filePath) {
  if (!filePath) return;
  fs.promises.unlink(filePath).catch(() => {});
}

function requireRole(req, allowedRoles) {
  const authUser = getUserFromAuthHeader(req);
  if (!authUser) {
    return Promise.resolve({ error: "No autorizado", status: 401 });
  }

  return pool
    .query(
      `SELECT r.nombre 
       FROM usuario_roles ur
       JOIN roles r ON r.id = ur.rol_id
       WHERE ur.usuario_id = $1`,
      [authUser.usuarioId]
    )
    .then((result) => {
      const userRoles = result.rows.map((r) => r.nombre);
      const hasRole = allowedRoles.some((role) => userRoles.includes(role));
      if (!hasRole) {
        return { error: "No autorizado", status: 403 };
      }
      return { authUser, userRoles };
    })
    .catch(() => {
      return { error: "Error al verificar roles", status: 500 };
    });
}

async function authorizeUpload(req, res, next) {
  try {
    const authCheck = await requireRole(req, ["medico", "admin"]);
    if (authCheck.error) {
      return res.status(authCheck.status).json({
        error: authCheck.error,
        glosa: "No tiene permisos para realizar esta acción",
      });
    }
    req.authCheck = authCheck;
    next();
  } catch (err) {
    next(err);
  }
}

// Subir documento de examen (médico y admin)
router.post(
  "/",
  authorizeUpload,
  upload.single("documento"),
  async (req, res, next) => {
    try {
      await ensureDocumentStorageSchema();
      const { authUser } = req.authCheck;
      const { examen_medico_id, paciente_id } = req.body;

      if (!examen_medico_id || !paciente_id) {
        removeUploadedFileQuietly(req.file?.path);
        return res.status(400).json({
          error: "Error de validación",
          glosa: "examen_medico_id y paciente_id son requeridos",
        });
      }

      if (!req.file) {
        return res.status(400).json({
          error: "Error de validación",
          glosa: "Debe subir un documento",
        });
      }

      const result = await pool.query(
        `INSERT INTO documentos_examen (
          examen_medico_id, paciente_id, documento, ruta_archivo, nombre_archivo
        ) VALUES ($1, $2, NULL, $3, $4) RETURNING id, nombre_archivo, ruta_archivo, created_at`,
        [examen_medico_id, paciente_id, req.file.filename, req.file.originalname]
      );

      const documento = result.rows[0];

      await pool.query(
        "INSERT INTO auditoria (usuario_id, accion) VALUES ($1, $2)",
        [
          authUser?.usuarioId || null,
          `DOCUMENTOS_CREAR: subió documento "${documento.nombre_archivo}" para examen ID ${examen_medico_id}`,
        ]
      );

      res.status(201).json({ documento });
    } catch (err) {
      removeUploadedFileQuietly(req.file?.path);
      next(err);
    }
  }
);

// Obtener documentos de un examen (médico, admin y paciente)
router.get("/examen/:examen_id", async (req, res, next) => {
  try {
    const authUser = getUserFromAuthHeader(req);

    if (!authUser) {
      return res.status(401).json({
        error: "No autorizado",
        glosa: "Token inválido",
      });
    }

    const userRolesResult = await pool.query(
      `SELECT r.nombre 
       FROM usuario_roles ur
       JOIN roles r ON r.id = ur.rol_id
       WHERE ur.usuario_id = $1`,
      [authUser.usuarioId]
    );
    const userRoles = userRolesResult.rows.map((r) => r.nombre);

    if (userRoles.includes("paciente") && !userRoles.includes("medico") && !userRoles.includes("admin")) {
      const examenResult = await pool.query(
        `SELECT em.paciente_id, p.usuario_id 
         FROM examen_medico em
         JOIN pacientes p ON p.id = em.paciente_id
         WHERE em.id = $1`,
        [req.params.examen_id]
      );
      if (
        examenResult.rows.length === 0 ||
        examenResult.rows[0].usuario_id !== authUser.usuarioId
      ) {
        return res.status(403).json({
          error: "No autorizado",
          glosa: "Solo puede ver sus propios documentos",
        });
      }
    } else if (!userRoles.includes("medico") && !userRoles.includes("admin")) {
      return res.status(403).json({
        error: "No autorizado",
        glosa: "No tiene permisos para realizar esta acción",
      });
    }

    const result = await pool.query(
      `SELECT id, nombre_archivo, created_at
       FROM documentos_examen
       WHERE examen_medico_id = $1
       ORDER BY created_at DESC`,
      [req.params.examen_id]
    );

    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// Descargar documento (médico, admin y paciente)
router.get("/:id", async (req, res, next) => {
  try {
    await ensureDocumentStorageSchema();
    const authUser = getUserFromAuthHeader(req);

    if (!authUser) {
      return res.status(401).json({
        error: "No autorizado",
        glosa: "Token inválido",
      });
    }

    const userRolesResult = await pool.query(
      `SELECT r.nombre 
       FROM usuario_roles ur
       JOIN roles r ON r.id = ur.rol_id
       WHERE ur.usuario_id = $1`,
      [authUser.usuarioId]
    );
    const userRoles = userRolesResult.rows.map((r) => r.nombre);

    const docResult = await pool.query(
      `SELECT de.*, em.paciente_id, p.usuario_id
       FROM documentos_examen de
       JOIN examen_medico em ON em.id = de.examen_medico_id
       JOIN pacientes p ON p.id = em.paciente_id
       WHERE de.id = $1`,
      [req.params.id]
    );

    if (docResult.rows.length === 0) {
      return res.status(404).json({ error: "No encontrado" });
    }

    const documento = docResult.rows[0];

    if (userRoles.includes("paciente") && !userRoles.includes("medico") && !userRoles.includes("admin")) {
      if (documento.usuario_id !== authUser.usuarioId) {
        return res.status(403).json({
          error: "No autorizado",
          glosa: "Solo puede ver sus propios documentos",
        });
      }
    } else if (!userRoles.includes("medico") && !userRoles.includes("admin")) {
      return res.status(403).json({
        error: "No autorizado",
        glosa: "No tiene permisos para realizar esta acción",
      });
    }

    await pool.query(
      "INSERT INTO auditoria (usuario_id, accion) VALUES ($1, $2)",
      [
        authUser.usuarioId,
        `DOCUMENTOS_DESCARGAR: descargó documento "${documento.nombre_archivo}" (ID ${documento.id}) de examen ID ${documento.examen_medico_id}`,
      ]
    );

    const ext = path.extname(documento.nombre_archivo || "").toLowerCase();
    const contentType = MIME_BY_EXTENSION[ext] || "application/octet-stream";

    res.setHeader("Content-Type", contentType);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${path.basename(documento.nombre_archivo || "documento")}"`
    );

    if (documento.ruta_archivo) {
      const safeFilePath = path.join(uploadsDir, path.basename(documento.ruta_archivo));
      if (fs.existsSync(safeFilePath)) {
        return res.sendFile(safeFilePath);
      }
    }

    if (documento.documento) {
      return res.send(documento.documento);
    }

    return res.status(404).json({ error: "Archivo no encontrado en almacenamiento" });
  } catch (err) {
    next(err);
  }
});

// Eliminar documento (solo admin)
router.delete("/:id", async (req, res, next) => {
  try {
    await ensureDocumentStorageSchema();
    const authCheck = await requireRole(req, ["admin"]);
    if (authCheck.error) {
      return res.status(authCheck.status).json({
        error: authCheck.error,
        glosa: "No tiene permisos para realizar esta acción",
      });
    }
    const { authUser } = authCheck;

    const result = await pool.query(
      "DELETE FROM documentos_examen WHERE id=$1 RETURNING *",
      [req.params.id]
    );

    if (result.rows.length === 0)
      return res.status(404).json({ error: "No encontrado" });

    const deletedDoc = result.rows[0];
    if (deletedDoc.ruta_archivo) {
      removeUploadedFileQuietly(
        path.join(uploadsDir, path.basename(deletedDoc.ruta_archivo))
      );
    }

    await pool.query(
      "INSERT INTO auditoria (usuario_id, accion) VALUES ($1, $2)",
      [
        authUser?.usuarioId || null,
        `DOCUMENTOS_ELIMINAR: eliminó documento ID ${req.params.id}`,
      ]
    );

    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
