
import { Link } from 'react-router-dom'
import NavbarPublic from '../components/NavbarPublic'
import Footer from '../components/Footer'
import './Beranda.css'

// Kumpulan Ikon SVG
const IkonProfil = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
)

const IkonVisi = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </svg>
)

const IkonKurikulum = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
)

const IkonKegiatan = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
)

const IkonDaftar = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="8.5" cy="7" r="4" />
    <line x1="20" y1="8" x2="20" y2="14" />
    <line x1="23" y1="11" x2="17" y2="11" />
  </svg>
)

const IkonPengumuman = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
)

export default function Beranda() {
  return (
    <div className="beranda-page">
      <NavbarPublic />

      {/* HERO SECTION */}
      <section className="hero-banner">
        <div className="hero-content">

          <div className="hero-text">
            <h1 className="banner-title">
              SELAMAT DATANG
            </h1>

            <h2 className="banner-subtitle">
              PONDOK PESANTREN DARUL HIKMAH
            </h2>

            <p className="banner-motto">
              <i>Ikhlas, Amanah, Istiqomah, Insyaallah Berkah</i>
            </p>
          </div>

          <div className="hero-image">
            <img src="/images/ayo-mondok.png" alt="Ayo Mondok" />
          </div>

        </div>
      </section>

      {/* AREA MENU */}
      <main className="beranda-content">

        <div className="beranda-background"></div>

        <div className="menu-grid">

          <Link to="/profil" className="menu-link">
            <div className="card-menu">
              <div className="icon-wrapper">
                <IkonProfil />
              </div>
              <h2>Profil Pondok</h2>
              <p>Sejarah, latar belakang, dan fokus pendidikan kami.</p>
            </div>
          </Link>

          <Link to="/visi-misi" className="menu-link">
            <div className="card-menu">
              <div className="icon-wrapper">
                <IkonVisi />
              </div>
              <h2>Visi & Misi</h2>
              <p>Tujuan dan prinsip dasar pendidikan pesantren.</p>
            </div>
          </Link>

          <Link to="/kurikulum" className="menu-link">
            <div className="card-menu">
              <div className="icon-wrapper">
                <IkonKurikulum />
              </div>
              <h2>Kurikulum</h2>
              <p>Mata pelajaran Diniyah Ula, Wustho, dan Ulya.</p>
            </div>
          </Link>

          <Link to="/kegiatan" className="menu-link">
            <div className="card-menu">
              <div className="icon-wrapper">
                <IkonKegiatan />
              </div>
              <h2>Kegiatan</h2>
              <p>Jadwal kegiatan harian dan rutinan santri.</p>
            </div>
          </Link>

          <Link to="/pengumuman" className="menu-link">
            <div className="card-menu">
              <div className="icon-wrapper">
                <IkonPengumuman />
              </div>
              <h2>Pengumuman</h2>
              <p>Informasi dan berita terbaru seputar pondok.</p>
            </div>
          </Link>

          <Link to="/pendaftaran" className="menu-link">
            <div className="card-menu">
              <div className="icon-wrapper">
                <IkonDaftar />
              </div>
              <h2>Pendaftaran</h2>
              <p>Daftarkan putri Anda menjadi santri baru.</p>
            </div>
          </Link>

        </div>
      </main>

      <Footer />
    </div>
  )
}
