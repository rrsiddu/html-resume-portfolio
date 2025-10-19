import React, { useEffect, useState } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_BASE || 'http://localhost:8080'

export default function Dashboard() {
  const [health, setHealth] = useState('')
  useEffect(() => {
    axios.get(`${API}/health`).then(r => setHealth(r.data.status)).catch(()=>setHealth('down'))
  }, [])
  return (
    <div style={{ padding: 16 }}>
      <h2>SmartFarm Dashboard</h2>
      <p>Backend health: {health}</p>
      <p>All quantities shown in tons; currency in INR.</p>
    </div>
  )
}
