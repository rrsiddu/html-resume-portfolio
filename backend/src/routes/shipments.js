import express from 'express';
import { pool, withTransaction } from '../db.js';
import { authRequired } from '../middleware/auth.js';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { audit } from '../middleware/audit.js';

const router = express.Router();

const createSchema = z.object({
  warehouse_id: z.string().uuid(),
  rental_id: z.string().uuid().optional(),
  type: z.enum(['IN','OUT']),
  quantity_tons: z.number().positive(),
  price_inr: z.number().nonnegative().optional(),
  occurred_at: z.string().datetime().optional(),
  reference: z.string().optional()
});

router.post('/', authRequired, validate(createSchema), audit('shipment_create'), async (req, res) => {
  const { warehouse_id, rental_id, type, quantity_tons, price_inr, occurred_at, reference } = req.body;

  const result = await withTransaction(async (client) => {
    const { rows } = await client.query(
      `INSERT INTO shipments(warehouse_id, rental_id, type, quantity_tons, price_inr, occurred_at, reference)
       VALUES($1,$2,$3,$4,$5,COALESCE($6, now()),$7) RETURNING *`,
      [warehouse_id, rental_id || null, type, quantity_tons, price_inr || null, occurred_at || null, reference || null]
    );

    return rows[0];
  });

  res.status(201).json(result);
});

router.get('/warehouse/:warehouseId', authRequired, async (req, res) => {
  const { warehouseId } = req.params;
  const { rows } = await pool.query(
    `SELECT * FROM shipments WHERE warehouse_id=$1 ORDER BY occurred_at DESC`,
    [warehouseId]
  );
  res.json(rows);
});

export default router;
