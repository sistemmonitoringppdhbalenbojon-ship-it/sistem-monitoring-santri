import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function Kelas() {
  const [kelasList, setKelasList] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({ nama_kelas: '', keterangan: '' })

  useEffect(() => { fetchKelas() }, [])

  const fetchKelas = async () => {
    const { data } = await supabase.from('kelas_diniyah').select('*').order('nama_kelas')
    if (data) setKelasList(data)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    let error;
    if (editingId) {
      const { error: err } = await supabase.from('kelas_diniyah').update(formData).eq('id', editingId)
      error = err
    } else {
      const { error: err } = await supabase.from('kelas_diniyah').insert([formData])
      error = err
    }

    if (error) alert(error.message)
    else {
      setShowForm(false)
      setEditingId(null)
      setFormData({ nama_kelas: '', keterangan: '' })
      fetchKelas()
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus kelas ini?')) return
    await supabase.from('kelas_diniyah').delete().eq('id', id)
    fetchKelas()
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ color: '#1e293b', margin: 0 }}>Kelas Diniyah</h1>
        <button onClick={() => { setShowForm(!showForm); setEditingId(null); setFormData({ nama_kelas: '', keterangan: '' }) }} style={{ padding: '10px 20px', backgroundColor: showForm ? '#ef4444' : '#3b82f6', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>
          {showForm ? 'Tutup Form' : '+ Tambah Kelas'}
        </button>
      </div>

      {showForm && (
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '15px', alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontWeight: 'bold' }}>Nama Kelas</label>
              <input type="text" required value={formData.nama_kelas} onChange={e => setFormData({...formData, nama_kelas: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }} placeholder="Contoh: Ula 1" />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontWeight: 'bold' }}>Keterangan</label>
              <input type="text" value={formData.keterangan || ''} onChange={e => setFormData({...formData, keterangan: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }} placeholder="Contoh: Kelas Dasar" />
            </div>
            <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>
              Simpan
            </button>
          </form>
        </div>
      )}

      <div style={{ backgroundColor: 'white', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ backgroundColor: '#f1f5f9' }}>
            <tr>
              <th style={{ padding: '15px' }}>Nama Kelas</th>
              <th style={{ padding: '15px' }}>Keterangan</th>
              <th style={{ padding: '15px', textAlign: 'center' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {kelasList.map(item => (
              <tr key={item.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '15px', fontWeight: 'bold' }}>{item.nama_kelas}</td>
                <td style={{ padding: '15px' }}>{item.keterangan || '-'}</td>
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