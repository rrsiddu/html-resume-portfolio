import React, { useEffect, useState } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_BASE || 'http://localhost:8080'

export default function Warehouses() {
  const [data, setData] = useState([])
  const [error, setError] = useState('')
  useEffect(() => {
    axios.get(`${API}/api/warehouses`).then(r => setData(r.data)).catch(e=>setError(e.message))
  }, [])

  return (
    <div style={{ padding: 16 }}>
      <h2>Warehouses</h2>
      {error && <p style={{color:'red'}}>{error}</p>}
      <p>Reference list: <a href="https://www.scribd.com/document/459489577/Appendix-IX" target="_blank">Appendix-IX</a></p>
      <table border="1" cellPadding="6">
        <thead>
          <tr>
            <th>Name</th><th>Location</th><th>Capacity (tons)</th><th>Price/ton (INR)</th><th>Reports</th>
          </tr>
        </thead>
        <tbody>
          {data.map(w => (
            <tr key={w.id}>
              <td>{w.name}</td>
              <td>{w.location}</td>
              <td>{Number(w.capacity_tons)}</td>
              <td>₹ {Number(w.price_per_ton_inr)}</td>
              <td>
                <a href={`${API}/api/reports/warehouse-occupancy/${w.id}`} target="_blank">JSON</a>{' | '}
                <a href={`${API}/api/reports/warehouse-occupancy/${w.id}.csv`} target="_blank">CSV</a>{' | '}
                <a href={`${API}/api/reports/warehouse-occupancy/${w.id}.pdf`} target="_blank">PDF</a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
