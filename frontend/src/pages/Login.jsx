import React, { useState } from 'react'
import axios from 'axios'

const API = import.meta.env.VITE_API_BASE || 'http://localhost:8080'

export default function Login() {
  const [email, setEmail] = useState('admin@smartfarm.local')
  const [password, setPassword] = useState('admin123')
  const [msg, setMsg] = useState('')

  const login = async () => {
    try {
      const { data } = await axios.post(`${API}/api/auth/login`, { email, password })
      localStorage.setItem('token', data.token)
      setMsg('Login successful')
    } catch (e) {
      setMsg('Login failed')
    }
  }

  return (
    <div style={{ padding: 16 }}>
      <h2>Login</h2>
      <div>
        <label>Email: <input value={email} onChange={e=>setEmail(e.target.value)} /></label>
      </div>
      <div>
        <label>Password: <input type="password" value={password} onChange={e=>setPassword(e.target.value)} /></label>
      </div>
      <button onClick={login}>Login</button>
      <p>{msg}</p>
    </div>
  )
}
