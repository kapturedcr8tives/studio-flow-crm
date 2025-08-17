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
const PRICE_RULES = [];

// GET / -> list price rules (optional filter by product_id)
router.get('/', async (req, res) => {
  const { product_id } = req.query;
  if (hasDB) {
    try {
      const params = product_id ? [product_id] : [];
      const where = product_id ? 'WHERE product_id = $1' : '';
      const r = await dbQuery(`SELECT * FROM price_rules ${where} ORDER BY created_at DESC`, params);
      return res.json({ data: r.rows });
    } catch (e) {
      // fall through to memory
    }
  }
  const list = product_id ? PRICE_RULES.filter((r) => r.product_id === product_id) : PRICE_RULES;
  res.json({ data: list });
});

// POST / -> create price rule
router.post('/', async (req, res) => {
  const body = req.body || {};
  // minimal validation
  if (!body.product_id) return res.status(400).json({ error: 'product_id is required' });
  if (!body.rule_type) return res.status(400).json({ error: 'rule_type is required' });
  if (hasDB) {
    try {
      const r = await dbQuery(
        `INSERT INTO price_rules(product_id, rule_type, rule, active)
         VALUES($1,$2,$3,$4) RETURNING *`,
        [body.product_id, body.rule_type, body.rule || {}, body.active !== false]
      );
      await logAudit('create', 'price_rule', r.rows[0].id, { payload: body });
      return res.status(201).json({ data: r.rows[0] });
    } catch (e) {
      return res.status(500).json({ error: 'Failed to create price rule' });
    }
  }
  const pr = { id: uuid(), created_at: new Date().toISOString(), updated_at: new Date().toISOString(), active: true, ...body };
  PRICE_RULES.unshift(pr);
  res.status(201).json({ data: pr });
});

// PATCH /:id -> update price rule
router.patch('/:id', async (req, res) => {
  const { id } = req.params;
  if (hasDB) {
    try {
      const r = await dbQuery(
        `UPDATE price_rules SET rule_type = COALESCE($2,rule_type), rule = COALESCE($3,rule), active = COALESCE($4,active), updated_at = NOW() WHERE id = $1 RETURNING *`,
        [id, req.body.rule_type || null, req.body.rule || null, req.body.active ?? null]
      );
      if (!r.rows[0]) return res.status(404).json({ error: 'Not found' });
      await logAudit('update', 'price_rule', id, { payload: req.body });
      return res.json({ data: r.rows[0] });
    } catch (e) {
      return res.status(500).json({ error: 'Failed to update price rule' });
    }
  }
  const idx = PRICE_RULES.findIndex((p) => p.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  PRICE_RULES[idx] = { ...PRICE_RULES[idx], ...req.body, updated_at: new Date().toISOString() };
  res.json({ data: PRICE_RULES[idx] });
});

export default router;
