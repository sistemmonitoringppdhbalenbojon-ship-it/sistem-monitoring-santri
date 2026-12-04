
import { useState, useEffect } from 'react'
import NavbarPublic from '../components/NavbarPublic'
import Footer from '../components/Footer'
import PageHeader from '../components/PageHeader'
import { supabase } from '../lib/supabaseClient'
import './Pengumuman.css'

export default function Pengumuman() {
  const [pengumumanList, setPengumumanList] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedItem, setSelectedItem] = useState(null)

  useEffect(() => {
    async function fetchPengumuman() {
      const { data, error } = await supabase
        .from('pengumuman')
        .select('*')
        .eq('is_published', true)
        .order('tanggal', { ascending: false })

      if (error) {
        console.error('Error:', error)
      } else if (data) {
        setPengumumanList(data)
      }

      setLoading(false)
    }

    fetchPengumuman()
  }, [])

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      setSelectedItem(null)
    }
  }

  return (
    <div className="pengumuman-page">
      <NavbarPublic />
      <PageHeader title="Papan Pengumuman" />

      <main className="pengumuman-container">

        <div className="pengumuman-intro">
          <h2>Informasi Pesantren</h2>
          <p>
            Informasi dan pemberitahuan terbaru dari Pondok Pesantren
            Darul Hikmah.
          </p>
        </div>

        {loading ? (
          <div className="pengumuman-empty">
            Memuat pengumuman...
          </div>
        ) : pengumumanList.length === 0 ? (
          <div className="pengumuman-empty">
            <span>📢</span>
            <h3>Belum Ada Pengumuman</h3>
            <p>Belum ada pengumuman yang dipublikasikan saat ini.</p>
          </div>
        ) : (
          <div className="pengumuman-list">
            {pengumumanList.map((item) => (
              <div
                key={item.id}
                className="pengumuman-item"
                onClick={() => setSelectedItem(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setSelectedItem(item)
                  }
                }}
              >
                <div className="pengumuman-item-top">
                  <span className="pengumuman-icon">📢</span>
                  <span className="pengumuman-date">
                    📅 {item.tanggal}
                  </span>
                </div>

                <h3>{item.judul}</h3>

                <p className="pengumuman-preview">
                  {item.isi}
                </p>

                <span className="pengumuman-read">
                  Baca Selengkapnya →
                </span>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* MODAL DETAIL PENGUMUMAN */}
      {selectedItem && (
        <div
          className="pengumuman-overlay"
          onClick={handleOverlayClick}
        >
          <div className="pengumuman-modal">

            <div className="modal-header">
              <div>
                <span className="modal-label">
                  INFORMASI PESANTREN
                </span>

                <h2>{selectedItem.judul}</h2>

                <p>📅 Dipublikasikan pada: {selectedItem.tanggal}</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setSelectedItem(null)}
                aria-label="Tutup pengumuman"
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <p>{selectedItem.isi}</p>
            </div>

            <div className="modal-footer">
              <button
                onClick={() => setSelectedItem(null)}
              >
                Tutup
              </button>
            </div>

          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}
