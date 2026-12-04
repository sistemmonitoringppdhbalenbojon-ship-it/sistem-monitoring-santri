import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function ManajemenPengumuman() {
  const [list, setList] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({ judul: '', isi: '', tanggal: new Date().toISOString().split('T')[0], is_published: true })

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    const { data } = await supabase.from('pengumuman').select('*').order('tanggal', { ascending: false })
    if (data) setList(data)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    let error;
    if (editingId) {
      const { error: err } = await supabase.from('pengumuman').update(formData).eq('id', editingId)
      error = err
    } else {
      const { error: err } = await supabase.from('pengumuman').insert([formData])
      error = err
    }

    if (error) alert(error.message)
    else {
      alert('Pengumuman berhasil disimpan!')
      setShowForm(false)
      setEditingId(null)
      setFormData({ judul: '', isi: '', tanggal: new Date().toISOString().split('T')[0], is_published: true })
      fetchData()
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus pengumuman ini?')) return
    await supabase.from('pengumuman').delete().eq('id', id)
    fetchData()
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ color: '#1e293b', margin: 0 }}>Kelola Pengumuman</h1>
        <button onClick={() => setShowForm(!showForm)} style={{ padding: '10px 20px', backgroundColor: showForm ? '#ef4444' : '#3b82f6', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>
          {showForm ? 'Tutup Form' : '+ Buat Pengumuman'}
        </button>
      </div>

      {showForm && (
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div>
              <label style={{ fontWeight: 'bold' }}>Judul Pengumuman</label>
              <input type="text" required value={formData.judul} onChange={e => setFormData({...formData, judul: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }} />
            </div>
            <div>
              <label style={{ fontWeight: 'bold' }}>Isi Pengumuman</label>
              <textarea required rows="5" value={formData.isi} onChange={e => setFormData({...formData, isi: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }}></textarea>
            </div>
            <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
              <div>
                <label style={{ fontWeight: 'bold' }}>Tanggal</label>
                <input type="date" required value={formData.tanggal} onChange={e => setFormData({...formData, tanggal: e.target.value})} style={{ display: 'block', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }} />
              </div>
              <div>
                <label style={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px', marginTop: '20px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={formData.is_published} onChange={e => setFormData({...formData, is_published: e.target.checked})} />
                  Publikasikan ke Web
                </label>
              </div>
            </div>
            <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer', alignSelf: 'flex-start' }}>
              {editingId ? 'Update Pengumuman' : 'Simpan Pengumuman'}
            </button>
          </form>
        </div>
      )}

      <div style={{ backgroundColor: 'white', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ backgroundColor: '#f1f5f9' }}>
            <tr>
              <th style={{ padding: '15px' }}>Tanggal</th>
              <th style={{ padding: '15px' }}>Judul</th>
              <th style={{ padding: '15px' }}>Status</th>
              <th style={{ padding: '15px', textAlign: 'center' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.map(item => (
              <tr key={item.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '15px' }}>{item.tanggal}</td>
                <td style={{ padding: '15px', fontWeight: 'bold' }}>{item.judul}</td>
                <td style={{ padding: '15px' }}>
                  <span style={{ padding: '5px 10px', borderRadius: '15px', fontSize: '12px', backgroundColor: item.is_published ? '#dcfce3' : '#fee2e2', color: item.is_published ? '#166534' : '#991b1b' }}>
                    {item.is_published ? 'Terbit' : 'Draft'}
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