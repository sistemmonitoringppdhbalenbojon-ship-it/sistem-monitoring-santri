import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom'

// Import Halaman Publik
import Beranda from './pages/Beranda'
import ProfilPondok from './pages/ProfilPondok'
import VisiMisi from './pages/VisiMisi'
import Kurikulum from './pages/Kurikulum'
import Kegiatan from './pages/Kegiatan'
import Pengumuman from './pages/Pengumuman'
import Pendaftaran from './pages/Pendaftaran'
import Login from './pages/Login'

// Import Halaman Dashboard & Admin
import Dashboard from './pages/Dashboard'
import DataSantri from './pages/DataSantri'
import Kelas from './pages/Kelas'
import Nilai from './pages/Nilai'
import Hafalan from './pages/Hafalan'
import Absensi from './pages/Absensi'
import ManajemenUser from './pages/ManajemenUser'
import ManajemenPengumuman from './pages/ManajemenPengumuman'
import ManajemenKonten from './pages/ManajemenKonten'
import ManajemenKegiatan from './pages/ManajemenKegiatan'
import DataGuru from './pages/DataGuru'
import ManajemenKurikulum from './pages/ManajemenKurikulum'
import ManajemenPendaftaran from './pages/ManajemenPendaftaran'
import ManajemenPembayaran from './pages/ManajemenPembayaran'
import RiwayatPembayaran from './pages/RiwayatPembayaran'

// IMPORT KEDUA HALAMAN JADWAL DI SINI
import ManajemenJadwal from './pages/ManajemenJadwal' // Untuk Admin/Ustadzah
import JadwalDiniyah from './pages/JadwalDiniyah'     // Untuk Santri

import Sidebar from './components/Sidebar'

function MainLayout({ children }) {
  const navigate = useNavigate()
  const userStr = localStorage.getItem('userLogin')
  const user = userStr ? JSON.parse(userStr) : null

  const handleLogout = () => {
    if(window.confirm('Yakin ingin logout?')) {
      localStorage.removeItem('userLogin')
      navigate('/login')
    }
  }

  return (
    <div style={{ display: 'flex', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      
      <div className="no-print">
        <Sidebar />
      </div>
      
      <div className="main-content" style={{ marginLeft: '260px', width: '100%', display: 'flex', flexDirection: 'column' }}>
        
        <div className="no-print" style={{ 
          backgroundColor: '#0f172a', height: '60px', display: 'flex', 
          justifyContent: 'space-between', alignItems: 'center', padding: '0 30px',
          position: 'sticky', top: 0, zIndex: 50,
          borderBottom: '1px solid #1e293b'
        }}>
          <Link to="/dashboard" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: '500' }}>
            ← Kembali ke Dashboard
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <span style={{ color: '#4ade80', fontWeight: 'bold', fontSize: '14px' }}>
              {user?.nama || 'Admin'} ({user?.role})
            </span>
            <button onClick={handleLogout} style={{ padding: '6px 15px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>
              Logout
            </button>
          </div>
        </div>

        <div style={{ padding: '30px' }}>
          {children}
        </div>
      </div>
    </div>
  )
}

function App() {
  return (
        <Router basename="/sistem-monitoring-santri">
      <Routes>
        {/* ================= AREA PUBLIK ================= */}
        <Route path="/" element={<Beranda />} />
        <Route path="/profil" element={<ProfilPondok />} />
        <Route path="/visi-misi" element={<VisiMisi />} />
        <Route path="/kurikulum" element={<Kurikulum />} />
        <Route path="/kegiatan" element={<Kegiatan />} />
        <Route path="/pengumuman" element={<Pengumuman />} />
        <Route path="/pendaftaran" element={<Pendaftaran />} />
        <Route path="/login" element={<Login />} />

        {/* ================= AREA PRIVAT (DASHBOARD) ================= */}
        <Route path="/dashboard" element={<MainLayout><Dashboard /></MainLayout>} />
        
        {/* DATA MASTER */}
        <Route path="/santri" element={<MainLayout><DataSantri /></MainLayout>} />
        <Route path="/kelas" element={<MainLayout><Kelas /></MainLayout>} />
        <Route path="/nilai" element={<MainLayout><Nilai /></MainLayout>} />
        <Route path="/absensi" element={<MainLayout><Absensi /></MainLayout>} />
        <Route path="/hafalan" element={<MainLayout><Hafalan /></MainLayout>} />
        <Route path="/riwayat-pembayaran" element={<MainLayout><RiwayatPembayaran /></MainLayout>} />
       
        {/* JADWAL (BEDA HALAMAN UNTUK ADMIN & SANTRI) */}
        <Route path="/manajemen-jadwal" element={<MainLayout><ManajemenJadwal /></MainLayout>} />
        <Route path="/jadwal-diniyah" element={<MainLayout><JadwalDiniyah /></MainLayout>} />
        
        {/* PENGATURAN ADMIN */}
        <Route path="/manajemen-user" element={<MainLayout><ManajemenUser /></MainLayout>} />
        <Route path="/manajemen-konten" element={<MainLayout><ManajemenKonten /></MainLayout>} />
        <Route path="/manajemen-pengumuman" element={<MainLayout><ManajemenPengumuman /></MainLayout>} />
        <Route path="/manajemen-kegiatan" element={<MainLayout><ManajemenKegiatan /></MainLayout>} />
        <Route path="/data-guru" element={<MainLayout><DataGuru /></MainLayout>} />
        <Route path="/manajemen-kurikulum" element={<MainLayout><ManajemenKurikulum /></MainLayout>} />
        <Route path="/manajemen-pendaftaran" element={<MainLayout><ManajemenPendaftaran /></MainLayout>} />
        <Route path="/manajemen-pembayaran" element={<MainLayout><ManajemenPembayaran /></MainLayout>} />

      </Routes>
    </Router>
  )
}

export default App       