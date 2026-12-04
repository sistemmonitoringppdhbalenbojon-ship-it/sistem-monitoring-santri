import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function DataGuru() {
  const [guruList, setGuruList] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  
  // Hanya menyisakan kolom yang ada di database
  const [formData, setFormData] = useState({ kode_guru: '', nama_guru: '', no_hp: '', alamat: '' })

  useEffect(() => { fetchGuru() }, [])

  const fetchGuru = async () => {
    // Mengurutkan berdasarkan kode_guru (A-Z atau 001-999)
    const { data } = await supabase
      .from('guru')
      .select('*')
      .order('kode_guru', { ascending: true }) 
      
    if (data) setGuruList(data)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (editingId) {
      await supabase.from('guru').update(formData).eq('id', editingId)
    } else {
      await supabase.from('guru').insert([formData])
    }
    setShowForm(false)
    setEditingId(null)
    setFormData({ kode_guru: '', nama_guru: '', no_hp: '', alamat: '' })
    fetchGuru()
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus data guru ini?')) return
    await supabase.from('guru').delete().eq('id', id)
    fetchGuru()
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ color: '#1e293b', margin: 0 }}>Data Guru / Ustadzah</h1>
        <button onClick={() => setShowForm(!showForm)} style={{ padding: '10px 20px', backgroundColor: showForm ? '#ef4444' : '#3b82f6', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>
          {showForm ? 'Tutup Form' : '+ Tambah Guru'}
        </button>
      </div>

      {showForm && (
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div>
              <label style={{ fontWeight: 'bold' }}>Kode Guru</label>
              <input type="text" required value={formData.kode_guru || ''} onChange={e => setFormData({...formData, kode_guru: e.target.value})} style={{ width: '100%', padding: '10px', marginTop: '5px', borderRadius: '5px', border: '1px solid #cbd5e1' }} placeholder="Contoh: G-001" />
            </div>
            <div>
              <label style={{ fontWeight: 'bold' }}>Nama Lengkap</label>
              <input type="text" required value={formData.nama_guru} onChange={e => setFormData({...formData, nama_guru: e.target.value})} style={{ width: '100%', padding: '10px', marginTop: '5px', borderRadius: '5px', border: '1px solid #cbd5e1' }} />
            </div>
            <div>
              <label style={{ fontWeight: 'bold' }}>No HP</label>
              <input type="text" value={formData.no_hp || ''} onChange={e => setFormData({...formData, no_hp: e.target.value})} style={{ width: '100%', padding: '10px', marginTop: '5px', borderRadius: '5px', border: '1px solid #cbd5e1' }} />
            </div>
            <div>
              <label style={{ fontWeight: 'bold' }}>Alamat</label>
              <input type="text" value={formData.alamat || ''} onChange={e => setFormData({...formData, alamat: e.target.value})} style={{ width: '100%', padding: '10px', marginTop: '5px', borderRadius: '5px', border: '1px solid #cbd5e1' }} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>Simpan Data</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ backgroundColor: 'white', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ backgroundColor: '#f1f5f9' }}>
            <tr>
              <th style={{ padding: '15px' }}>Kode</th>
              <th style={{ padding: '15px' }}>Nama Guru</th>
              <th style={{ padding: '15px' }}>No HP</th>
              <th style={{ padding: '15px' }}>Alamat</th>
              <th style={{ padding: '15px', textAlign: 'center' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {guruList.length === 0 ? (
              <tr><td colSpan="5" style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>Belum ada data guru.</td></tr>
            ) : (
              guruList.map((item) => (
                <tr key={item.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '15px', fontWeight: 'bold', color: '#2563eb' }}>{item.kode_guru || '-'}</td>
                  <td style={{ padding: '15px', fontWeight: 'bold' }}>{item.nama_guru}</td>
                  <td style={{ padding: '15px' }}>{item.no_hp || '-'}</td>
                  <td style={{ padding: '15px' }}>{item.alamat || '-'}</td>
                  <td style={{ padding: '15px', textAlign: 'center' }}>
                    <button onClick={() => { setEditingId(item.id); setFormData(item); setShowForm(true); window.scrollTo(0,0); }} style={{ padding: '5px 10px', backgroundColor: '#f59e0b', color: 'white', border: 'none', borderRadius: '4px', marginRight: '5px', cursor: 'pointer' }}>Edit</button>
                    <button onClick={() => handleDelete(item.id)} style={{ padding: '5px 10px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Hapus</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}