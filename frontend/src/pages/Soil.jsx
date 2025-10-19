import React, { useState } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_BASE || 'http://localhost:8080'

export default function Soil() {
  const [ph, setPh] = useState(6.5)
  const [moisture, setMoisture] = useState('')
  const [result, setResult] = useState(null)
  const token = localStorage.getItem('token') || ''

  const analyze = async () => {
    const { data } = await axios.post(`${API}/api/soil/analyze`, { ph: Number(ph), moisture: moisture ? Number(moisture) : undefined }, { headers: { Authorization: `Bearer ${token}` }})
    setResult(data)
  }

  return (
    <div style={{ padding: 16 }}>
      <h2>Soil Monitoring</h2>
      <div>
        <label>Soil pH: <input value={ph} onChange={e=>setPh(e.target.value)} /></label>
        <label style={{marginLeft:8}}>Soil moisture (% optional): <input value={moisture} onChange={e=>setMoisture(e.target.value)} /></label>
        <button onClick={analyze} style={{marginLeft:8}}>Analyze</button>
      </div>
      {result && (
        <div>
          {result.alert && <p style={{color:'red', fontWeight:'bold'}}>{result.alert}</p>}
          <h4>Recommended Crops</h4>
          <ul>
            {result.recommended_crops.map(r => (
              <li key={r.crop_name}>{r.crop_name}: {r.expected_yield_pct}% of optimal</li>
            ))}
          </ul>
          {result.remediation?.length > 0 && (
            <div>
              <h4>Remediation</h4>
              <ul>
                {result.remediation.map((s,i)=>(<li key={i}>{s}</li>))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
