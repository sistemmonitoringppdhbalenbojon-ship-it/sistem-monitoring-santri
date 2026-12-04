
import PageHeader from '../components/PageHeader'
import NavbarPublic from '../components/NavbarPublic'
import Footer from '../components/Footer'
import './VisiMisi.css'

const prinsip = ['IKHLAS', 'AMANAH', 'ISTIQOMAH', 'INSYAALLAH BERKAH']

export default function VisiMisi() {
  return (
    <div className="visi-misi-page">
      <NavbarPublic />
      <PageHeader title={<b>VISI & MISI</b>} />

      <main className="visi-misi-container">

        {/* VISI */}
        <section className="visi-card">
          <h2>VISI PESANTREN</h2>
          <p>
            "Kuat Iman, istiqomah dalam ketaqwaan dan peka zaman"
          </p>
        </section>

        {/* PRINSIP DASAR */}
        <section className="prinsip-section">
          <h3>Prinsip Dasar Pesantren</h3>
          <div className="prinsip-grid">
            {prinsip.map((item, index) => (
              <div className="card-prinsip" key={index}>
                <span className="prinsip-number">
                  0{index + 1}
                </span>
                <h4>{item}</h4>
              </div>
            ))}
          </div>
        </section>

        {/* MISI */}
        <section className="misi-section">
          <h3>MISI PESANTREN</h3>

          <ul className="misi-list">
            <li>
              <b>Pendidikan Karakter:</b> Mencetak generasi yang memiliki
              kemantapan Aqidah, Ibadah, dan Akhlaqul Karimah ala
              Ahlissunnah Wal Jamaah.
            </li>
            <li>
              <b>Pengembangan Keilmuan:</b> Mengembangkan Pesantren
              secara keilmuan dan kelembagaan.
            </li>
            <li>
              <b>Pengabdian Umat:</b> Melahirkan generasi yang siap
              mengabdikan diri untuk umat.
            </li>
          </ul>
        </section>

      </main>

      <Footer />
    </div>
  )
}
