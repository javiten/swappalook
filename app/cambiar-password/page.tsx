'use client'
import { useState } from 'react'
import { ArrowRight, KeyRound } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

// Shown after a password reset: the account carries
// user_metadata.must_change_password = true until the user picks a new one.
// lib/supabase/proxy.ts sends flagged users here and keeps them here.
const TEMP_PASSWORD = 'swappa123'

export default function ChangePasswordPage() {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (password.length < 8) return setError('La contraseña debe tener al menos 8 caracteres.')
    if (password === TEMP_PASSWORD) return setError('Elegí una contraseña distinta a la temporal.')
    if (password !== confirm) return setError('Las contraseñas no coinciden.')
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password, data: { must_change_password: false } })
    if (error) {
      setError(error.message.includes('different') ? 'La nueva contraseña tiene que ser distinta a la actual.' : 'No se pudo cambiar la contraseña. Probá de nuevo.')
      setLoading(false)
      return
    }
    // Refresh the session cookie so the proxy sees the cleared flag.
    await supabase.auth.refreshSession()
    sessionStorage.setItem('swappalook:show-splash', '1')
    window.location.replace('/')
  }

  async function logout() {
    await createClient().auth.signOut()
    window.location.replace('/login')
  }

  return <main className="login-page"><div className="login-card"><div className="brand-mark"><KeyRound size={20}/></div><p className="eyebrow">PRIMER INGRESO</p><h1>Nueva <span>contraseña</span></h1><p className="login-copy">Por seguridad, elegí tu propia contraseña antes de continuar.</p><form onSubmit={submit} className="login-form"><label>Nueva contraseña<input value={password} onChange={e=>setPassword(e.target.value)} type="password" autoComplete="new-password" minLength={8} required /></label><label>Repetí la contraseña<input value={confirm} onChange={e=>setConfirm(e.target.value)} type="password" autoComplete="new-password" minLength={8} required /></label>{error && <p className="form-error">{error}</p>}<button className="primary-button" disabled={loading}>{loading ? 'Guardando…' : 'Guardar y entrar'}<ArrowRight size={18}/></button></form><button type="button" className="logout" style={{margin:'18px auto 0'}} onClick={logout}>Salir</button></div></main>
}
