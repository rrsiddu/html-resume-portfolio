import express from 'express';
import { pool } from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { audit } from '../middleware/audit.js';

const router = express.Router();

router.get('/', async (_req, res) => {
  const { rows } = await pool.query('SELECT * FROM warehouses ORDER BY name');
  res.json(rows);
});

const upsertSchema = z.object({
  name: z.string().min(1),
  location: z.string().min(1),
  capacity_tons: z.number().positive(),
  price_per_ton_inr: z.number().positive(),
  contact_info: z.string().optional(),
  source_url: z.string().url().optional()
});

router.post('/', authRequired, requireRole('admin','warehouse_manager'), validate(upsertSchema), audit('warehouse_create'), async (req, res) => {
  const { name, location, capacity_tons, price_per_ton_inr, contact_info, source_url } = req.body;
  const { rows } = await pool.query(
    `INSERT INTO warehouses(name,location,capacity_tons,price_per_ton_inr,contact_info,source_url)
     VALUES($1,$2,$3,$4,$5,$6) RETURNING *`,
    [name, location, capacity_tons, price_per_ton_inr, contact_info || null, source_url || null]
  );
  res.status(201).json(rows[0]);
});

router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const { rows } = await pool.query('SELECT * FROM warehouses WHERE id=$1', [id]);
  const warehouse = rows[0];
  if (!warehouse) return res.status(404).json({ error: 'Not found' });
  const { rows: shipments } = await pool.query(
    `SELECT * FROM shipments WHERE warehouse_id=$1 ORDER BY occurred_at DESC LIMIT 50`,
    [id]
  );
  res.json({ ...warehouse, shipments });
});

router.put('/:id', authRequired, requireRole('admin','warehouse_manager'), validate(upsertSchema), audit('warehouse_update'), async (req, res) => {
  const { id } = req.params;
  const { name, location, capacity_tons, price_per_ton_inr, contact_info, source_url } = req.body;
  const { rows } = await pool.query(
    `UPDATE warehouses SET name=$1, location=$2, capacity_tons=$3, price_per_ton_inr=$4, contact_info=$5, source_url=$6
     WHERE id=$7 RETURNING *`,
    [name, location, capacity_tons, price_per_ton_inr, contact_info || null, source_url || null, id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

export default router;
