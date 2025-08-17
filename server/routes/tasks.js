import express from 'express';
import { v4 as uuid } from 'uuid';
import { requireAuth } from '../auth.js';

// In-memory tasks router. If you add DB later, extend handlers to use dbQuery.
export function createTasksRouter({ memory = {} } = {}) {
  const TASKS = memory.TASKS || [];
  const router = express.Router();

  // Attach auth for all routes (consistent with client auth usage)
  router.use(requireAuth);

  // List
  router.get('/', async (req, res) => {
    const { status } = req.query || {};
    const items = TASKS.filter((t) => (status ? t.status === status : true))
      .slice()
      .sort((a, b) => {
        if (a.status !== b.status) return a.status.localeCompare(b.status);
        const ao = typeof a.order === 'number' ? a.order : 0;
        const bo = typeof b.order === 'number' ? b.order : 0;
        if (ao !== bo) return ao - bo;
        return b.createdAt.localeCompare(a.createdAt);
      });
    return res.json({ data: items });
  });

  // Get by id
  router.get('/:id', async (req, res) => {
    const item = TASKS.find((t) => t.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    return res.json({ data: item });
  });

  // Create
  router.post('/', async (req, res) => {
    const body = req.body || {};
    const now = new Date().toISOString().slice(0, 10);
    // Determine order: if not provided, append to end of target status column
    const targetStatus = body.status || 'todo';
    const maxOrder = TASKS.filter((t) => t.status === targetStatus)
      .reduce((m, t) => Math.max(m, typeof t.order === 'number' ? t.order : -1), -1);
    const task = {
      id: uuid(),
      title: body.title || 'Untitled',
      status: targetStatus,
      priority: body.priority || 'low',
      description: body.description || '',
      assignee: body.assignee || null,
      dueDate: body.dueDate || null,
      projectId: body.projectId || null,
      clientId: body.clientId || null,
      tags: Array.isArray(body.tags) ? body.tags : [],
      order: typeof body.order === 'number' ? body.order : maxOrder + 1,
      createdAt: now,
      updatedAt: now,
    };
    TASKS.unshift(task);
    return res.status(201).json({ data: task });
  });

  // Update
  router.patch('/:id', async (req, res) => {
    const idx = TASKS.findIndex((t) => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    const prev = TASKS[idx];
    const updates = { ...req.body };

    // Handle status/order changes with reindexing per column
    const nextStatus = updates.status ?? prev.status;
    let nextOrder = typeof updates.order === 'number' ? updates.order : prev.order;

    // Remove from old column list
    const oldStatus = prev.status;
    // Apply other field updates (except order which we determine)
    const base = { ...prev, ...updates, status: nextStatus };

    // If status changed or order provided -> reposition
    if (oldStatus !== nextStatus || typeof updates.order === 'number') {
      // Temporarily remove the task
      TASKS.splice(idx, 1);

      // Reindex old column compactly
      const oldCol = TASKS.filter((t) => t.status === oldStatus)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      oldCol.forEach((t, i) => { t.order = i; });

      // Compute insertion index in new column
      const newCol = TASKS.filter((t) => t.status === nextStatus)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      const insertAt = Math.max(0, Math.min(
        typeof nextOrder === 'number' ? nextOrder : newCol.length,
        newCol.length
      ));

      // Shift down tasks at/after insertAt
      newCol.forEach((t, i) => {
        if (i >= insertAt) t.order = i + 1;
        else t.order = i;
      });

      // Insert updated task
      const updated = { ...base, order: insertAt, updatedAt: new Date().toISOString().slice(0, 10) };
      TASKS.push(updated);
      return res.json({ data: updated });
    }

    // No reordering, just update fields
    const updated = { ...base, updatedAt: new Date().toISOString().slice(0, 10) };
    TASKS[idx] = updated;
    return res.json({ data: updated });
  });

  // Delete
  router.delete('/:id', async (req, res) => {
    const idx = TASKS.findIndex((t) => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Not found' });
    TASKS.splice(idx, 1);
    return res.sendStatus(204);
  });

  return router;
}

export default createTasksRouter;
