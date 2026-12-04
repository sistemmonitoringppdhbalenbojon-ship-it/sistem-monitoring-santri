import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function NavbarPublic() {
  const [openDropdown, setOpenDropdown] = useState(null)
  const handleMouseLeave = () => setOpenDropdown(null)

  const menuTextStyle = { color: '#334155', textDecoration: 'none', cursor: 'pointer' }
  const dropdownBoxStyle = {
    position: 'absolute', top: '100%', left: 0, backgroundColor: 'white', 
    boxShadow: '0 4px 10px rgba(0,0,0,0.1)', borderRadius: '8px', 
    padding: '10px 0', minWidth: '180px', zIndex: 100, display: 'flex', flexDirection: 'column'
  }
  const dropdownItemStyle = { padding: '10px 20px', textDecoration: 'none', color: '#334155', fontSize: '14px' }

  return (
    <nav style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      padding: '15px 40px', 
      backgroundColor: 'white',
      boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      flexWrap: 'wrap', /* INI KUNCI AGAR MENU TURUN KE BAWAH DI HP */
      gap: '15px'
    }}>
      {/* KIRI: Logo & Nama SIDH */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '15px', textDecoration: 'none' }}>
        <img 
          src="/images/logo.png" 
          alt="Logo Darul Hikmah" 
          style={{ height: '45px', width: 'auto' }} 
        />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontWeight: '800', color: '#059669', fontSize: '1.2rem', lineHeight: '1.2' }}>Pondok Darul Hikmah</span>
          <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}>SIDH (Sistem Informasi Darul Hikmah)</span>
        </div>
      </Link>

      {/* KANAN: Menu Navigasi */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', fontWeight: '600', fontSize: '0.95rem', flexWrap: 'wrap' }}>
        
        <Link to="/" style={menuTextStyle}>Beranda</Link>

        <div style={{ position: 'relative', padding: '10px 0' }} onMouseEnter={() => setOpenDropdown('tentang')} onMouseLeave={handleMouseLeave}>
          <span style={menuTextStyle}>Tentang Kami ▾</span>
          {openDropdown === 'tentang' && (
            <div style={dropdownBoxStyle}>
              <Link to="/profil" style={dropdownItemStyle} onClick={handleMouseLeave}>Profil Pondok</Link>
              <Link to="/visi-misi" style={dropdownItemStyle} onClick={handleMouseLeave}>Visi & Misi</Link>
            </div>
          )}
        </div>

        <div style={{ position: 'relative', padding: '10px 0' }} onMouseEnter={() => setOpenDropdown('akademik')} onMouseLeave={handleMouseLeave}>
          <span style={menuTextStyle}>Akademik ▾</span>
          {openDropdown === 'akademik' && (
            <div style={dropdownBoxStyle}>
              <Link to="/kurikulum" style={dropdownItemStyle} onClick={handleMouseLeave}>Kurikulum</Link>
              <Link to="/kegiatan" style={dropdownItemStyle} onClick={handleMouseLeave}>Jadwal Kegiatan</Link>
            </div>
          )}
        </div>

        <Link to="/pengumuman" style={menuTextStyle}>Pengumuman</Link>
        <Link to="/pendaftaran" style={menuTextStyle}>Pendaftaran</Link>
        
        <Link to="/login" style={{ 
          padding: '10px 20px', 
          backgroundColor: '#059669', 
          color: 'white', 
          textDecoration: 'none', 
          borderRadius: '6px',
          fontWeight: '700',
          boxShadow: '0 4px 6px rgba(5, 150, 105, 0.2)'
        }}>
          Login
        </Link>
      </div>
    </nav>
  )
}