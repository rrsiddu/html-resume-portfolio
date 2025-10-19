import express from 'express';
import { pool } from '../db.js';
import { authRequired } from '../middleware/auth.js';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { audit } from '../middleware/audit.js';

const router = express.Router();

const paymentSchema = z.object({
  rental_id: z.string().uuid(),
  amount_inr: z.number().positive(),
  method: z.enum(['cash','bank_transfer','upi','card']),
  status: z.enum(['pending','completed','failed']).default('completed'),
  reference: z.string().optional()
});

router.post('/', authRequired, validate(paymentSchema), audit('payment_create'), async (req, res) => {
  const { rental_id, amount_inr, method, status, reference } = req.body;
  const { rows } = await pool.query(
    `INSERT INTO payments(rental_id,user_id,amount_inr,method,status,reference)
     VALUES($1,$2,$3,$4,$5,$6) RETURNING *`,
    [rental_id, req.user.id, amount_inr, method, status, reference || null]
  );
  res.status(201).json(rows[0]);
});

router.get('/rental/:rentalId', authRequired, async (req, res) => {
  const { rentalId } = req.params;
  const { rows } = await pool.query('SELECT * FROM payments WHERE rental_id=$1 ORDER BY occurred_at DESC', [rentalId]);
  res.json(rows);
});

export default router;
