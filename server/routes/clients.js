import express from 'express';
import { v4 as uuid } from 'uuid';
import { getPool, query as dbQuery } from '../db/client.js';
import { requireAuth } from '../auth.js';

const hasDB = !!getPool?.() && !!process.env.DATABASE_URL;

// In-memory fallback store for clients
// Minimal schema to support frontend usage
const CLIENTS = [];

const router = express.Router();
router.use(express.json({ limit: '2mb' }));
router.use(requireAuth);

// List clients
router.get('/', async (_req, res) => {
  if (hasDB) {
    try {
      const r = await dbQuery('SELECT * FROM clients ORDER BY created_at DESC LIMIT 500');
      return res.json({ data: r.rows });
    } catch (e) {
      // fall through to memory
    }
  }
  return res.json({ data: CLIENTS });
});

// Get client by id
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  if (hasDB) {
    try {
      const r = await dbQuery('SELECT * FROM clients WHERE id = $1', [id]);
      const rec = r.rows[0];
      if (!rec) return res.status(404).json({ error: 'Not found' });
      return res.json({ data: rec });
    } catch (e) {
      return res.status(500).json({ error: 'Failed to load client' });
    }
  }
  const rec = CLIENTS.find((c) => c.id === id);
  if (!rec) return res.status(404).json({ error: 'Not found' });
  return res.json({ data: rec });
});

// Create client
router.post('/', async (req, res) => {
  const body = req.body || {};
  if (!body.name || !body.email) return res.status(400).json({ error: 'name and email required' });
  if (hasDB) {
    try {
      const r = await dbQuery(
        `INSERT INTO clients(name, email, phone, address)
         VALUES($1,$2,$3,$4) RETURNING *`,
        [body.name, body.email, body.phone || null, body.address || null]
      );
      return res.status(201).json({ data: r.rows[0] });
    } catch (e) {
      return res.status(500).json({ error: 'Failed to create client' });
    }
  }
  const now = new Date().toISOString().slice(0, 10);
  const rec = {
    id: uuid(),
    name: body.name,
    email: body.email,
    company: body.company || '',
    phone: body.phone || '',
    address: body.address || '',
    projectsCount: 0,
    totalRevenue: 0,
    status: 'new',
    tags: [],
    createdAt: now,
    lastContact: 'just now',
    notes: body.notes || '',
  };
  CLIENTS.unshift(rec);
  return res.status(201).json({ data: rec });
});

// Update client
router.patch('/:id', async (req, res) => {
  const { id } = req.params;
  const body = req.body || {};
  if (hasDB) {
    try {
      const r = await dbQuery(
        `UPDATE clients SET name = COALESCE($2,name), email = COALESCE($3,email), phone = COALESCE($4,phone), address = COALESCE($5,address), updated_at = NOW() WHERE id = $1 RETURNING *`,
        [id, body.name || null, body.email || null, body.phone || null, body.address || null]
      );
      const rec = r.rows[0];
      if (!rec) return res.status(404).json({ error: 'Not found' });
      return res.json({ data: rec });
    } catch (e) {
      return res.status(500).json({ error: 'Failed to update client' });
    }
  }
  const idx = CLIENTS.findIndex((c) => c.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  CLIENTS[idx] = { ...CLIENTS[idx], ...body };
  return res.json({ data: CLIENTS[idx] });
});

// Delete client
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  if (hasDB) {
    try {
      await dbQuery('DELETE FROM clients WHERE id = $1', [id]);
      return res.sendStatus(204);
    } catch (e) {
      return res.status(500).json({ error: 'Failed to delete client' });
    }
  }
  const idx = CLIENTS.findIndex((c) => c.id === id);
  if (idx !== -1) CLIENTS.splice(idx, 1);
  return res.sendStatus(204);
});

export default router;