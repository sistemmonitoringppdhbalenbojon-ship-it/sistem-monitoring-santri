import { Link, useLocation, useNavigate } from 'react-router-dom'

export default function Sidebar() {
  const location = useLocation()
  const navigate = useNavigate()
  
  const userStr = localStorage.getItem('userLogin')
  const user = userStr ? JSON.parse(userStr) : null

  const isAdmin = user?.role === 'admin'
  const isUstadzah = user?.role === 'ustadzah'
  const isStaff = isAdmin || isUstadzah 
  
  const panelLabel = isAdmin ? 'Admin' : (isUstadzah ? 'Ustadzah' : 'Santri')

  const handleLogout = () => {
    localStorage.removeItem('userLogin')
    navigate('/login')
  }

  const renderLink = (path, name, icon) => {
    const isActive = location.pathname === path
    return (
      <Link to={path} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 20px', margin: '2px 10px', borderRadius: '8px', color: isActive ? '#2563eb' : '#475569', backgroundColor: isActive ? '#eff6ff' : 'transparent', textDecoration: 'none', fontWeight: isActive ? '600' : '500', fontSize: '14px', transition: 'all 0.2s' }}>
        <span style={{ fontSize: '16px' }}>{icon}</span> {name}
      </Link>
    )
  }

  const SectionTitle = ({ title }) => (
    <div style={{ padding: '15px 20px 5px', fontSize: '11px', fontWeight: 'bold', color: '#94a3b8', letterSpacing: '1px' }}>
      {title}
    </div>
  )

  return (
    <div className="no-print" style={{ width: '260px', backgroundColor: 'white', height: '100vh', position: 'fixed', left: 0, top: 0, borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', zIndex: 100 }}>
      <div style={{ backgroundColor: '#0f172a', padding: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{ backgroundColor: 'white', padding: '5px', borderRadius: '8px' }}>
          <span style={{ fontSize: '20px' }}>🎓</span>
        </div>
        <div>
          <h2 style={{ color: 'white', margin: 0, fontSize: '16px', fontWeight: 'bold' }}>DARUL HIKMAH</h2>
          <p style={{ color: '#94a3b8', margin: 0, fontSize: '11px' }}>Panel {panelLabel}</p>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', paddingBottom: '20px' }}>
        
        <SectionTitle title="MENU UTAMA" />
        {renderLink('/dashboard', 'Dashboard', '📊')}

        {isAdmin && (
          <>
            <SectionTitle title="Manajemen Website" />
            {renderLink('/manajemen-konten', 'Edit Profil & Visi Misi', '🏠')}
            {renderLink('/manajemen-kurikulum', 'Edit Kurikulum', '📚')}
            {renderLink('/manajemen-kegiatan', 'Edit Kegiatan', '📅')}
            {renderLink('/manajemen-pengumuman', 'Edit Pengumuman', '📢')}
            {renderLink('/manajemen-pendaftaran', 'Edit Pendaftaran', '📝')}
          </>
        )}

        <SectionTitle title="Data & Validasi" />
        
        {/* Menu Data Santri HANYA untuk Staff */}
        {isStaff && renderLink('/santri', 'Data Santri', '👥')}
        
        {/* JADWAL DINIYAH PINDAH KE SINI AGAR BISA DIEDIT USTADZAH */}
        {isStaff && renderLink('/manajemen-jadwal', 'Kelola Jadwal', '📅')}
        {isStaff && renderLink('/manajemen-pembayaran', 'Kelola Pembayaran', '💰')}

        
        {/* Menu Lihat Jadwal untuk Santri */}
        {!isStaff && renderLink('/jadwal-diniyah', 'Jadwal Diniyah', '👁️')}
        {!isStaff && renderLink('/riwayat-pembayaran', 'Riwayat Pembayaran', '💰')}

        
        {/* Nama menu menyesuaikan role */}
        {renderLink('/nilai', isStaff ? (isAdmin ? 'Validasi Nilai' : 'Input Nilai') : 'Nilai Saya', '📝')}
        {renderLink('/hafalan', isStaff ? (isAdmin ? 'Validasi Hafalan' : 'Input Hafalan') : 'Hafalan Saya', '📖')}
        {renderLink('/absensi', isStaff ? (isAdmin ? 'Validasi Absensi' : 'Input Absensi') : 'Absensi Saya', '✅')}

        {isAdmin && (
          <>
            <SectionTitle title="Pengaturan Admin" />
            {/* MENU JADWAL SUDAH DIPINDAH KE ATAS */}
            {renderLink('/data-guru', 'Data Guru', '👨‍🏫')}
            {renderLink('/manajemen-user', 'Kelola Akun', '⚙️')}
          </>
        )}
      </div>

      <div style={{ padding: '15px', borderTop: '1px solid #e2e8f0' }}>
        <button onClick={handleLogout} style={{ width: '100%', padding: '10px', backgroundColor: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
          Logout
        </button>
      </div>
    </div>
  )
}