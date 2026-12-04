
import { useState, useEffect } from 'react'
import ProfilSantriHeader from '../components/ProfilSantriHeader'

const IkonSantri = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>

const IkonNilai = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>

const IkonHafalan = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>

const IkonAbsensi = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>

const IkonInfo = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>

const IkonJadwal = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ec4899" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>

const IkonPembayaran = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line><path d="M6 15h3"></path></svg>

export default function Dashboard() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const userStr = localStorage.getItem('userLogin')
    if (userStr) setUser(JSON.parse(userStr))
  }, [])

  const isAdmin = user?.role === 'admin'
  const isUstadzah = user?.role === 'ustadzah'
  const isStaff = isAdmin || isUstadzah

  const roleLabel = isAdmin
    ? 'Administrator'
    : isUstadzah
    ? 'Ustadzah'
    : 'Santri'

  const Card = ({ title, subtitle, icon, path }) => (
    <a href={path} style={{ textDecoration: 'none' }}>
      <div
        style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
          transition: 'all 0.2s',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
        onMouseEnter={(e) => e.currentTarget.style.borderColor = '#cbd5e1'}
        onMouseLeave={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {icon}
          <h3 style={{ margin: 0, fontSize: '16px', color: '#1e293b' }}>
            {title}
          </h3>
        </div>

        <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
          {subtitle}
        </p>
      </div>
    </a>
  )

  return (
    <div>
      {!isStaff && <ProfilSantriHeader />}

      <div style={{ marginBottom: '25px' }}>
        <h1 style={{ margin: '0 0 5px 0', fontSize: '24px', color: '#1e293b' }}>
          Dashboard
        </h1>
      </div>

      <div style={{ marginBottom: '25px' }}>
        <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>
          Selamat datang, {user?.nama} ({roleLabel}).
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '20px',
          marginBottom: '30px',
        }}
      >
        {isStaff && (
          <Card
            title="Data Santri"
            subtitle="Lihat daftar seluruh santri"
            icon={<IkonSantri />}
            path="/santri"
          />
        )}

        <Card
          title={isStaff ? 'Kelola Jadwal' : 'Jadwal Diniyah'}
          subtitle={
            isStaff
              ? 'Atur jadwal pelajaran diniyah'
              : 'Lihat jadwal pelajaran diniyah'
          }
          icon={<IkonJadwal />}
          path={isStaff ? '/manajemen-jadwal' : '/jadwal-diniyah'}
        />

        <Card
          title={isStaff ? (isAdmin ? 'Validasi Nilai' : 'Input Nilai') : 'Nilai Saya'}
          subtitle={
            isStaff
              ? isAdmin
                ? 'Setujui nilai dari Ustadzah'
                : 'Masukkan nilai akademik'
              : 'Lihat nilai akademik Anda'
          }
          icon={<IkonNilai />}
          path="/nilai"
        />

        <Card
          title={isStaff ? (isAdmin ? 'Validasi Hafalan' : 'Input Hafalan') : 'Hafalan Saya'}
          subtitle={
            isStaff
              ? isAdmin
                ? 'Setujui hafalan dari Ustadzah'
                : 'Catat progres hafalan santri'
              : 'Lihat progres hafalan Anda'
          }
          icon={<IkonHafalan />}
          path="/hafalan"
        />

        <Card
          title={isStaff ? (isAdmin ? 'Validasi Absensi' : 'Input Absensi') : 'Absensi Saya'}
          subtitle={
            isStaff
              ? isAdmin
                ? 'Setujui absensi dari Ustadzah'
                : 'Catat kehadiran harian'
              : 'Lihat rekap kehadiran Anda'
          }
          icon={<IkonAbsensi />}
          path="/absensi"
        />

        {!isStaff && (
          <Card
            title="Riwayat Pembayaran"
            subtitle="Lihat catatan pembayaran dan status pelunasan"
            icon={<IkonPembayaran />}
            path="/riwayat-pembayaran"
          />
        )}

        {isAdmin && (
          <>
            <Card
              title="Kelola Pengumuman"
              subtitle="Buat info untuk website"
              icon={<IkonInfo />}
              path="/manajemen-pengumuman"
            />

            <Card
              title="Data Guru"
              subtitle="Kelola daftar ustadzah"
              icon={<IkonInfo />}
              path="/data-guru"
            />

            <Card
              title="Manajemen Pembayaran"
              subtitle="Catat dan verifikasi pembayaran santri"
              icon={<IkonPembayaran />}
              path="/manajemen-pembayaran"
            />
          </>
        )}
      </div>

      <div
        style={{
          backgroundColor: 'white',
          padding: '25px',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
        }}
      >
        <h3 style={{ margin: '0 0 15px 0', fontSize: '16px', color: '#1e293b' }}>
          Aktivitas terbaru
        </h3>

        <p style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>
          {isAdmin
            ? 'Anda bertindak sebagai jembatan validasi. Periksa menu Validasi Nilai, Hafalan, Absensi, dan Manajemen Pembayaran untuk mengelola data.'
            : isUstadzah
            ? 'Pastikan semua data (Nilai, Absensi, Hafalan) dan Jadwal diinput dengan teliti sebelum disetujui oleh Admin.'
            : 'Selamat datang di portal santri. Di sini Anda dapat melihat data Nilai, Hafalan, Absensi, Jadwal, serta Riwayat Pembayaran milik Anda sendiri.'}
        </p>
      </div>
    </div>
  )
}
