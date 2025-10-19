import React, { useState } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_BASE || 'http://localhost:8080'

export default function Irrigation() {
  const [lat, setLat] = useState(28.6)
  const [lon, setLon] = useState(77.2)
  const [kc, setKc] = useState('1,1,1,1,1,1,1')
  const [result, setResult] = useState(null)
  const token = localStorage.getItem('token') || ''

  const run = async () => {
    const kcSeries = kc.split(',').map(x=>parseFloat(x.trim())).filter(x=>!Number.isNaN(x))
    const { data } = await axios.post(`${API}/api/irrigation/schedule`, { latitude: Number(lat), longitude: Number(lon), kcSeries }, { headers: { Authorization: `Bearer ${token}` }})
    setResult(data)
  }

  return (
    <div style={{ padding: 16 }}>
      <h2>Irrigation Schedule</h2>
      <div>
        <label>Latitude: <input value={lat} onChange={e=>setLat(e.target.value)} /></label>
        <label style={{marginLeft:8}}>Longitude: <input value={lon} onChange={e=>setLon(e.target.value)} /></label>
      </div>
      <div>
        <label>Kc series (7 days): <input value={kc} onChange={e=>setKc(e.target.value)} style={{width:300}} /></label>
        <button onClick={run} style={{marginLeft:8}}>Generate</button>
      </div>
      {result && (
        <ul>
          {result.schedule.map(d => (
            <li key={d.date}>{d.date}: {d.requirement_mm} mm</li>
          ))}
        </ul>
      )}
    </div>
  )
}
