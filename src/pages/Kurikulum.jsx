
import { useState, useEffect } from 'react'
import PageHeader from '../components/PageHeader'
import NavbarPublic from '../components/NavbarPublic'
import Footer from '../components/Footer'
import { supabase } from '../lib/supabaseClient'
import './Kurikulum.css'

export default function Kurikulum() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const { data: dbData } = await supabase
        .from('kurikulum')
        .select('*')
        .order('nama_mapel')

      if (dbData) setData(dbData)
      setLoading(false)
    }

    fetchData()
  }, [])

  const renderMapel = (tingkat) => {
    const filtered = data.filter(m => m.tingkat === tingkat)

    if (filtered.length === 0) {
      return (
        <li className="mapel-empty">
          Belum ada mata pelajaran.
        </li>
      )
    }

    return filtered.map((m, i) => (
      <li className="mapel-item" key={m.id || i}>
        <span className="mapel-bullet">✓</span>
        <span>{m.nama_mapel}</span>
      </li>
    ))
  }

  const daftarKurikulum = [
    {
      tingkat: 'Ula',
      nama: 'Diniyah Ula',
      deskripsi: 'Tingkat dasar',
      icon: '📖',
      className: 'ula'
    },
    {
      tingkat: 'Wustho',
      nama: 'Diniyah Wustho',
      deskripsi: 'Tingkat menengah',
      icon: '📚',
      className: 'wustho'
    },
    {
      tingkat: 'Ulya',
      nama: 'Diniyah Ulya',
      deskripsi: 'Tingkat lanjutan',
      icon: '🎓',
      className: 'ulya'
    }
  ]

  return (
    <div className="kurikulum-page">
      <NavbarPublic />
      <PageHeader title="Kurikulum Diniyah" />

      <main className="kurikulum-container">

        <div className="kurikulum-intro">
          <h2>Kurikulum Pendidikan Diniyah</h2>
          <p>
            Berikut merupakan daftar mata pelajaran yang dipelajari
            pada setiap tingkatan pendidikan Diniyah di Pondok
            Pesantren Darul Hikmah.
          </p>
        </div>

        {loading ? (
          <div className="kurikulum-loading">
            Memuat data kurikulum...
          </div>
        ) : (
          <div className="kurikulum-grid">
            {daftarKurikulum.map((item) => (
              <div
                className={`kurikulum-card ${item.className}`}
                key={item.tingkat}
              >
                <div className="kurikulum-card-header">
                  <span className="kurikulum-icon">
                    {item.icon}
                  </span>

                  <div>
                    <h3>{item.nama}</h3>
                    <p>{item.deskripsi}</p>
                  </div>
                </div>

                <div className="kurikulum-card-body">
                  <h4>Daftar Mata Pelajaran</h4>

                  <ul>
                    {renderMapel(item.tingkat)}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        )}

      </main>

      <Footer />
    </div>
  )
}
