
import NavbarPublic from '../components/NavbarPublic'
import Footer from '../components/Footer'
import { Link } from 'react-router-dom'
import './Profil.css'

export default function Profil() {
  return (
    <div className="profil-page">
      <NavbarPublic />

      {/* HEADER HALAMAN */}
      <section className="profil-hero">
        <div className="profil-hero-inner">

          <Link to="/" className="profil-back">
            <span>←</span>
            Kembali ke Beranda
          </Link>

          <div className="profil-hero-title">
            <h1>Profil Pondok Pesantren</h1>
            <p>
              Mengenal lebih dekat Pondok Pesantren Darul Hikmah
            </p>
          </div>

        </div>
      </section>

      {/* KONTEN PROFIL */}
      <main className="profil-content">
        <div className="profil-card">

          {/* FOTO PENGASUH */}
          <div className="profil-photo-wrap">
            <img
              src="/images/pengasuh.jpg"
              alt="KH. Muhammad Shofiyullah"
              className="profil-photo"
            />

            <div className="profil-photo-label">
              Pengasuh Pondok Pesantren Darul Hikmah
            </div>
          </div>

          {/* BIOGRAFI */}
          <div className="profil-info">
            <span className="profil-tag">
              ✦ MENGENAL PENGASUH PONDOK
            </span>

            <h2 className="profil-name">
              KH. Muhammad Shofiyullah
            </h2>

            <p className="profil-position">
              Pengasuh Pondok Pesantren Darul Hikmah
            </p>

            <div className="profil-divider"></div>

            <p className="profil-bio">
              Pondok Pesantren Darul Hikmah adalah lembaga pendidikan
              Islam berbasis pesantren salaf yang berlokasi di Desa
              Balenrejo, Kecamatan Balen, Kabupaten Bojonegoro, Jawa
              Timur, di bawah asuhan KH. Muhammad Shofiyullah, S.Pd.I.
              Berhaluan Ahlussunnah wal Jama'ah An-Nahdliyyah, pesantren
              yang terletak di Jalan PUK Balen–Sugihwaras ini membina
              para santri putra dan putri melalui kajian kitab kuning,
              pendidikan madrasah diniyah, serta pembentukan karakter
              dan kemandirian. Selain fokus pada pembinaan santri mukim,
              Pondok Pesantren Darul Hikmah juga aktif menjadi pusat
              kegiatan spiritual bagi masyarakat sekitar melalui
              rutinan istighosah, pengajian selapanan, dan berbagai
              majelis keagamaan.
            </p>

            <div className="profil-quote">
              Membangun generasi yang berilmu, berakhlak, dan
              berlandaskan nilai-nilai keislaman.
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  )
}
