
import { useState, useEffect } from 'react'
import PageHeader from '../components/PageHeader'
import NavbarPublic from '../components/NavbarPublic'
import Footer from '../components/Footer'
import { supabase } from '../lib/supabaseClient'
import './Kegiatan.css'

export default function Kegiatan() {
  const [kegiatan, setKegiatan] = useState([])
  const [activeTab, setActiveTab] = useState('harian')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchKegiatan() {
      const { data, error } = await supabase
        .from('kegiatan')
        .select('*')
        .eq('is_published', true)
        .order('jam', { ascending: true })

      if (error) {
        console.error('Error:', error)
      } else if (data) {
        setKegiatan(data)
      }

      setLoading(false)
    }

    fetchKegiatan()
  }, [])

  const filteredKegiatan = kegiatan.filter(
    item => item.type?.toLowerCase() === activeTab
  )

  return (
    <div className="kegiatan-page">
      <NavbarPublic />
      <PageHeader title="Jadwal Kegiatan" />

      <main className="kegiatan-container">

        <div className="kegiatan-intro">
          <h2>Jadwal Kegiatan Pesantren</h2>
          <p>
            Berikut merupakan jadwal kegiatan harian dan rutinan
            santri Pondok Pesantren Darul Hikmah.
          </p>
        </div>

        <section className="kegiatan-card">

          {/* TAB */}
          <div className="kegiatan-tabs">
            <button
              className={activeTab === 'harian' ? 'tab-button active' : 'tab-button'}
              onClick={() => setActiveTab('harian')}
            >
              ☀️ Kegiatan Harian
            </button>

            <button
              className={activeTab === 'rutinan' ? 'tab-button active' : 'tab-button'}
              onClick={() => setActiveTab('rutinan')}
            >
              📅 Kegiatan Rutinan
            </button>
          </div>

          {/* JUDUL */}
          <div className="kegiatan-heading">
            <h3>
              {activeTab === 'harian'
                ? 'Kegiatan Harian'
                : 'Kegiatan Rutinan'}
            </h3>
            <span>
              {filteredKegiatan.length} kegiatan
            </span>
          </div>

          {/* DATA */}
          {loading ? (
            <div className="kegiatan-empty">
              Memuat jadwal kegiatan...
            </div>
          ) : filteredKegiatan.length === 0 ? (
            <div className="kegiatan-empty">
              <span>📋</span>
              <h4>Belum Ada Jadwal</h4>
              <p>
                Belum ada data kegiatan {activeTab} yang dipublikasikan.
              </p>
            </div>
          ) : (
            <div className="kegiatan-table-wrapper">
              <table className="kegiatan-table">
                <thead>
                  <tr>
                    <th>Hari</th>
                    <th>Jam</th>
                    <th>Kegiatan</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredKegiatan.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <span className="hari-badge">
                          {item.hari}
                        </span>
                      </td>
                      <td className="jam-cell">
                        {item.jam}
                      </td>
                      <td className="nama-kegiatan">
                        {item.kegiatan}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </section>
      </main>

      <Footer />
    </div>
  )
}
