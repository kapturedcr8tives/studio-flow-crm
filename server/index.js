import 'dotenv/config';
import express from 'express';
import http from 'http';
import { Server as IOServer } from 'socket.io';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { v4 as uuid } from 'uuid';
import Stripe from 'stripe';
import { Queue, Worker } from 'bullmq';
import { getPool, query as dbQuery } from './db/client.js';
import authRouter, { requireAuth, requireRole, findUserInMemoryById, updateUserInMemory } from './auth.js';
import healthRouter from './routes/health.js';
import productsRouter from './routes/products.js';
import priceRulesRouter from './routes/priceRules.js';
import { createLeadsRouter } from './routes/leads.js';
import createTasksRouter from './routes/tasks.js';
import clientsRouter from './routes/clients.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();
// HTTP + Websocket server
const server = http.createServer(app);
const PORT = process.env.PORT || 3001;
const STRIPE_SECRET = process.env.STRIPE_SECRET_KEY || '';
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || '';
const stripe = STRIPE_SECRET ? new Stripe(STRIPE_SECRET) : null;
const hasDB = !!getPool?.() && !!process.env.DATABASE_URL;
// AI configuration (optional)
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';
const OPENAI_EMBED_MODEL = process.env.OPENAI_EMBED_MODEL || 'text-embedding-3-small';
const OPENAI_SUMMARY_MODEL = process.env.OPENAI_SUMMARY_MODEL || 'gpt-4o-mini';

async function logAudit(action, entity_type, entity_id, meta = {}, actor = {}) {
  try {
    if (!hasDB) return;
    await dbQuery(
      'INSERT INTO audit_logs(actor_id, actor_role, action, entity_type, entity_id, meta) VALUES($1,$2,$3,$4,$5,$6)',
      [actor.id || null, actor.role || null, action, entity_type, entity_id || null, meta]
    );
  } catch (e) {
    console.warn('[audit] write failed', e.message);
  }
}
app.use((req, _res, next) => { req.id = uuid(); next(); });
// CORS: restrict in production; allow all in development
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || process.env.PUBLIC_URL || '';
const corsOptions = process.env.NODE_ENV === 'production' && ALLOWED_ORIGIN
  ? { origin: ALLOWED_ORIGIN, credentials: true }
  : { origin: true, credentials: true };
app.use(cors(corsOptions));
app.use(cookieParser());
app.use(morgan(':method :url :status :res[content-length] - :response-time ms reqid=:req[id]'));

// Stripe webhook must use raw body and be registered BEFORE express.json()
app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    if (!stripe) {
      // Accept without verification in dev placeholder
      return res.sendStatus(200);
    }
    const sig = req.headers['stripe-signature'];
    if (STRIPE_WEBHOOK_SECRET) {
      if (!sig) {
        // If secret configured, require signature (especially in prod)
        return res.status(400).send('Missing stripe-signature');
      }
    } else {
      // No secret configured; accept for development
      return res.sendStatus(200);
    }
    const event = stripe.webhooks.constructEvent(req.body, sig, STRIPE_WEBHOOK_SECRET);
    // Handle a few event types for demo
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      console.log('[stripe] checkout completed', session.id);
      const invoiceId = session.metadata?.invoiceId;
      if (invoiceId) {
        try {
          if (hasDB) {
            await dbQuery('UPDATE invoices SET status = $2, paid_date = NOW() WHERE id = $1', [invoiceId, 'paid']);
            await dbQuery(
              'INSERT INTO payments(invoice_id, provider, status, amount, currency_code, external_id, raw) VALUES($1,$2,$3,$4,$5,$6,$7)',
              [invoiceId, 'stripe', 'succeeded', (session.amount_total || 0) / 100, (session.currency || 'usd').toUpperCase(), session.payment_intent || session.id, session]
            );
          } else {
            const inv = INVOICES.find((i) => i.id === invoiceId);
            if (inv) inv.status = 'paid';
          }
        } catch (e) {
          console.error('[stripe] post-payment update failed', e);
        }
      }
    }
    res.sendStatus(200);
  } catch (err) {
    console.error('[stripe] webhook error', err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
});

// JSON parser for most routes
app.use(express.json({ limit: '2mb' }));

// Socket.IO (init after CORS so options are available)
const io = new IOServer(server, { cors: typeof corsOptions === 'object' ? corsOptions : { origin: true, credentials: true } });

// Auth routes (signup, login, refresh)
app.use('/api/auth', authRouter);
// Health route
app.use('/api', healthRouter);
// Modular routers
app.use('/api/products', productsRouter);
app.use('/api/price-rules', priceRulesRouter);

// Current user profile
app.get('/api/users/me', requireAuth, async (req, res) => {
  try {
    const userId = req.user?.sub;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    if (hasDB) {
      const r = await dbQuery('SELECT id, email, name, role, avatar_url FROM users WHERE id = $1', [userId]);
      const u = r.rows[0];
      if (!u) return res.status(404).json({ error: 'Not found' });
      return res.json({ data: u });
    }
    const u = findUserInMemoryById?.(userId) || null;
    if (!u) return res.status(404).json({ error: 'Not found' });
    return res.json({ data: u });
  } catch (e) {
    console.error('[users] me error', e);
    return res.status(500).json({ error: 'Failed to load profile' });
  }
});

// User profile update (Profile Settings)
app.patch('/api/users/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  const body = req.body || {};
  try {
    if (hasDB) {
      const r = await dbQuery(
        `UPDATE users
         SET name = COALESCE($2, name),
             email = COALESCE($3, email),
             avatar_url = COALESCE($4, avatar_url),
             updated_at = NOW()
         WHERE id = $1
         RETURNING id, email, name, role, avatar_url`,
        [id, body.name || null, body.email || null, body.avatar_url || null]
      );
      const user = r.rows[0];
      if (!user) return res.status(404).json({ error: 'Not found' });
      await logAudit('update', 'user', id, { payload: { name: body.name, email: body.email, avatar_url: body.avatar_url } }, { id: req.user?.sub, role: req.user?.role });
      return res.json({ data: user });
    }
    // In-memory mode: update local store if available
    const updated = updateUserInMemory?.(id, { name: body.name, email: body.email, avatar_url: body.avatar_url }) || null;
    if (!updated) return res.status(404).json({ error: 'Not found' });
    return res.json({ data: updated });
  } catch (e) {
    console.error('[users] patch error', e);
    return res.status(500).json({ error: 'Failed to update user' });
  }
});

// Convenience alias for updating the current user
app.patch('/api/users/me', requireAuth, async (req, res) => {
  try {
    const id = req.user?.sub;
    if (!id) return res.status(401).json({ error: 'Unauthorized' });
    const body = req.body || {};
    if (hasDB) {
      const r = await dbQuery(
        `UPDATE users
         SET name = COALESCE($2, name),
             email = COALESCE($3, email),
             avatar_url = COALESCE($4, avatar_url),
             updated_at = NOW()
         WHERE id = $1
         RETURNING id, email, name, role, avatar_url`,
        [id, body.name || null, body.email || null, body.avatar_url || null]
      );
      const user = r.rows[0];
      if (!user) return res.status(404).json({ error: 'Not found' });
      await logAudit('update', 'user', id, { payload: { name: body.name, email: body.email, avatar_url: body.avatar_url } }, { id: req.user?.sub, role: req.user?.role });
      return res.json({ data: user });
    }
    const updated = updateUserInMemory?.(id, { name: body.name, email: body.email, avatar_url: body.avatar_url }) || null;
    if (!updated) return res.status(404).json({ error: 'Not found' });
    return res.json({ data: updated });
  } catch (e) {
    console.error('[users] patch me error', e);
    return res.status(500).json({ error: 'Failed to update user' });
  }
});


// JSON parser already applied above

// In-memory stores (replace with DB: Postgres/Mongo)
const TEMPLATES = [
  // Minimal payload for server-side list; frontend already has local seeds
  { id: 'invoice-minimalist-1', type: 'invoice', name: 'Minimalist' },
  { id: 'invoice-modern-1', type: 'invoice', name: 'Modern Bold' },
  { id: 'invoice-creative-1', type: 'invoice', name: 'Creative Wave' },
];
const BRANDING_PROFILES = [];
const INVOICES = [];
const INVOICE_SHARES = []; // { token, invoiceId, created_at }
const INVOICE_VIEWS = []; // { invoiceId, viewed_at, user_agent, ip }
const REMINDERS = []; // { id, invoiceId, trigger_type, offset_days, last_sent_at }
const PRODUCTS = [];
const PRICE_RULES = [];
const TASKS = [];
// Leads module (in-memory fallbacks)
const LEADS = [];
const LEAD_INTERACTIONS = [];
const LEAD_SCORES = [];

// Mount modular Leads router (after in-memory stores so they can be shared in dev mode)
app.use('/api/leads', createLeadsRouter({ io, memory: { LEADS, LEAD_INTERACTIONS, LEAD_SCORES } }));
app.use('/api/tasks', createTasksRouter({ memory: { TASKS } }));
app.use('/api/clients', clientsRouter);

// Compute a simple lead score based on heuristic rules with optional weights
// weights: {
//   status: { qualified, open, new },
//   company_size: { enterprise, mid_market, smb },
//   email_domain_b2b: number, // bonus if non-free domain
//   interactions: { click: number, visit: number, meeting: number, max: number }
// }
const DEFAULT_WEIGHTS = {
  status: { qualified: 30, open: 10, new: 5 },
  company_size: { enterprise: 25, mid_market: 15, smb: 5 },
  email_domain_b2b: 10,
  interactions: { click: 2, visit: 1, meeting: 5, max: 20 }
};

function computeLeadScore(lead, interactions = [], weights = DEFAULT_WEIGHTS) {
  try {
    const w = { ...DEFAULT_WEIGHTS, ...(weights || {}) };
    // deep-merge for nested maps
    w.status = { ...DEFAULT_WEIGHTS.status, ...(weights?.status || {}) };
    w.company_size = { ...DEFAULT_WEIGHTS.company_size, ...(weights?.company_size || {}) };
    w.interactions = { ...DEFAULT_WEIGHTS.interactions, ...(weights?.interactions || {}) };

    let score = 0;
    const features = {};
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
    features.status = status;
    features.company_size = lead.company_size || null;
    features.interactions = { clicks, visits, meetings };
    score = Math.max(0, Math.min(100, score));
    const band = score >= 70 ? 'hot' : score >= 40 ? 'warm' : 'cold';
    const explain = `Status=${status}, Size=${lead.company_size || 'n/a'}, C=${clicks}/V=${visits}/M=${meetings}`;
    return { score, band, explain, features };
  } catch (e) {
    return { score: 0, band: 'cold', explain: 'error', features: {} };
  }
}

// Optional: BullMQ queue for lead scoring
let leadQueue = null;
let leadWorker = null;
// Track batch progress in-memory for websocket updates
const BATCH_PROGRESS = new Map(); // batchId -> { total, processed }
const REDIS_URL = process.env.REDIS_URL || '';
if (REDIS_URL) {
  try {
    leadQueue = new Queue('lead_scoring_q', { connection: { url: REDIS_URL } });
    // In-process worker (can be split to a separate process later)
    leadWorker = new Worker(
      'lead_scoring_q',
      async (job) => {
        const { leadId, batchId, weights } = job.data || {};
        if (!leadId) return;
        if (hasDB) {
          const lr = await dbQuery('SELECT * FROM leads WHERE id = $1', [leadId]);
          const lead = lr.rows[0];
          if (!lead) return;
          const ir = await dbQuery('SELECT * FROM lead_interactions WHERE lead_id = $1', [leadId]);
          const result = await computeLeadScore(lead, ir.rows, weights);
          await dbQuery(
            `INSERT INTO lead_scores(lead_id, score, band, explain, features, computed_at)
             VALUES($1,$2,$3,$4,$5,NOW())
             ON CONFLICT (lead_id) DO UPDATE SET score = EXCLUDED.score, band = EXCLUDED.band, explain = EXCLUDED.explain, features = EXCLUDED.features, computed_at = NOW()`,
            [leadId, result.score, result.band, result.explain, result.features]
          );
          try { io.emit('lead.score.updated', { leadId, score: result.score, band: result.band }); } catch {}
          await logAudit('score', 'lead', leadId, { score: result.score, band: result.band });
        } else {
          const lead = LEADS.find((l) => l.id === leadId);
          if (!lead) return;
          const interactions = LEAD_INTERACTIONS.filter((i) => i.lead_id === leadId);
          const result = await computeLeadScore(lead, interactions, weights);
          const rec = { id: uuid(), lead_id: leadId, computed_at: new Date().toISOString(), ...result };
          const idx = LEAD_SCORES.findIndex((s) => s.lead_id === leadId);
          if (idx === -1) LEAD_SCORES.push(rec); else LEAD_SCORES[idx] = { ...LEAD_SCORES[idx], ...rec };
          try { io.emit('lead.score.updated', { leadId, score: result.score, band: result.band }); } catch {}
        }
        // Emit progress for batch if tracked
        if (batchId && BATCH_PROGRESS.has(batchId)) {
          const prog = BATCH_PROGRESS.get(batchId);
          prog.processed += 1;
          BATCH_PROGRESS.set(batchId, prog);
          try { io.emit('lead.score.progress', { batchId, processed: prog.processed, total: prog.total }); } catch {}
          if (prog.processed >= prog.total) BATCH_PROGRESS.delete(batchId);
        }
      },
      { connection: { url: REDIS_URL } }
    );
  } catch (e) {
    console.warn('[queue] init failed', e.message || e);
  }
}

// ---------- AI endpoints ----------
// Semantic search over embeddings table
app.get('/api/ai/semantic-search', async (req, res) => {
  try {
    const { q = '', limit = 10, scope } = req.query;
    if (!q || String(q).trim().length === 0) return res.status(400).json({ error: 'Missing query ?q' });
    if (!hasDB) return res.status(503).json({ error: 'Database not configured' });
    if (!OPENAI_API_KEY) return res.status(503).json({ error: 'AI not configured' });

    // 1) Embed the query using OpenAI embeddings API
    const embRes = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${OPENAI_API_KEY}` },
      body: JSON.stringify({ model: OPENAI_EMBED_MODEL, input: String(q) })
    });
    if (!embRes.ok) {
      const err = await embRes.text();
      return res.status(500).json({ error: 'Embedding failed', detail: err });
    }
    const embJson = await embRes.json();
    const vec = embJson?.data?.[0]?.embedding;
    if (!Array.isArray(vec)) return res.status(500).json({ error: 'Invalid embedding response' });

    // 2) Vector search in Postgres (pgvector). Optional scope filter by entity_type
    const where = scope ? 'WHERE entity_type = $2' : '';
    const params = scope ? [vec, scope] : [vec];
    const sql = `
      SELECT id, owner_id, entity_type, entity_id, content,
             1 - (embedding <=> $1::vector) AS score
      FROM embeddings
      ${where}
      ORDER BY embedding <-> $1::vector
      LIMIT ${Number(limit) || 10}
    `;
    const r = await dbQuery(sql, params);
    res.json({ data: r.rows });
  } catch (e) {
    console.error('[ai] semantic-search error', e);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Summarize text (email/call transcript) with OpenAI
app.post('/api/ai/summarize', async (req, res) => {
  try {
    const { text, style = 'bullet' } = req.body || {};
    if (!text || String(text).trim().length === 0) return res.status(400).json({ error: 'text required' });
    if (!OPENAI_API_KEY) return res.status(503).json({ error: 'AI not configured' });
    const prompt = style === 'bullet'
      ? 'Summarize the following text into concise bullet points with action items and sentiment.'
      : 'Provide a concise summary with key points and next best actions.';

    const chatRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${OPENAI_API_KEY}` },
      body: JSON.stringify({
        model: OPENAI_SUMMARY_MODEL,
        messages: [
          { role: 'system', content: 'You are a helpful CRM assistant.' },
          { role: 'user', content: `${prompt}\n\n---\n${text}` }
        ],
        temperature: 0.2
      })
    });
    if (!chatRes.ok) {
      const err = await chatRes.text();
      return res.status(500).json({ error: 'Summarization failed', detail: err });
    }
    const out = await chatRes.json();
    const content = out?.choices?.[0]?.message?.content || '';
    res.json({ data: { summary: content } });
  } catch (e) {
    console.error('[ai] summarize error', e);
    res.status(500).json({ error: 'Summarization failed' });
  }
});

// Health moved to routes/health.js

// Templates (using memory list; could be fetched from DB templates table if populated)
app.get('/api/templates', async (_req, res) => {
  if (hasDB) {
    try {
      const r = await dbQuery('SELECT id, type, name FROM templates ORDER BY created_at DESC LIMIT 100');
      return res.json({ data: r.rows });
    } catch (e) {
      console.warn('[db] templates fallback to memory', e.message);
    }
  }
  res.json({ data: TEMPLATES });
});

// Branding Profiles
app.get('/api/branding-profiles', async (_req, res) => {
  if (hasDB) {
    try {
      const r = await dbQuery('SELECT * FROM branding_profiles ORDER BY created_at DESC LIMIT 100');
      return res.json({ data: r.rows });
    } catch (e) {
      console.warn('[db] branding-profiles fallback', e.message);
    }
  }
  res.json({ data: BRANDING_PROFILES });
});
app.post('/api/branding-profiles', async (req, res) => {
  const body = req.body || {};
  if (hasDB) {
    try {
      const r = await dbQuery(
        `INSERT INTO branding_profiles(name, logo_url, primary_color, secondary_color, heading_font, body_font, footer_note)
         VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
        [body.name, body.logo_url, body.primary_color, body.secondary_color, body.heading_font, body.body_font, body.footer_note]
      );
      return res.status(201).json({ data: r.rows[0] });
    } catch (e) {
      console.error('[db] create branding profile', e);
      return res.status(500).json({ error: 'Failed to create branding profile' });
    }
  }
  const profile = { id: uuid(), ...body, created_at: new Date().toISOString() };
  BRANDING_PROFILES.push(profile);
  res.status(201).json({ data: profile });
});

// Invoices
app.get('/api/invoices', async (_req, res) => {
  if (hasDB) {
    try {
      const r = await dbQuery('SELECT * FROM invoices ORDER BY created_at DESC LIMIT 200');
      return res.json({ data: r.rows });
    } catch (e) {
      console.warn('[db] invoices list fallback', e.message);
    }
  }
  res.json({ data: INVOICES });
});
app.post('/api/invoices', async (req, res) => {
  const body = req.body || {};
  if (hasDB) {
    try {
      const invRes = await dbQuery(
        `INSERT INTO invoices(invoice_number, currency_code, currency_symbol, amount, tax, status, due_date, paid_date, notes, template_id, branding_profile_id)
         VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
        [
          body.invoiceNumber,
          body.currency_code || 'USD',
          body.currency_symbol || '$',
          body.amount || 0,
          body.tax || 0,
          body.status || 'draft',
          body.due_date,
          body.paid_date || null,
          body.notes || null,
          body.template_id || null,
          body.branding_profile_id || null,
        ]
      );
      const inv = invRes.rows[0];
      const items = Array.isArray(body.items) ? body.items : [];
      for (const it of items) {
        await dbQuery(
          `INSERT INTO invoice_items(invoice_id, description, quantity, rate, amount) VALUES($1,$2,$3,$4,$5)`,
          [inv.id, it.description, Number(it.quantity) || 0, Number(it.rate) || 0, Number(it.amount) || 0]
        );
      }
      return res.status(201).json({ data: inv });
    } catch (e) {
      console.error('[db] create invoice error', e);
      return res.status(500).json({ error: 'Failed to create invoice' });
    }
  }
  const inv = {
    id: uuid(),
    invoiceNumber: body.invoiceNumber || `INV-${new Date().getFullYear()}-${String(INVOICES.length + 1).padStart(3, '0')}`,
    createdAt: new Date().toISOString().slice(0, 10),
    ...body,
  };
  INVOICES.unshift(inv);
  res.status(201).json({ data: inv });
});
app.patch('/api/invoices/:id', async (req, res) => {
  const { id } = req.params;
  if (hasDB) {
    try {
      const r = await dbQuery(
        `UPDATE invoices SET status = COALESCE($2,status), notes = COALESCE($3, notes), paid_date = COALESCE($4, paid_date), updated_at = NOW() WHERE id = $1 RETURNING *`,
        [id, req.body.status || null, req.body.notes || null, req.body.paid_date || null]
      );
      if (!r.rows[0]) return res.status(404).json({ error: 'Not found' });
      return res.json({ data: r.rows[0] });
    } catch (e) {
      console.error('[db] update invoice error', e);
      return res.status(500).json({ error: 'Failed to update' });
    }
  }
  const idx = INVOICES.findIndex((i) => i.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  INVOICES[idx] = { ...INVOICES[idx], ...req.body, updated_at: new Date().toISOString() };
  return res.json({ data: INVOICES[idx] });
});

// Public share link creation
app.post('/api/invoices/:id/share', async (req, res) => {
  const { id } = req.params;
  if (hasDB) {
    try {
      const inv = await dbQuery('SELECT id FROM invoices WHERE id = $1', [id]);
      if (!inv.rows[0]) return res.status(404).json({ error: 'Invoice not found' });
      const token = uuid();
      await dbQuery('INSERT INTO invoice_shares(invoice_id, token) VALUES($1,$2)', [id, token]);
      return res.status(201).json({ data: { token } });
    } catch (e) {
      console.error('[db] share create error', e);
      return res.status(500).json({ error: 'Failed to create share link' });
    }
  }
  const exists = INVOICES.find((i) => i.id === id);
  if (!exists) return res.status(404).json({ error: 'Invoice not found' });
  const token = uuid();
  INVOICE_SHARES.push({ token, invoiceId: id, created_at: new Date().toISOString() });
  res.status(201).json({ data: { token } });
});

// Fetch shared invoice by token
app.get('/api/share/:token', async (req, res) => {
  const { token } = req.params;
  if (hasDB) {
    try {
      const s = await dbQuery('SELECT invoice_id FROM invoice_shares WHERE token = $1', [token]);
      if (!s.rows[0]) return res.status(404).json({ error: 'Invalid token' });
      const invoiceId = s.rows[0].invoice_id;
      const invRes = await dbQuery('SELECT * FROM invoices WHERE id = $1', [invoiceId]);
      const inv = invRes.rows[0];
      if (!inv) return res.status(404).json({ error: 'Invoice not found' });
      const items = await dbQuery('SELECT description, quantity, rate, amount FROM invoice_items WHERE invoice_id = $1', [invoiceId]);
      return res.json({ data: { ...inv, items: items.rows } });
    } catch (e) {
      console.error('[db] get shared invoice', e);
      return res.status(500).json({ error: 'Failed to load shared invoice' });
    }
  }
  const share = INVOICE_SHARES.find((s) => s.token === token);
  if (!share) return res.status(404).json({ error: 'Invalid token' });
  const inv = INVOICES.find((i) => i.id === share.invoiceId);
  if (!inv) return res.status(404).json({ error: 'Invoice not found' });
  res.json({ data: inv });
});

// Track a view for a shared link
app.post('/api/share/:token/view', async (req, res) => {
  const { token } = req.params;
  if (hasDB) {
    try {
      const s = await dbQuery('SELECT invoice_id FROM invoice_shares WHERE token = $1', [token]);
      if (!s.rows[0]) return res.status(404).json({ error: 'Invalid token' });
      const user_agent = req.headers['user-agent'] || (req.body && req.body.ua) || '';
      const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
      await dbQuery('INSERT INTO invoice_views(invoice_id, user_agent, ip) VALUES($1,$2,$3)', [s.rows[0].invoice_id, user_agent, ip]);
      return res.sendStatus(204);
    } catch (e) {
      console.error('[db] track view', e);
      return res.status(500).json({ error: 'Failed to track view' });
    }
  }
  const share = INVOICE_SHARES.find((s) => s.token === token);
  if (!share) return res.status(404).json({ error: 'Invalid token' });
  const user_agent = req.headers['user-agent'] || (req.body && req.body.ua) || '';
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  INVOICE_VIEWS.push({ invoiceId: share.invoiceId, viewed_at: new Date().toISOString(), user_agent, ip });
  res.sendStatus(204);
});

// Reminder scheduler mock (polling every minute to demonstrate behavior)
setInterval(async () => {
  const now = new Date();
  try {
    if (hasDB) {
      // Send at most once per day per invoice (logged)
      const r = await dbQuery("SELECT id, invoice_number, due_date, status FROM invoices WHERE status <> 'paid' AND due_date IS NOT NULL AND due_date <= NOW()::date LIMIT 100");
      for (const inv of r.rows) {
        const key = `overdue-${inv.id}`;
        const last = REMINDERS.find((r) => r.id === key);
        if (!last || now.getTime() - new Date(last.last_sent_at || 0).getTime() > 1000 * 60 * 60 * 24) {
          const payload = { id: key, invoiceId: inv.id, trigger_type: 'overdue', offset_days: 0, last_sent_at: now.toISOString() };
          if (!last) REMINDERS.push(payload); else last.last_sent_at = payload.last_sent_at;
          console.log(`[reminder] Overdue reminder for invoice ${inv.invoice_number}`);
          // TODO: dispatch via email/SMS provider
        }
      }
    } else {
      // Memory fallback
      INVOICES.forEach((inv) => {
        const due = inv.dueDate ? new Date(inv.dueDate) : null;
        if (!due) return;
        const isOverdue = inv.status !== 'paid' && now > due;
        if (isOverdue) {
          const key = `overdue-${inv.id}`;
          const last = REMINDERS.find((r) => r.id === key);
          if (!last || now.getTime() - new Date(last.last_sent_at || 0).getTime() > 1000 * 60 * 60 * 24) {
            const payload = { id: key, invoiceId: inv.id, trigger_type: 'overdue', offset_days: 0, last_sent_at: now.toISOString() };
            if (!last) REMINDERS.push(payload); else last.last_sent_at = payload.last_sent_at;
            console.log(`[reminder] Overdue reminder for invoice ${inv.invoiceNumber}`);
          }
        }
      });
    }
  } catch (e) {
    console.error('[reminders] poller error', e);
  }
}, 60 * 1000);

// Payments (placeholders)
app.post('/api/payments/stripe/checkout', async (req, res) => {
  try {
    const { invoiceId, successUrl, cancelUrl } = req.body || {};
    if (!invoiceId) return res.status(400).json({ error: 'invoiceId required' });
    let inv;
    if (hasDB) {
      const r = await dbQuery('SELECT id, invoice_number, currency_code, amount, tax FROM invoices WHERE id = $1', [invoiceId]);
      inv = r.rows[0];
      if (!inv) return res.status(404).json({ error: 'Invoice not found' });
    } else {
      inv = INVOICES.find((i) => i.id === invoiceId);
      if (!inv) return res.status(404).json({ error: 'Invoice not found' });
    }

    if (!stripe) {
      return res.json({ url: 'https://stripe.example/checkout-session-placeholder' });
    }

    const currency = (inv.currency_code || 'usd').toLowerCase();
    const name = inv.invoice_number || inv.invoiceNumber || `Invoice ${inv.id}`;
    const total = Math.round(((Number(inv.amount) || 0) + (Number(inv.tax) || 0)) * 100);

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      success_url: successUrl || 'http://localhost:8080/invoices',
      cancel_url: cancelUrl || 'http://localhost:8080/invoices',
      metadata: { invoiceId: inv.id },
      line_items: [
        {
          price_data: {
            currency,
            product_data: { name },
            unit_amount: total,
          },
          quantity: 1,
        },
      ],
    });
    res.json({ url: session.url });
  } catch (e) {
    console.error('[stripe] checkout error', e);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});
app.post('/api/payments/mpesa/stkpush', async (req, res) => {
  // Minimal Daraja STK push flow using fetch (Node 18+). Requires MPESA_* env vars.
  const { phone, invoiceId, amount } = req.body || {};
  if (!phone || !invoiceId) return res.status(400).json({ error: 'phone and invoiceId required' });
  try {
    // Ensure invoice exists in current mode
    if (hasDB) {
      const r = await dbQuery('SELECT id FROM invoices WHERE id = $1', [invoiceId]);
      if (!r.rows[0]) return res.status(404).json({ error: 'Invoice not found' });
    } else {
      const inv = INVOICES.find((i) => i.id === invoiceId);
      if (!inv) return res.status(404).json({ error: 'Invoice not found' });
    }
    const { MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET, MPESA_SHORTCODE, MPESA_PASSKEY, MPESA_ENV } = process.env;
    if (!MPESA_CONSUMER_KEY || !MPESA_CONSUMER_SECRET || !MPESA_SHORTCODE || !MPESA_PASSKEY) {
      return res.json({ status: 'initiated', reference: uuid() });
    }
    const base = MPESA_ENV === 'production' ? 'https://api.safaricom.co.ke' : 'https://sandbox.safaricom.co.ke';
    // Get token
    const authRes = await fetch(`${base}/oauth/v1/generate?grant_type=client_credentials`, {
      headers: { Authorization: 'Basic ' + Buffer.from(`${MPESA_CONSUMER_KEY}:${MPESA_CONSUMER_SECRET}`).toString('base64') },
    });
    const auth = await authRes.json();
    const token = auth.access_token;
    const ts = new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14);
    const password = Buffer.from(`${MPESA_SHORTCODE}${MPESA_PASSKEY}${ts}`).toString('base64');
    const payload = {
      BusinessShortCode: MPESA_SHORTCODE,
      Password: password,
      Timestamp: ts,
      TransactionType: 'CustomerPayBillOnline',
      Amount: Math.round(Number(amount) || 1),
      PartyA: phone,
      PartyB: MPESA_SHORTCODE,
      PhoneNumber: phone,
      CallBackURL: `${process.env.PUBLIC_URL || 'http://localhost:3001'}/api/webhooks/mpesa`,
      AccountReference: invoiceId,
      TransactionDesc: 'Invoice Payment',
    };
    const stkRes = await fetch(`${base}/mpesa/stkpush/v1/processrequest`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const out = await stkRes.json();
    return res.json({ status: 'initiated', reference: out.CheckoutRequestID || uuid() });
  } catch (e) {
    console.error('[mpesa] stk push error', e);
    return res.status(500).json({ error: 'Mpesa STK push failed' });
  }
});

// Webhooks (placeholders)
app.post('/api/webhooks/mpesa', async (req, res) => {
  try {
    const body = req.body || {};
    const result = body?.Body?.stkCallback;
    if (result?.ResultCode === 0) {
      const metadata = Object.fromEntries((result.CallbackMetadata?.Item || []).map((it) => [it.Name, it.Value]));
      const invoiceId = result?.MerchantRequestID || result?.CheckoutRequestID || metadata?.AccountReference;
      if (invoiceId) {
        try {
          if (hasDB) {
            await dbQuery('UPDATE invoices SET status = $2, paid_date = NOW() WHERE id = $1', [invoiceId, 'paid']);
            await dbQuery('INSERT INTO payments(invoice_id, provider, status, amount, currency_code, external_id, raw) VALUES($1,$2,$3,$4,$5,$6,$7)', [
              invoiceId,
              'mpesa',
              'succeeded',
              Number(metadata?.Amount || 0),
              'KES',
              metadata?.MpesaReceiptNumber || result?.CheckoutRequestID,
              body,
            ]);
          } else {
            const inv = INVOICES.find((i) => i.id === invoiceId);
            if (inv) inv.status = 'paid';
          }
        } catch (e) {
          console.error('[mpesa] post-payment update failed', e);
        }
      }
    }
    res.sendStatus(200);
  } catch (e) {
    console.error('[mpesa] webhook error', e);
    res.sendStatus(200);
  }
});

io.on('connection', (socket) => {
  console.log('[ws] client connected', socket.id);
  socket.on('disconnect', () => console.log('[ws] client disconnected', socket.id));
});
// Centralized error handling (should be after all routes)
app.use(errorHandler);
server.listen(PORT, () => {
  console.log(`[server] Listening on http://localhost:${PORT}`);
});
