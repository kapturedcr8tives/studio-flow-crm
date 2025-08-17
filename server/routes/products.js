import express from 'express';
import { v4 as uuid } from 'uuid';
import { getPool, query as dbQuery } from '../db/client.js';

const router = express.Router();
const hasDB = !!getPool?.() && !!process.env.DATABASE_URL;

async function logAudit(action, entity_type, entity_id, meta = {}, actor = {}) {
  try {
    if (!hasDB) return;
    await dbQuery(
      'INSERT INTO audit_logs(actor_id, actor_role, action, entity_type, entity_id, meta) VALUES($1,$2,$3,$4,$5,$6)',
      [actor.id || null, actor.role || null, action, entity_type, entity_id || null, meta]
    );
  } catch (e) {
    // best-effort
  }
}

// In-memory fallback
const PRODUCTS = [];

// GET / -> list products
router.get('/', async (_req, res) => {
  if (hasDB) {
    try {
      const r = await dbQuery('SELECT * FROM products WHERE active = true ORDER BY created_at DESC LIMIT 200');
      return res.json({ data: r.rows });
    } catch (e) {
      // fall through to memory
    }
  }
  res.json({ data: PRODUCTS.filter((p) => p.active !== false) });
});

// POST / -> create product
router.post('/', async (req, res) => {
  const body = req.body || {};
  // minimal validation
  if (!body.name) return res.status(400).json({ error: 'name is required' });
  if (hasDB) {
    try {
      const r = await dbQuery(
        `INSERT INTO products(org_id, name, sku, currency, unit_amount_cents, metadata, active)
         VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
        [body.org_id || null, body.name, body.sku || null, body.currency || 'USD', Number(body.unit_amount_cents) || 0, body.metadata || {}, body.active !== false]
      );
      await logAudit('create', 'product', r.rows[0].id, { payload: body });
      return res.status(201).json({ data: r.rows[0] });
    } catch (e) {
      return res.status(500).json({ error: 'Failed to create product' });
    }
  }
  const prod = { id: uuid(), created_at: new Date().toISOString(), updated_at: new Date().toISOString(), active: true, ...body };
  PRODUCTS.unshift(prod);
  res.status(201).json({ data: prod });
});

// PATCH /:id -> update product
router.patch('/:id', async (req, res) => {
  const { id } = req.params;
  if (hasDB) {
    try {
      const r = await dbQuery(
        `UPDATE products SET name = COALESCE($2,name), sku = COALESCE($3,sku), currency = COALESCE($4,currency), unit_amount_cents = COALESCE($5,unit_amount_cents), active = COALESCE($6,active), updated_at = NOW() WHERE id = $1 RETURNING *`,
        [id, req.body.name || null, req.body.sku || null, req.body.currency || null, req.body.unit_amount_cents ?? null, req.body.active ?? null]
      );
      if (!r.rows[0]) return res.status(404).json({ error: 'Not found' });
      await logAudit('update', 'product', id, { payload: req.body });
      return res.json({ data: r.rows[0] });
    } catch (e) {
      return res.status(500).json({ error: 'Failed to update product' });
    }
  }
  const idx = PRODUCTS.findIndex((p) => p.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  PRODUCTS[idx] = { ...PRODUCTS[idx], ...req.body, updated_at: new Date().toISOString() };
  res.json({ data: PRODUCTS[idx] });
});

export default router;
