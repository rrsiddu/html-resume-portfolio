import axios from 'axios';
import dayjs from 'dayjs';
import { pool } from '../db.js';
import { config } from '../config.js';

async function getCached(latitude, longitude, date, source) {
  const { rows } = await pool.query(
    `SELECT payload FROM weather_cache WHERE latitude=$1 AND longitude=$2 AND date=$3 AND source=$4`,
    [latitude, longitude, date, source]
  );
  return rows[0]?.payload || null;
}

async function setCache(latitude, longitude, date, source, payload) {
  await pool.query(
    `INSERT INTO weather_cache(latitude,longitude,date,source,payload)
     VALUES($1,$2,$3,$4,$5)
     ON CONFLICT (latitude,longitude,date,source)
     DO UPDATE SET payload=EXCLUDED.payload, created_at=now()`,
    [latitude, longitude, date, source, payload]
  );
}

export async function fetchOpenWeather(latitude, longitude, date) {
  const d = dayjs(date).format('YYYY-MM-DD');
  const cached = await getCached(latitude, longitude, d, 'openweather');
  if (cached) return cached;
  if (!config.openWeatherKey) return null;
  const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${config.openWeatherKey}&units=metric`;
  const { data } = await axios.get(url);
  await setCache(latitude, longitude, d, 'openweather', data);
  return data;
}

export async function fetchWeatherbit(latitude, longitude, date) {
  const d = dayjs(date).format('YYYY-MM-DD');
  const cached = await getCached(latitude, longitude, d, 'weatherbit');
  if (cached) return cached;
  if (!config.weatherbitKey) return null;
  const url = `https://api.weatherbit.io/v2.0/forecast/daily?lat=${latitude}&lon=${longitude}&key=${config.weatherbitKey}`;
  const { data } = await axios.get(url);
  await setCache(latitude, longitude, d, 'weatherbit', data);
  return data;
}

export function biasCorrect(predictions, historicalDailyMeans) {
  // Simple bias correction: subtract mean error of last N days
  // predictions: array of numbers
  // historicalDailyMeans: array matching length of predictions
  if (!Array.isArray(predictions) || !Array.isArray(historicalDailyMeans)) return predictions;
  const corrected = predictions.map((p, idx) => {
    const hist = historicalDailyMeans[idx] ?? 0;
    const bias = p - hist;
    return p - 0.5 * bias; // partial correction
  });
  return corrected;
}
