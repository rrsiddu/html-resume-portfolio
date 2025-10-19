import { pool } from '../db.js';
import bcrypt from 'bcryptjs';

export async function seedDefaults() {
  const adminEmail = 'admin@smartfarm.local';
  const adminPass = await bcrypt.hash('admin123', 10);
  await pool.query(
    `INSERT INTO users (email, password_hash, name, role)
     VALUES ($1,$2,$3,$4)
     ON CONFLICT (email) DO NOTHING`,
    [adminEmail, adminPass, 'Administrator', 'admin']
  );

  // Minimal crop rules seed
  const rules = [
    { crop: 'Wheat', min: 6.0, max: 7.5, opt: 6.8, kc: 1.0 },
    { crop: 'Rice', min: 5.5, max: 7.0, opt: 6.5, kc: 1.05 },
    { crop: 'Maize', min: 5.8, max: 7.0, opt: 6.2, kc: 1.0 },
    { crop: 'Potato', min: 5.0, max: 6.0, opt: 5.5, kc: 0.95 },
    { crop: 'Tea', min: 4.5, max: 5.5, opt: 5.0, kc: 0.9 },
    { crop: 'Sugarcane', min: 6.0, max: 7.5, opt: 6.5, kc: 1.25 }
  ];
  for (const r of rules) {
    await pool.query(
      `INSERT INTO crop_rules (crop_name, ph_min, ph_max, optimal_ph, kc)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT DO NOTHING`,
      [r.crop, r.min, r.max, r.opt, r.kc]
    );
  }

  // Seed sample warehouses if none exist
  const { rows: whCount } = await pool.query('SELECT COUNT(1) FROM warehouses');
  if (Number(whCount[0].count) === 0) {
    await pool.query(
      `INSERT INTO warehouses (name, location, capacity_tons, price_per_ton_inr, contact_info, source_url)
       VALUES
       ('FCI Depot Delhi', 'Delhi, India', 5000, 1200, '0120-000000', 'https://www.scribd.com/document/459489577/Appendix-IX'),
       ('State Warehouse Lucknow', 'Lucknow, Uttar Pradesh', 8000, 1000, '0522-000000', 'https://www.scribd.com/document/459489577/Appendix-IX'),
       ('APMC Pune', 'Pune, Maharashtra', 6000, 1100, '020-000000', 'https://www.scribd.com/document/459489577/Appendix-IX')`
    );
  }
}
