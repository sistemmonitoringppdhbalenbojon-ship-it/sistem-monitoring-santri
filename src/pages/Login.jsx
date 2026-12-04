
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import './Login.css'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (username === '' || password === '') {
      setError('Username dan Password tidak boleh kosong!')
      setLoading(false)
      return
    }

    try {
      const { data, error } = await supabase
        .from('user')
        .select('*')
        .eq('username', username)
        .eq('password', password)
        .single()

      if (error || !data) {
        setError('Username atau Password salah!')
        setLoading(false)
        return
      }

      localStorage.setItem('userLogin', JSON.stringify(data))

      navigate('/dashboard')

    } catch (err) {
      setError('Terjadi kesalahan sistem.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">

      {/* BAGIAN KIRI */}
      <div className="login-left">
        <div className="login-brand">
          <div className="login-logo">DH</div>
          <span>DARUL HIKMAH</span>
        </div>

        <div className="login-left-content">
          <span className="login-label">SISTEM INFORMASI PESANTREN</span>

          <h1>
            Sistem Monitoring
            <br />
            Santri Putri
          </h1>

          <p>
            Selamat datang di sistem monitoring santri putri
            Pondok Pesantren Darul Hikmah. Kelola informasi
            dan pantau perkembangan santri dengan lebih mudah.
          </p>

          <div className="login-illustration">
            <img
              src="/images/gedung.jpg"
              alt="Pondok Pesantren Darul Hikmah"
            />
          </div>
        </div>

        <div className="login-left-footer">
          © 2026 Pondok Pesantren Darul Hikmah
        </div>
      </div>

      {/* BAGIAN KANAN */}
      <div className="login-right">
        <div className="login-card">

          <div className="login-heading">
            <span className="login-heading-icon">✦</span>
            <h2>Selamat Datang Kembali</h2>
            <p>Silakan masuk ke akun admin Anda</p>
          </div>

          {error && (
            <div className="login-error">
              <span>!</span>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>

            <div className="login-form-group">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username"
                autoComplete="username"
              />
            </div>

            <div className="login-form-group">
              <label htmlFor="password">Password</label>

              <div className="login-password-wrapper">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  className="login-show-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Sembunyikan' : 'Lihat'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? 'Memproses...' : 'Masuk ke Dashboard'}
              {!loading && <span>→</span>}
            </button>

          </form>

          <div className="login-divider">
            <span>AKSES ADMIN</span>
          </div>

          <Link to="/" className="login-back">
            ← Kembali ke Beranda
          </Link>

        </div>

        <p className="login-security">
          Akses ini khusus untuk pengelola sistem.
        </p>
      </div>

    </div>
  )
}
