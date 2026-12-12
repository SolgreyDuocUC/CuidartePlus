const express = require('express');
const { pool } = require('../db');
const { getUserFromAuthHeader } = require('../middleware/auth');
const router = express.Router();

async function requireAdmin(req) {
  const authUser = getUserFromAuthHeader(req);
  if (!authUser) {
    return { error: 'No autorizado', status: 401, glosa: 'Token inválido' };
  }
  const rolesResult = await pool.query(
    `SELECT r.nombre
     FROM usuario_roles ur
     JOIN roles r ON r.id = ur.rol_id
     WHERE ur.usuario_id = $1`,
    [authUser.usuarioId]
  );
  const roles = rolesResult.rows.map((r) => r.nombre);
  if (!roles.includes('admin') && !roles.includes('administrador')) {
    return { error: 'No autorizado', status: 403, glosa: 'Solo los administradores pueden gestionar roles' };
  }
  return { authUser };
}

router.post('/', async (req, res, next) => {
  const { nombre } = req.body;
  try {
    const authCheck = await requireAdmin(req);
    if (authCheck.error) {
      return res.status(authCheck.status).json({ error: authCheck.error, glosa: authCheck.glosa });
    }
    const result = await pool.query('INSERT INTO roles (nombre) VALUES ($1) RETURNING *', [nombre]);

    await pool.query('INSERT INTO auditoria (usuario_id, accion) VALUES ($1, $2)', [
      authCheck.authUser.usuarioId,
      `ROLES_CREAR: creó rol ${nombre}`,
    ]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM roles ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM roles WHERE id=$1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'No encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  const { nombre } = req.body;
  try {
    const authCheck = await requireAdmin(req);
    if (authCheck.error) {
      return res.status(authCheck.status).json({ error: authCheck.error, glosa: authCheck.glosa });
    }
    const result = await pool.query('UPDATE roles SET nombre=$1 WHERE id=$2 RETURNING *', [nombre, req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'No encontrado' });

    await pool.query('INSERT INTO auditoria (usuario_id, accion) VALUES ($1, $2)', [
      authCheck.authUser.usuarioId,
      `ROLES_ACTUALIZAR: actualizó rol ID ${req.params.id}`,
    ]);

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const authCheck = await requireAdmin(req);
    if (authCheck.error) {
      return res.status(authCheck.status).json({ error: authCheck.error, glosa: authCheck.glosa });
    }
    const result = await pool.query('DELETE FROM roles WHERE id=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'No encontrado' });

    await pool.query('INSERT INTO auditoria (usuario_id, accion) VALUES ($1, $2)', [
      authCheck.authUser.usuarioId,
      `ROLES_ELIMINAR: eliminó rol ID ${req.params.id}`,
    ]);

    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;


