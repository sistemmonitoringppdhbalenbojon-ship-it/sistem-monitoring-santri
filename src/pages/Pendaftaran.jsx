
import { useState, useEffect } from 'react'
import PageHeader from '../components/PageHeader'
import NavbarPublic from '../components/NavbarPublic'
import Footer from '../components/Footer'
import { supabase } from '../lib/supabaseClient'
import './Pendaftaran.css'

export default function Pendaftaran() {
  const [data, setData] = useState({
    link_gform: '#',
    syarat: '',
    biaya_administrasi: '',
    biaya_rutin: ''
  })

  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchPendaftaran() {
      const { data: dbData, error } = await supabase
        .from('pengaturan_pendaftaran')
        .select('*')
        .single()

      if (error) {
        console.error('Error:', error)
      } else if (dbData) {
        setData(dbData)
      }

      setLoading(false)
    }

    fetchPendaftaran()
  }, [])

  const syaratList = data.syarat
    ? data.syarat.split('\n').filter(s => s.trim() !== '')
    : []

  return (
    <div className="pendaftaran-page">
      <NavbarPublic />
      <PageHeader title="Pendaftaran Santri Baru" />

      <main className="pendaftaran-container">

        <div className="pendaftaran-intro">
          <span className="pendaftaran-label">
            PENERIMAAN SANTRI BARU
          </span>

          <h2>Mari Bergabung Bersama Kami</h2>

          <p>
            Jadilah bagian dari keluarga besar Pondok Pesantren
            Darul Hikmah untuk menuntut ilmu dan membentuk
            generasi yang berakhlak mulia.
          </p>
        </div>

        {loading ? (
          <div className="pendaftaran-loading">
            Memuat informasi pendaftaran...
          </div>
        ) : (
          <>
            <div className="pendaftaran-grid">

              {/* BIAYA */}
              <section className="pendaftaran-card biaya-card">
                <div className="pendaftaran-card-heading">
                  <span className="pendaftaran-card-icon">💰</span>
                  <div>
                    <h3>Rincian Biaya</h3>
                    <p>Informasi biaya pendaftaran</p>
                  </div>
                </div>

                <div className="biaya-item">
                  <span>Biaya Administrasi</span>
                  <p>{data.biaya_administrasi || '-'}</p>
                </div>

                <div className="biaya-item">
                  <span>Biaya Rutin</span>
                  <p>{data.biaya_rutin || '-'}</p>
                </div>
              </section>

              {/* SYARAT */}
              <section className="pendaftaran-card syarat-card">
                <div className="pendaftaran-card-heading">
                  <span className="pendaftaran-card-icon">📄</span>
                  <div>
                    <h3>Syarat Pendaftaran</h3>
                    <p>Persyaratan calon santri baru</p>
                  </div>
                </div>

                {syaratList.length > 0 ? (
                  <ul className="syarat-list">
                    {syaratList.map((syarat, index) => (
                      <li key={index}>
                        <span className="syarat-check">✓</span>
                        {syarat}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="syarat-empty">
                    Informasi syarat belum diatur.
                  </p>
                )}
              </section>

            </div>

            {/* TOMBOL FORMULIR */}
            <div className="pendaftaran-action">
              <div className="action-icon">📝</div>

              <h3>Siap Mendaftar?</h3>

              <p>
                Silakan isi formulir pendaftaran secara online
                melalui tombol berikut.
              </p>

              <a
                href={data.link_gform || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="pendaftaran-button"
                aria-disabled={!data.link_gform || data.link_gform === '#'}
                onClick={(e) => {
                  if (!data.link_gform || data.link_gform === '#') {
                    e.preventDefault()
                  }
                }}
              >
                Isi Formulir Online
                <span>→</span>
              </a>
            </div>
          </>
        )}

      </main>

      <Footer />
    </div>
  )
}
