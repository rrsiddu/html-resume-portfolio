import express from 'express';
import { z } from 'zod';
import { pool } from '../db.js';
import { authRequired } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { estimateYieldPct } from '../services/soil.js';
import { sendEmail, sendSms } from '../services/notify.js';

const router = express.Router();

const schema = z.object({
  ph: z.number(),
  moisture: z.number().optional(),
  field_name: z.string().optional()
});

router.post('/analyze', authRequired, validate(schema), async (req, res) => {
  const { ph, moisture, field_name } = req.body;
  const { rows: rules } = await pool.query('SELECT * FROM crop_rules');
  const recommended = rules.filter(r => ph >= r.ph_min && ph <= r.ph_max)
    .map(r => ({ crop_name: r.crop_name, expected_yield_pct: estimateYieldPct(ph, r.optimal_ph) }));

  let alert = null;
  if (ph < 4.0) {
    alert = 'Too acidic — immediate liming required';
  }

  const record = await pool.query(
    `INSERT INTO soil_records(user_id, field_name, ph, moisture, recommended_crops, yield_pct, alert)
     VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [req.user.id, field_name || null, ph, moisture || null, JSON.stringify(recommended), recommended[0]?.expected_yield_pct || null, alert]
  );

  // critical alert notifications
  if (alert) {
    const { rows: userRows } = await pool.query('SELECT email, phone FROM users WHERE id=$1', [req.user.id]);
    const user = userRows[0] || {};
    const msg = `${alert}. pH=${ph}. Consider liming and acid-tolerant crops.`;
    if (user.email) {
      try { await sendEmail(user.email, 'Soil pH Critical Alert', msg); } catch {}
    }
    if (user.phone) {
      try { await sendSms(user.phone, msg); } catch {}
    }
  }

  res.json({
    alert,
    recommended_crops: recommended,
    remediation: alert ? [
      'Apply agricultural lime as per soil test recommendations',
      'Incorporate organic matter to buffer pH changes',
      'Consider acid-tolerant crops like tea, pineapple, sweet potato'
    ] : [],
    record: record.rows[0]
  });
});

export default router;
