import express from 'express';
import { z } from 'zod';
import { pool } from '../db.js';
import { authRequired } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

const createSchema = z.object({
  warehouse_id: z.string().uuid(),
  start_date: z.string(),
  end_date: z.string().optional(),
  negotiated_price_inr: z.number().optional()
});

router.post('/', authRequired, validate(createSchema), async (req, res) => {
  const { warehouse_id, start_date, end_date, negotiated_price_inr } = req.body;
  const { rows } = await pool.query(
    `INSERT INTO warehouse_rentals(warehouse_id,user_id,start_date,end_date,status,negotiated_price_inr)
     VALUES($1,$2,$3,$4,'active',$5) RETURNING *`,
    [warehouse_id, req.user.id, start_date, end_date || null, negotiated_price_inr || null]
  );
  res.status(201).json(rows[0]);
});

router.get('/mine', authRequired, async (req, res) => {
  const { rows } = await pool.query(
    `SELECT r.*, w.name as warehouse_name FROM warehouse_rentals r
     JOIN warehouses w ON w.id=r.warehouse_id
     WHERE r.user_id=$1 ORDER BY r.start_date DESC`,
    [req.user.id]
  );
  res.json(rows);
});

export default router;
