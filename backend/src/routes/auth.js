import express from 'express';
import bcrypt from 'bcryptjs';
import { pool } from '../db.js';
import { z } from 'zod';
import { signToken } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  role: z.enum(['farmer','warehouse_manager','admin']).optional().default('farmer'),
  phone: z.string().optional()
});

router.post('/register', validate(registerSchema), async (req, res) => {
  const { email, password, name, role, phone } = req.body;
  const hash = await bcrypt.hash(password, 10);
  const { rows } = await pool.query(
    'INSERT INTO users(email,password_hash,name,role,phone) VALUES($1,$2,$3,$4,$5) RETURNING id,email,name,role',
    [email, hash, name, role, phone || null]
  );
  const user = rows[0];
  const token = signToken({ id: user.id, role: user.role, email: user.email, name: user.name });
  res.json({ user, token });
});

const loginSchema = z.object({ email: z.string().email(), password: z.string().min(6) });
router.post('/login', validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;
  const { rows } = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
  const user = rows[0];
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const token = signToken({ id: user.id, role: user.role, email: user.email, name: user.name });
  res.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role }, token });
});

export default router;
