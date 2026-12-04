import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function ManajemenKurikulum() {
  const [list, setList] = useState([])
  const [formData, setFormData] = useState({ tingkat: 'Ula', nama_mapel: '' })
  const [editingId, setEditingId] = useState(null)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    const { data } = await supabase.from('kurikulum').select('*').order('tingkat').order('nama_mapel')
    if (data) setList(data)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    let error;
    if (editingId) {
      const { error: err } = await supabase.from('kurikulum').update(formData).eq('id', editingId)
      error = err
    } else {
      const { error: err } = await supabase.from('kurikulum').insert([formData])
      error = err
    }

    // TAMBAHAN: Menampilkan pesan jika ada error dari database
    if (error) {
      alert('Gagal menyimpan: ' + error.message)
      console.error(error)
    } else {
      alert('Data berhasil disimpan!')
      setFormData({ tingkat: 'Ula', nama_mapel: '' })
      setEditingId(null)
      fetchData()
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus mapel ini?')) return
    await supabase.from('kurikulum').delete().eq('id', id)
    fetchData()
  }

  return (
    <div>
      <h1 style={{ color: '#1e293b', marginBottom: '20px' }}>Edit Kurikulum</h1>
      
      <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '15px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontWeight: 'bold' }}>Pilih Tingkatan</label>
            <select value={formData.tingkat} onChange={e => setFormData({...formData, tingkat: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }}>
              <option value="Ula">Diniyah Ula</option>
              <option value="Wustho">Diniyah Wustho</option>
              <option value="Ulya">Diniyah Ulya</option>
            </select>
          </div>
          <div style={{ flex: 2 }}>
            <label style={{ fontWeight: 'bold' }}>Nama Mata Pelajaran</label>
            <input type="text" required value={formData.nama_mapel} onChange={e => setFormData({...formData, nama_mapel: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }} placeholder="Contoh: Al-Qur'an" />
          </div>
          <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#059669', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer', height: '42px' }}>
            {editingId ? 'Update' : '+ Tambah'}
          </button>
        </form>
      </div>

      <div style={{ backgroundColor: 'white', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ backgroundColor: '#f1f5f9' }}>
            <tr>
              <th style={{ padding: '15px' }}>Tingkatan</th>
              <th style={{ padding: '15px' }}>Mata Pelajaran</th>
              <th style={{ padding: '15px', textAlign: 'center' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.map(m => (
              <tr key={m.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '15px' }}>
                  <span style={{ padding: '5px 10px', backgroundColor: '#e0f2fe', color: '#0369a1', borderRadius: '15px', fontSize: '12px', fontWeight: 'bold' }}>
                    {m.tingkat}
                  </span>
                </td>
                <td style={{ padding: '15px', fontWeight: 'bold' }}>{m.nama_mapel}</td>
                <td style={{ padding: '15px', textAlign: 'center' }}>
                  <button onClick={() => { setEditingId(m.id); setFormData({ tingkat: m.tingkat, nama_mapel: m.nama_mapel }); window.scrollTo(0,0); }} style={{ padding: '5px 10px', backgroundColor: '#f59e0b', color: 'white', border: 'none', borderRadius: '4px', marginRight: '5px', cursor: 'pointer' }}>Edit</button>
                  <button onClick={() => handleDelete(m.id)} style={{ padding: '5px 10px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}