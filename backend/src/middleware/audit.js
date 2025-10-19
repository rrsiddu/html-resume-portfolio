import { pool } from '../db.js';

export function audit(action) {
  return async (req, _res, next) => {
    try {
      const userId = req.user?.id || null;
      const ip = req.ip;
      const metadata = { path: req.path, method: req.method, body: req.body };
      await pool.query(
        'INSERT INTO audit_logs(user_id, action, metadata, ip) VALUES($1,$2,$3,$4)',
        [userId, action, metadata, ip]
      );
    } catch (e) {
      // swallow audit errors
      console.warn('Audit log failed', e.message);
    }
    next();
  };
}
