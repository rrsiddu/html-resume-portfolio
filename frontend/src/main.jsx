import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom'
import Dashboard from './pages/Dashboard.jsx'
import Warehouses from './pages/Warehouses.jsx'
import Irrigation from './pages/Irrigation.jsx'
import Soil from './pages/Soil.jsx'
import Login from './pages/Login.jsx'

function App() {
  return (
    <BrowserRouter>
      <nav style={{ padding: 12, borderBottom: '1px solid #ddd' }}>
        <Link to="/">Dashboard</Link> | <Link to="/warehouses">Warehouses</Link> | <Link to="/irrigation">Irrigation</Link> | <Link to="/soil">Soil</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Dashboard/>} />
        <Route path="/login" element={<Login/>} />
        <Route path="/warehouses" element={<Warehouses/>} />
        <Route path="/irrigation" element={<Irrigation/>} />
        <Route path="/soil" element={<Soil/>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}

createRoot(document.getElementById('root')).render(<App />)
