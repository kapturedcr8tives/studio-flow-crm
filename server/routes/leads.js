import express from 'express';
import { v4 as uuid } from 'uuid';
import { getPool, query as dbQuery } from '../db/client.js';
import { requireAuth, requireRole } from '../auth.js';

const hasDB = !!getPool?.() && !!process.env.DATABASE_URL;

async function logAudit(action, entity_type, entity_id, meta = {}, actor = {}) {
  try {
    if (!hasDB) return;
    await dbQuery(
      'INSERT INTO audit_logs(actor_id, actor_role, action, entity_type, entity_id, meta) VALUES($1,$2,$3,$4,$5,$6)',
      [actor.id || null, actor.role || null, action, entity_type, entity_id || null, meta]
    );
  } catch {
    // best-effort
  }
}

function computeLeadScore(lead, interactions = [], weights = DEFAULT_WEIGHTS) {
  try {
    const w = { ...DEFAULT_WEIGHTS, ...(weights || {}) };
    w.status = { ...DEFAULT_WEIGHTS.status, ...(weights?.status || {}) };
    w.company_size = { ...DEFAULT_WEIGHTS.company_size, ...(weights?.company_size || {}) };
    w.interactions = { ...DEFAULT_WEIGHTS.interactions, ...(weights?.interactions || {}) };

    let score = 0;
    const status = (lead.status || '').toLowerCase();
    if (status === 'qualified') score += Number(w.status.qualified) || 0;
    if (status === 'open') score += Number(w.status.open) || 0;
    if (status === 'new') score += Number(w.status.new) || 0;
    if (lead.company_size === 'enterprise') score += Number(w.company_size.enterprise) || 0;
    if (lead.company_size === 'mid-market' || lead.company_size === 'mid_market') score += Number(w.company_size.mid_market) || 0;
    if (lead.company_size === 'smb') score += Number(w.company_size.smb) || 0;
    const emailDomain = (lead.email || '').split('@')[1] || '';
    if (emailDomain && !/gmail|yahoo|outlook|icloud|proton/i.test(emailDomain)) score += Number(w.email_domain_b2b) || 0;
    const clicks = interactions.filter((i) => i.type === 'click').length;
    const visits = interactions.filter((i) => i.type === 'visit').length;
    const meetings = interactions.filter((i) => i.type === 'meeting' || i.type === 'call').length;
    const interactionScore = clicks * (Number(w.interactions.click) || 0)
      + visits * (Number(w.interactions.visit) || 0)
      + meetings * (Number(w.interactions.meeting) || 0);
    score += Math.min(Number(w.interactions.max) || 0, interactionScore);
    score = Math.max(0, Math.min(100, score));
    const band = score >= 70 ? 'hot' : score >= 40 ? 'warm' : 'cold';
    const explain = `Status=${status}, Size=${lead.company_size || 'n/a'}, C=${clicks}/V=${visits}/M=${meetings}`;
    return { score, band, explain, features: { status, company_size: lead.company_size || null, interactions: { clicks, visits, meetings } } };
  } catch {
    return { score: 0, band: 'cold', explain: 'error', features: {} };
  }
}

const DEFAULT_WEIGHTS = {
  status: { qualified: 30, open: 10, new: 5 },
  company_size: { enterprise: 25, mid_market: 15, smb: 5 },
  email_domain_b2b: 10,
  interactions: { click: 2, visit: 1, meeting: 5, max: 20 }
};

export function createLeadsRouter(options = {}) {
  const { io, memory } = options;
  const LEADS = memory?.LEADS || [];
  const LEAD_INTERACTIONS = memory?.LEAD_INTERACTIONS || [];
  const LEAD_SCORES = memory?.LEAD_SCORES || [];

  const router = express.Router();
  router.use(express.json({ limit: '2mb' }));

  // List leads
  router.get('/', requireAuth, async (_req, res) => {
    try {
      if (hasDB) {
        const r = await dbQuery('SELECT * FROM leads ORDER BY created_at DESC LIMIT 500');
        return res.json({ data: r.rows });
      }
      return res.json({ data: LEADS });
    } catch {
      return res.status(500).json({ error: 'Failed to list leads' });
    }
  });

  // Create lead
  router.post('/', requireAuth, requireRole(['superadmin','designer']), async (req, res) => {
    const body = req.body || {};
    // minimal validation
    if (!body.email && !body.first_name) return res.status(400).json({ error: 'first_name or email required' });
    try {
      if (hasDB) {
        const r = await dbQuery(
          `INSERT INTO leads(org_id, owner_id, first_name, last_name, email, phone, company, title, source, industry, company_size, country, status)
           VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`,
          [
            body.org_id || null,
            body.owner_id || null,
            body.first_name || null,
            body.last_name || null,
            body.email || null,
            body.phone || null,
            body.company || null,
            body.title || null,
            body.source || null,
            body.industry || null,
            body.company_size || null,
            body.country || null,
            body.status || 'new',
          ]
        );
        await logAudit('create', 'lead', r.rows[0].id, { payload: body });
        return res.status(201).json({ data: r.rows[0] });
      }
      const rec = { id: uuid(), created_at: new Date().toISOString(), updated_at: new Date().toISOString(), status: 'new', ...body };
      LEADS.unshift(rec);
      return res.status(201).json({ data: rec });
    } catch {
      return res.status(500).json({ error: 'Failed to create lead' });
    }
  });

  // Update lead
  router.patch('/:id', requireAuth, requireRole(['superadmin','designer']), async (req, res) => {
    const { id } = req.params;
    const body = req.body || {};
    try {
      if (hasDB) {
        const r = await dbQuery(
          `UPDATE leads SET
             org_id = COALESCE($2, org_id),
             owner_id = COALESCE($3, owner_id),
             first_name = COALESCE($4, first_name),
             last_name = COALESCE($5, last_name),
             email = COALESCE($6, email),
             phone = COALESCE($7, phone),
             company = COALESCE($8, company),
             title = COALESCE($9, title),
             source = COALESCE($10, source),
             industry = COALESCE($11, industry),
             company_size = COALESCE($12, company_size),
             country = COALESCE($13, country),
             status = COALESCE($14, status),
             updated_at = NOW()
           WHERE id = $1
           RETURNING *`,
          [
            id,
            body.org_id ?? null,
            body.owner_id ?? null,
            body.first_name ?? null,
            body.last_name ?? null,
            body.email ?? null,
            body.phone ?? null,
            body.company ?? null,
            body.title ?? null,
            body.source ?? null,
            body.industry ?? null,
            body.company_size ?? null,
            body.country ?? null,
            body.status ?? null,
          ]
        );
        const rec = r.rows[0];
        if (!rec) return res.status(404).json({ error: 'Not found' });
        await logAudit('update', 'lead', id, { payload: body });
        return res.json({ data: rec });
      }
      const idx = LEADS.findIndex((l) => l.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Not found' });
      LEADS[idx] = { ...LEADS[idx], ...body, updated_at: new Date().toISOString() };
      return res.json({ data: LEADS[idx] });
    } catch {
      return res.status(500).json({ error: 'Failed to update lead' });
    }
  });

  // Delete lead
  router.delete('/:id', requireAuth, requireRole(['superadmin','designer']), async (req, res) => {
    const { id } = req.params;
    try {
      if (hasDB) {
        await dbQuery('DELETE FROM leads WHERE id = $1', [id]);
        await logAudit('delete', 'lead', id, {});
        return res.sendStatus(204);
      }
      const idx = LEADS.findIndex((l) => l.id === id);
      if (idx !== -1) LEADS.splice(idx, 1);
      return res.sendStatus(204);
    } catch {
      return res.status(500).json({ error: 'Failed to delete lead' });
    }
  });

  // List interactions for a lead
  router.get('/:id/interactions', requireAuth, async (req, res) => {
    const { id } = req.params;
    try {
      if (hasDB) {
        const r = await dbQuery('SELECT * FROM lead_interactions WHERE lead_id = $1 ORDER BY occurred_at DESC LIMIT 500', [id]);
        return res.json({ data: r.rows });
      }
      return res.json({ data: LEAD_INTERACTIONS.filter((i) => i.lead_id === id) });
    } catch {
      return res.status(500).json({ error: 'Failed to list interactions' });
    }
  });

  // Create an interaction
  router.post('/:id/interactions', requireAuth, requireRole(['superadmin','designer']), async (req, res) => {
    const { id } = req.params;
    const body = req.body || {};
    if (!body.type) return res.status(400).json({ error: 'type is required' });
    try {
      if (hasDB) {
        const r = await dbQuery(
          `INSERT INTO lead_interactions(lead_id, type, payload, occurred_at) VALUES($1,$2,$3,COALESCE($4, NOW())) RETURNING *`,
          [id, body.type, body.payload || {}, body.occurred_at || null]
        );
        await logAudit('create', 'lead_interaction', r.rows[0].id, { lead_id: id, payload: body });
        return res.status(201).json({ data: r.rows[0] });
      }
      const rec = { id: uuid(), lead_id: id, type: body.type, payload: body.payload || {}, occurred_at: new Date().toISOString() };
      LEAD_INTERACTIONS.unshift(rec);
      return res.status(201).json({ data: rec });
    } catch {
      return res.status(500).json({ error: 'Failed to create interaction' });
    }
  });

  // Get latest score for a lead
  router.get('/:id/score', requireAuth, async (req, res) => {
    const { id } = req.params;
    try {
      if (hasDB) {
        const r = await dbQuery('SELECT * FROM lead_scores WHERE lead_id = $1', [id]);
        return res.json({ data: r.rows[0] || null });
      }
      const rec = LEAD_SCORES.find((s) => s.lead_id === id) || null;
      return res.json({ data: rec });
    } catch {
      return res.status(500).json({ error: 'Failed to get score' });
    }
  });

  // Recompute score for a lead (sync)
  router.post('/:id/score', requireAuth, requireRole(['superadmin','designer']), async (req, res) => {
    const { id } = req.params;
    const { weights } = req.body || {};
    try {
      if (hasDB) {
        const lr = await dbQuery('SELECT * FROM leads WHERE id = $1', [id]);
        const lead = lr.rows[0];
        if (!lead) return res.status(404).json({ error: 'Lead not found' });
        const ir = await dbQuery('SELECT * FROM lead_interactions WHERE lead_id = $1', [id]);
        const result = computeLeadScore(lead, ir.rows, weights);
        const sr = await dbQuery(
          `INSERT INTO lead_scores(lead_id, score, band, explain, features)
           VALUES($1,$2,$3,$4,$5)
           ON CONFLICT (lead_id) DO UPDATE SET score = EXCLUDED.score, band = EXCLUDED.band, explain = EXCLUDED.explain, features = EXCLUDED.features, computed_at = NOW()
           RETURNING *`,
          [id, result.score, result.band, result.explain, result.features]
        );
        try { io?.emit && io.emit('lead.score.updated', { leadId: id, score: result.score, band: result.band }); } catch {}
        await logAudit('score', 'lead', id, { score: result.score, band: result.band });
        return res.json({ data: sr.rows[0] });
      }
      const lead = LEADS.find((l) => l.id === id);
      if (!lead) return res.status(404).json({ error: 'Lead not found' });
      const interactions = LEAD_INTERACTIONS.filter((i) => i.lead_id === id);
      const result = computeLeadScore(lead, interactions, weights);
      const rec = { id: uuid(), lead_id: id, computed_at: new Date().toISOString(), ...result };
      const idx = LEAD_SCORES.findIndex((s) => s.lead_id === id);
      if (idx === -1) LEAD_SCORES.push(rec); else LEAD_SCORES[idx] = { ...LEAD_SCORES[idx], ...rec };
      try { io?.emit && io.emit('lead.score.updated', { leadId: id, score: result.score, band: result.band }); } catch {}
      return res.json({ data: rec });
    } catch {
      return res.status(500).json({ error: 'Failed to recompute score' });
    }
  });

  // Batch recompute scores with optional filters
  router.post('/recompute', requireAuth, requireRole(['superadmin','designer']), async (req, res) => {
    try {
      const { status, owner_id, weights } = req.body || {};
      if (hasDB) {
        const where = [];
        const params = [];
        if (status) { params.push(status); where.push(`status = $${params.length}`); }
        if (owner_id) { params.push(owner_id); where.push(`owner_id = $${params.length}`); }
        const sql = `SELECT id FROM leads ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC LIMIT 1000`;
        const r = await dbQuery(sql, params);
        const batchId = uuid();
        let updated = 0;
        try { io?.emit && io.emit('lead.score.batch.started', { batchId, total: r.rows.length }); } catch {}
        let processed = 0;
        for (const row of r.rows) {
          const lr = await dbQuery('SELECT * FROM leads WHERE id = $1', [row.id]);
          const ir = await dbQuery('SELECT * FROM lead_interactions WHERE lead_id = $1', [row.id]);
          const result = computeLeadScore(lr.rows[0], ir.rows, weights);
          await dbQuery(
            `INSERT INTO lead_scores(lead_id, score, band, explain, features)
             VALUES($1,$2,$3,$4,$5)
             ON CONFLICT (lead_id) DO UPDATE SET score = EXCLUDED.score, band = EXCLUDED.band, explain = EXCLUDED.explain, features = EXCLUDED.features, computed_at = NOW()`,
            [row.id, result.score, result.band, result.explain, result.features]
          );
          updated++; processed++;
          try {
            io?.emit && io.emit('lead.score.updated', { leadId: row.id, score: result.score, band: result.band });
            io?.emit && io.emit('lead.score.progress', { batchId, processed, total: r.rows.length });
          } catch {}
        }
        return res.json({ data: { updated, batchId } });
      }
      // Memory fallback
      const { status: s, owner_id: o } = req.body || {};
      const list = LEADS.filter((l) => (!s || l.status === s) && (!o || l.owner_id === o));
      const batchId = uuid();
      let updated = 0;
      try { io?.emit && io.emit('lead.score.batch.started', { batchId, total: list.length }); } catch {}
      let processed = 0;
      for (const l of list) {
        const interactions = LEAD_INTERACTIONS.filter((i) => i.lead_id === l.id);
        const result = computeLeadScore(l, interactions, req.body?.weights);
        const idx = LEAD_SCORES.findIndex((s0) => s0.lead_id === l.id);
        const rec = { id: uuid(), lead_id: l.id, computed_at: new Date().toISOString(), ...result };
        if (idx === -1) LEAD_SCORES.push(rec); else LEAD_SCORES[idx] = { ...LEAD_SCORES[idx], ...rec };
        updated++; processed++;
        try {
          io?.emit && io.emit('lead.score.updated', { leadId: l.id, score: result.score, band: result.band });
          io?.emit && io.emit('lead.score.progress', { batchId, processed, total: list.length });
        } catch {}
      }
      return res.json({ data: { updated, batchId } });
    } catch {
      return res.status(500).json({ error: 'Failed to batch recompute scores' });
    }
  });

  // Alias to support client endpoints using colon notation: /api/leads/score:recompute
  router.post('/score:recompute', requireAuth, requireRole(['superadmin','designer']), async (req, res) => {
    try {
      const { status, owner_id, weights } = req.body || {};
      if (hasDB) {
        const where = [];
        const params = [];
        if (status) { params.push(status); where.push(`status = $${params.length}`); }
        if (owner_id) { params.push(owner_id); where.push(`owner_id = $${params.length}`); }
        const sql = `SELECT id FROM leads ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC LIMIT 1000`;
        const r = await dbQuery(sql, params);
        const batchId = uuid();
        let updated = 0;
        try { io?.emit && io.emit('lead.score.batch.started', { batchId, total: r.rows.length }); } catch {}
        let processed = 0;
        for (const row of r.rows) {
          const lr = await dbQuery('SELECT * FROM leads WHERE id = $1', [row.id]);
          const ir = await dbQuery('SELECT * FROM lead_interactions WHERE lead_id = $1', [row.id]);
          const result = computeLeadScore(lr.rows[0], ir.rows, weights);
          await dbQuery(
            `INSERT INTO lead_scores(lead_id, score, band, explain, features)
             VALUES($1,$2,$3,$4,$5)
             ON CONFLICT (lead_id) DO UPDATE SET score = EXCLUDED.score, band = EXCLUDED.band, explain = EXCLUDED.explain, features = EXCLUDED.features, computed_at = NOW()`,
            [row.id, result.score, result.band, result.explain, result.features]
          );
          updated++; processed++;
          try {
            io?.emit && io.emit('lead.score.updated', { leadId: row.id, score: result.score, band: result.band });
            io?.emit && io.emit('lead.score.progress', { batchId, processed, total: r.rows.length });
          } catch {}
        }
        return res.json({ data: { updated, batchId } });
      }
      // Memory fallback
      const { status: s, owner_id: o } = req.body || {};
      const list = LEADS.filter((l) => (!s || l.status === s) && (!o || l.owner_id === o));
      const batchId = uuid();
      let updated = 0;
      try { io?.emit && io.emit('lead.score.batch.started', { batchId, total: list.length }); } catch {}
      let processed = 0;
      for (const l of list) {
        const interactions = LEAD_INTERACTIONS.filter((i) => i.lead_id === l.id);
        const result = computeLeadScore(l, interactions, req.body?.weights);
        const idx = LEAD_SCORES.findIndex((s0) => s0.lead_id === l.id);
        const rec = { id: uuid(), lead_id: l.id, computed_at: new Date().toISOString(), ...result };
        if (idx === -1) LEAD_SCORES.push(rec); else LEAD_SCORES[idx] = { ...LEAD_SCORES[idx], ...rec };
        updated++; processed++;
        try {
          io?.emit && io.emit('lead.score.updated', { leadId: l.id, score: result.score, band: result.band });
          io?.emit && io.emit('lead.score.progress', { batchId, processed, total: list.length });
        } catch {}
      }
      return res.json({ data: { updated, batchId } });
    } catch {
      return res.status(500).json({ error: 'Failed to batch recompute scores' });
    }
  });

  // Suggest weights (AI) — optional, falls back to defaults if not configured
  router.post('/weights/suggest', requireAuth, requireRole(['superadmin','designer']), async (req, res) => {
    try {
      const OPENAI_API_KEY = process.env.OPENAI_API_KEY || process.env.OPENAI_API_TOKEN || '';
      const OPENAI_SUMMARY_MODEL = process.env.OPENAI_SUMMARY_MODEL || 'gpt-4o-mini';
      const { goal = 'maximize conversion to won deals', context } = req.body || {};
      if (!OPENAI_API_KEY) {
        return res.json({ data: { weights: DEFAULT_WEIGHTS, note: 'AI not configured; returning defaults' } });
      }
      const prompt = `You are a CRM lead scoring assistant. Propose numeric weights as JSON strictly matching this TypeScript type without extra text:\n\n{\n  "status": { "qualified": number, "open": number, "new": number },\n  "company_size": { "enterprise": number, "mid_market": number, "smb": number },\n  "email_domain_b2b": number,\n  "interactions": { "click": number, "visit": number, "meeting": number, "max": number }\n}\n\nGoal: ${String(goal)}. Context (optional): ${context ? JSON.stringify(context).slice(0, 2000) : 'n/a'}. Use reasonable ranges similar to defaults.`;
      const chatRes = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${OPENAI_API_KEY}` },
        body: JSON.stringify({
          model: OPENAI_SUMMARY_MODEL,
          messages: [ { role: 'system', content: 'You output only valid JSON.' }, { role: 'user', content: prompt } ],
          temperature: 0.2
        })
      });
      if (!chatRes.ok) {
        const err = await chatRes.text();
        return res.status(500).json({ error: 'AI weight suggestion failed', detail: err });
      }
      const out = await chatRes.json();
      const content = out?.choices?.[0]?.message?.content || '';
      let weights = null;
      try { weights = JSON.parse(content); } catch {}
      if (!weights || typeof weights !== 'object') {
        return res.json({ data: { weights: DEFAULT_WEIGHTS, note: 'Fallback to defaults due to parse' } });
      }
      return res.json({ data: { weights } });
    } catch {
      return res.status(500).json({ error: 'Failed to suggest weights' });
    }
  });

  // Alias to support client endpoints using colon notation: /api/leads/weights:suggest
  router.post('/weights:suggest', requireAuth, requireRole(['superadmin','designer']), async (req, res) => {
    try {
      const OPENAI_API_KEY = process.env.OPENAI_API_KEY || process.env.OPENAI_API_TOKEN || '';
      const OPENAI_SUMMARY_MODEL = process.env.OPENAI_SUMMARY_MODEL || 'gpt-4o-mini';
      const { goal = 'maximize conversion to won deals', context } = req.body || {};
      if (!OPENAI_API_KEY) {
        return res.json({ data: { weights: DEFAULT_WEIGHTS, note: 'AI not configured; returning defaults' } });
      }
      const prompt = `You are a CRM lead scoring assistant. Propose numeric weights as JSON strictly matching this TypeScript type without extra text:\n\n{\n  "status": { "qualified": number, "open": number, "new": number },\n  "company_size": { "enterprise": number, "mid_market": number, "smb": number },\n  "email_domain_b2b": number,\n  "interactions": { "click": number, "visit": number, "meeting": number, "max": number }\n}\n\nGoal: ${String(goal)}. Context (optional): ${context ? JSON.stringify(context).slice(0, 2000) : 'n/a'}. Use reasonable ranges similar to defaults.`;
      const chatRes = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${OPENAI_API_KEY}` },
        body: JSON.stringify({
          model: OPENAI_SUMMARY_MODEL,
          messages: [ { role: 'system', content: 'You output only valid JSON.' }, { role: 'user', content: prompt } ],
          temperature: 0.2
        })
      });
      if (!chatRes.ok) {
        const err = await chatRes.text();
        return res.status(500).json({ error: 'AI weight suggestion failed', detail: err });
      }
      const out = await chatRes.json();
      const content = out?.choices?.[0]?.message?.content || '';
      let weights = null;
      try { weights = JSON.parse(content); } catch {}
      if (!weights || typeof weights !== 'object') {
        return res.json({ data: { weights: DEFAULT_WEIGHTS, note: 'Fallback to defaults due to parse' } });
      }
      return res.json({ data: { weights } });
    } catch {
      return res.status(500).json({ error: 'Failed to suggest weights' });
    }
  });

  return router;
}
