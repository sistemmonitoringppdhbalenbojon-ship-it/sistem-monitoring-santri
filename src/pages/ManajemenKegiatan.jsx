import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function ManajemenKegiatan() {
  const [list, setList] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  
  // Kembalikan 'tipe' ke dalam state
  const [formData, setFormData] = useState({ kegiatan: '', hari: 'Setiap hari', jam: '', tipe: 'harian', is_published: true })

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    const { data } = await supabase.from('kegiatan').select('*').order('jam', { ascending: true })
    if (data) setList(data)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    let error;
    if (editingId) {
      const { error: err } = await supabase.from('kegiatan').update(formData).eq('id', editingId)
      error = err
    } else {
      const { error: err } = await supabase.from('kegiatan').insert([formData])
      error = err
    }

    if (error) alert(error.message)
    else {
      setShowForm(false)
      setEditingId(null)
      setFormData({ kegiatan: '', hari: 'Setiap hari', jam: '', tipe: 'harian', is_published: true })
      fetchData()
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus kegiatan ini?')) return
    await supabase.from('kegiatan').delete().eq('id', id)
    fetchData()
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ color: '#1e293b', margin: 0 }}>Kelola Kegiatan</h1>
        <button onClick={() => setShowForm(!showForm)} style={{ padding: '10px 20px', backgroundColor: showForm ? '#ef4444' : '#3b82f6', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>
          {showForm ? 'Tutup Form' : '+ Tambah Kegiatan'}
        </button>
      </div>

      {showForm && (
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontWeight: 'bold' }}>Nama Kegiatan</label>
              <input type="text" required value={formData.kegiatan} onChange={e => setFormData({...formData, kegiatan: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }} placeholder="Contoh: Ngaji Kitab" />
            </div>
            <div>
              <label style={{ fontWeight: 'bold' }}>Hari</label>
              <input type="text" required value={formData.hari} onChange={e => setFormData({...formData, hari: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }} />
            </div>
            <div>
              <label style={{ fontWeight: 'bold' }}>Jam</label>
              <input type="time" required value={formData.jam} onChange={e => setFormData({...formData, jam: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }} />
            </div>
            
            {/* KEMBALIKAN DROPDOWN TIPE DI SINI */}
            <div>
              <label style={{ fontWeight: 'bold' }}>Tipe Kegiatan</label>
              <select value={formData.tipe} onChange={e => setFormData({...formData, tipe: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }}>
                <option value="harian">Harian</option>
                <option value="rutinan">Rutinan</option>
              </select>
            </div>
            
            <div>
              <label style={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px', marginTop: '30px', cursor: 'pointer' }}>
                <input type="checkbox" checked={formData.is_published} onChange={e => setFormData({...formData, is_published: e.target.checked})} />
                Tampilkan di Web
              </label>
            </div>
            <div style={{ gridColumn: '1 / -1', marginTop: '10px' }}>
              <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>
                {editingId ? 'Update Kegiatan' : 'Simpan Kegiatan'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div style={{ backgroundColor: 'white', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ backgroundColor: '#f1f5f9' }}>
            <tr>
              <th style={{ padding: '15px' }}>Jam</th>
              <th style={{ padding: '15px' }}>Kegiatan</th>
              <th style={{ padding: '15px' }}>Hari</th>
              <th style={{ padding: '15px' }}>Tipe</th>
              <th style={{ padding: '15px', textAlign: 'center' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.map(item => (
              <tr key={item.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '15px', fontWeight: 'bold' }}>{item.jam}</td>
                <td style={{ padding: '15px' }}>{item.kegiatan}</td>
                <td style={{ padding: '15px' }}>{item.hari}</td>
                <td style={{ padding: '15px' }}>
                   <span style={{ padding: '5px 10px', borderRadius: '15px', fontSize: '12px', backgroundColor: item.tipe === 'harian' ? '#dbeafe' : '#fce7f3', color: item.tipe === 'harian' ? '#1e40af' : '#be185d' }}>
                    {item.tipe || '-'}
                  </span>
                </td>
                <td style={{ padding: '15px', textAlign: 'center' }}>
                  <button onClick={() => { setEditingId(item.id); setFormData(item); setShowForm(true); window.scrollTo(0,0); }} style={{ padding: '5px 10px', backgroundColor: '#f59e0b', color: 'white', border: 'none', borderRadius: '4px', marginRight: '5px', cursor: 'pointer' }}>Edit</button>
                  <button onClick={() => handleDelete(item.id)} style={{ padding: '5px 10px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}