import express from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { authRequired } from '../middleware/auth.js';
import { fetchOpenWeather, fetchWeatherbit } from '../services/weather.js';
import { forecastIrrigationSchedule } from '../services/irrigation.js';

const router = express.Router();

const schema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  kcSeries: z.array(z.number()).min(1),
});

router.post('/schedule', authRequired, validate(schema), async (req, res) => {
  const { latitude, longitude, kcSeries } = req.body;
  const [ow, wb] = await Promise.all([
    fetchOpenWeather(latitude, longitude, new Date()).catch(() => null),
    fetchWeatherbit(latitude, longitude, new Date()).catch(() => null)
  ]);

  // Build naive temp forecast series (Celsius) using available providers
  const temps = [];
  if (wb?.data) {
    wb.data.slice(0, 7).forEach((d) => temps.push(d.temp));
  } else if (ow?.list) {
    // average 8x 3-hourly to daily
    for (let i = 0; i < 7; i++) {
      const start = i * 8;
      const dayTemps = ow.list.slice(start, start + 8).map((x) => x.main.temp);
      if (dayTemps.length) temps.push(dayTemps.reduce((a,b)=>a+b,0)/dayTemps.length);
    }
  }
  if (temps.length === 0) {
    // fallback mild temp
    for (let i = 0; i < 7; i++) temps.push(26);
  }
  const histMeans = temps.map(() => 4.2); // placeholder mean ET0 in mm/day for correction
  const schedule = forecastIrrigationSchedule({ kcSeries, forecastTempsC: temps, historicalEt0Means: histMeans });
  res.json({ schedule });
});

export default router;
