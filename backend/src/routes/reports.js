import express from 'express';
import { pool } from '../db.js';
import { authRequired } from '../middleware/auth.js';
import PDFDocument from 'pdfkit';
import { stringify } from 'csv-stringify';

const router = express.Router();

router.get('/warehouse-occupancy/:warehouseId', authRequired, async (req, res) => {
  const { warehouseId } = req.params;
  const { rows: whRows } = await pool.query('SELECT * FROM warehouses WHERE id=$1', [warehouseId]);
  const wh = whRows[0];
  if (!wh) return res.status(404).json({ error: 'Warehouse not found' });

  const { rows } = await pool.query(
    `SELECT type, SUM(quantity_tons) as qty
     FROM shipments WHERE warehouse_id=$1 GROUP BY type`,
    [warehouseId]
  );
  const inTons = Number(rows.find(r => r.type === 'IN')?.qty || 0);
  const outTons = Number(rows.find(r => r.type === 'OUT')?.qty || 0);
  const used = Math.max(inTons - outTons, 0);
  const utilization = wh.capacity_tons > 0 ? (used / Number(wh.capacity_tons)) * 100 : 0;

  res.json({
    warehouse: wh,
    used_tons: used,
    capacity_tons: Number(wh.capacity_tons),
    utilization_pct: Number(utilization.toFixed(2))
  });
});

router.get('/warehouse-occupancy/:warehouseId.csv', authRequired, async (req, res) => {
  const { warehouseId } = req.params;
  const { rows: whRows } = await pool.query('SELECT * FROM warehouses WHERE id=$1', [warehouseId]);
  const wh = whRows[0];
  if (!wh) return res.status(404).json({ error: 'Warehouse not found' });

  const { rows } = await pool.query(
    `SELECT type, SUM(quantity_tons) as qty
     FROM shipments WHERE warehouse_id=$1 GROUP BY type`,
    [warehouseId]
  );
  const inTons = Number(rows.find(r => r.type === 'IN')?.qty || 0);
  const outTons = Number(rows.find(r => r.type === 'OUT')?.qty || 0);
  const used = Math.max(inTons - outTons, 0);
  const utilization = wh.capacity_tons > 0 ? (used / Number(wh.capacity_tons)) * 100 : 0;

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=warehouse_${warehouseId}_occupancy.csv`);

  const stringifier = stringify({ header: true, columns: ['warehouse','capacity_tons','used_tons','utilization_pct'] });
  stringifier.pipe(res);
  stringifier.write([wh.name, Number(wh.capacity_tons), used, Number(utilization.toFixed(2))]);
  stringifier.end();
});

router.get('/warehouse-occupancy/:warehouseId.pdf', authRequired, async (req, res) => {
  const { warehouseId } = req.params;
  const { rows: whRows } = await pool.query('SELECT * FROM warehouses WHERE id=$1', [warehouseId]);
  const wh = whRows[0];
  if (!wh) return res.status(404).json({ error: 'Warehouse not found' });

  const { rows } = await pool.query(
    `SELECT type, SUM(quantity_tons) as qty
     FROM shipments WHERE warehouse_id=$1 GROUP BY type`,
    [warehouseId]
  );
  const inTons = Number(rows.find(r => r.type === 'IN')?.qty || 0);
  const outTons = Number(rows.find(r => r.type === 'OUT')?.qty || 0);
  const used = Math.max(inTons - outTons, 0);
  const utilization = wh.capacity_tons > 0 ? (used / Number(wh.capacity_tons)) * 100 : 0;

  const doc = new PDFDocument();
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=warehouse_${warehouseId}_occupancy.pdf`);
  doc.pipe(res);
  doc.fontSize(18).text('Warehouse Occupancy Report');
  doc.moveDown();
  doc.fontSize(12).text(`Warehouse: ${wh.name}`);
  doc.text(`Capacity (tons): ${Number(wh.capacity_tons)}`);
  doc.text(`Used (tons): ${used}`);
  doc.text(`Utilization (%): ${Number(utilization.toFixed(2))}`);
  doc.end();
});

export default router;
