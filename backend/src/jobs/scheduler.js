import cron from 'node-cron';
import { pool } from '../db.js';
import { fetchOpenWeather, fetchWeatherbit } from '../services/weather.js';

export function scheduleJobs() {
  // Refresh weather caches every 6 hours for all fields
  cron.schedule('0 */6 * * *', async () => {
    const { rows: fields } = await pool.query('SELECT DISTINCT latitude, longitude FROM fields');
    for (const f of fields) {
      await Promise.all([
        fetchOpenWeather(f.latitude, f.longitude, new Date()).catch(()=>{}),
        fetchWeatherbit(f.latitude, f.longitude, new Date()).catch(()=>{})
      ]);
    }
  });
}
