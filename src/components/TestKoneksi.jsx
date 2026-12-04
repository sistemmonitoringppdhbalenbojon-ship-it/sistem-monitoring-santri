import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function TestKoneksi() {
  const [santri, setSantri] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchSantri() {
      // Mengambil semua data dari tabel 'santri'
      const { data, error } = await supabase
        .from('santri')
        .select('*')

      if (error) {
        console.error("Error Supabase:", error)
        setError(error.message)
      } else {
        setSantri(data)
      }
      setLoading(false)
    }

    fetchSantri()
  }, [])

  if (loading) return <p style={{ padding: '20px' }}>Sedang memuat data dari Supabase...</p>
  if (error) return <p style={{ padding: '20px', color: 'red' }}>Gagal terhubung: {error}</p>

  return (
    <div style={{ padding: '20px' }}>
      <h2>Tes Koneksi Database - Data Santri</h2>
      
      {santri.length === 0 ? (
        <p>Tabel terhubung, tapi datanya masih kosong.</p>
      ) : (
        <table border="1" cellPadding="10" style={{ borderCollapse: 'collapse', width: '100%', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: '#f0f0f0' }}>
              <th>NIS</th>
              <th>Nama Santri</th>
              <th>Alamat</th>
            </tr>
          </thead>
          <tbody>
            {santri.map((s) => (
              <tr key={s.id}>
                <td>{s.nis}</td>
                <td>{s.nama_santri}</td>
                <td>{s.alamat || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}