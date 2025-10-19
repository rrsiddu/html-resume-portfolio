import express from 'express';
import { z } from 'zod';
import { pool } from '../db.js';
import { authRequired, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.use(authRequired, requireRole('admin'));

router.get('/crop-rules', async (_req, res) => {
  const { rows } = await pool.query('SELECT * FROM crop_rules ORDER BY crop_name');
  res.json(rows);
});

const ruleSchema = z.object({
  crop_name: z.string(),
  ph_min: z.number(),
  ph_max: z.number(),
  optimal_ph: z.number(),
  kc: z.number().optional()
});

router.post('/crop-rules', validate(ruleSchema), async (req, res) => {
  const { crop_name, ph_min, ph_max, optimal_ph, kc } = req.body;
  const { rows } = await pool.query(
    `INSERT INTO crop_rules(crop_name, ph_min, ph_max, optimal_ph, kc)
     VALUES($1,$2,$3,$4,$5) RETURNING *`,
    [crop_name, ph_min, ph_max, optimal_ph, kc ?? 0.9]
  );
  res.status(201).json(rows[0]);
});

router.put('/crop-rules/:id', validate(ruleSchema), async (req, res) => {
  const { id } = req.params;
  const { crop_name, ph_min, ph_max, optimal_ph, kc } = req.body;
  const { rows } = await pool.query(
    `UPDATE crop_rules SET crop_name=$1, ph_min=$2, ph_max=$3, optimal_ph=$4, kc=$5 WHERE id=$6 RETURNING *`,
    [crop_name, ph_min, ph_max, optimal_ph, kc ?? 0.9, id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
});

router.delete('/crop-rules/:id', async (req, res) => {
  const { id } = req.params;
  await pool.query('DELETE FROM crop_rules WHERE id=$1', [id]);
  res.status(204).send();
});

export default router;
