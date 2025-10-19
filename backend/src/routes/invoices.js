import express from 'express';
import PDFDocument from 'pdfkit';
import { pool } from '../db.js';
import { authRequired } from '../middleware/auth.js';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';

const router = express.Router();

const createSchema = z.object({
  rental_id: z.string().uuid(),
  amount_inr: z.number().positive()
});

router.post('/', authRequired, validate(createSchema), async (req, res) => {
  const { rental_id, amount_inr } = req.body;
  // Ensure the rental belongs to requester unless admin
  const { rows: rRows } = await pool.query('SELECT user_id FROM warehouse_rentals WHERE id=$1', [rental_id]);
  const rental = rRows[0];
  if (!rental) return res.status(404).json({ error: 'Rental not found' });
  if (rental.user_id !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });

  const { rows } = await pool.query(
    `INSERT INTO invoices(rental_id, amount_inr) VALUES($1,$2) RETURNING *`,
    [rental_id, amount_inr]
  );
  res.status(201).json(rows[0]);
});

router.get('/:id.pdf', authRequired, async (req, res) => {
  const { id } = req.params;
  const { rows } = await pool.query(
    `SELECT i.*, r.user_id, r.warehouse_id, w.name as warehouse_name
     FROM invoices i
     JOIN warehouse_rentals r ON r.id=i.rental_id
     JOIN warehouses w ON w.id=r.warehouse_id
     WHERE i.id=$1`,
    [id]
  );
  const inv = rows[0];
  if (!inv) return res.status(404).json({ error: 'Not found' });
  if (inv.user_id !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });

  const doc = new PDFDocument();
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=invoice_${id}.pdf`);
  doc.pipe(res);
  doc.fontSize(18).text('SmartFarm Invoice');
  doc.moveDown();
  doc.fontSize(12).text(`Invoice ID: ${id}`);
  doc.text(`Warehouse: ${inv.warehouse_name}`);
  doc.text(`Amount (INR): ₹${Number(inv.amount_inr).toFixed(2)}`);
  doc.text(`Created: ${new Date(inv.created_at).toISOString()}`);
  doc.end();
});

export default router;
