import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function ensureTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      filename TEXT UNIQUE NOT NULL,
      run_at TIMESTAMP WITH TIME ZONE DEFAULT now()
    );
  `);
}

async function alreadyRun(filename) {
  const { rows } = await pool.query('SELECT 1 FROM schema_migrations WHERE filename=$1', [filename]);
  return rows.length > 0;
}

async function runSql(sql) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('COMMIT');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

export async function migrate() {
  await ensureTable();
  const dir = path.join(__dirname, 'migrations');
  if (!fs.existsSync(dir)) return;
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort();
  for (const file of files) {
    if (await alreadyRun(file)) continue;
    const sql = fs.readFileSync(path.join(dir, file), 'utf8');
    await runSql(sql);
    await pool.query('INSERT INTO schema_migrations(filename) VALUES($1)', [file]);
    console.log(`Migration applied: ${file}`);
  }
}

if (process.argv[1] && process.argv[1].includes('migrate.js')) {
  migrate().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
}
