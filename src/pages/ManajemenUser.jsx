import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function ManajemenUser() {
  const [users, setUsers] = useState([])
  const [santriList, setSantriList] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  
  const [formData, setFormData] = useState({ username: '', password: '', role: 'santri', nama: '', santri_id: '' })

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    const { data: dataUser } = await supabase.from('user').select('*').order('created_at', { ascending: false })
    const { data: dataSantri } = await supabase.from('santri').select('id, nama_santri').order('nama_santri')
    if (dataUser) setUsers(dataUser)
    if (dataSantri) setSantriList(dataSantri)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = { ...formData }
    if (payload.role !== 'santri' && payload.role !== 'wali') {
      payload.santri_id = null
    } else if (!payload.santri_id) {
       alert("Wajib memilih nama santri untuk role Wali/Santri!")
       return
    }

    let error;
    if (editingId) {
      const { error: err } = await supabase.from('user').update(payload).eq('id', editingId)
      error = err
    } else {
      const { error: err } = await supabase.from('user').insert([payload])
      error = err
    }

    if (error) alert(`Gagal: ${error.message}`)
    else {
      alert('Akun berhasil disimpan!')
      setShowForm(false)
      setEditingId(null)
      setFormData({ username: '', password: '', role: 'santri', nama: '', santri_id: '' })
      fetchData()
    }
  }

  const handleDelete = async (id, username) => {
    if (username === 'admin') return alert("Akun admin utama tidak bisa dihapus!")
    if (!window.confirm(`Hapus akun ${username}?`)) return
    await supabase.from('user').delete().eq('id', id)
    fetchData()
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ color: '#1e293b', margin: 0 }}>Kelola Akun Pengguna</h1>
        <button onClick={() => { setShowForm(!showForm); setEditingId(null); setFormData({ username: '', password: '', role: 'santri', nama: '', santri_id: '' }) }} style={{ padding: '10px 20px', backgroundColor: showForm ? '#ef4444' : '#3b82f6', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>
          {showForm ? 'Tutup Form' : '+ Tambah Akun'}
        </button>
      </div>

      {showForm && (
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div>
              <label style={{ fontWeight: 'bold' }}>Username</label>
              <input type="text" required value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }} />
            </div>
            <div>
              <label style={{ fontWeight: 'bold' }}>Password</label>
              <input type="text" required value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }} />
            </div>
            <div>
              <label style={{ fontWeight: 'bold' }}>Nama Lengkap</label>
              <input type="text" required value={formData.nama} onChange={e => setFormData({...formData, nama: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }} />
            </div>
            <div>
              <label style={{ fontWeight: 'bold' }}>Role (Hak Akses)</label>
              <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }}>
                <option value="admin">Admin</option>
                <option value="ustadzah">Ustadzah</option>
                <option value="santri">Santri / Wali</option>
              </select>
            </div>
            
            {(formData.role === 'santri' || formData.role === 'wali') && (
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ fontWeight: 'bold', color: '#ef4444' }}>Hubungkan ke Data Santri (Wajib)</label>
                <select required value={formData.santri_id || ''} onChange={e => setFormData({...formData, santri_id: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ef4444', marginTop: '5px' }}>
                  <option value="">-- Pilih Nama Santri --</option>
                  {santriList.map(s => <option key={s.id} value={s.id}>{s.nama_santri}</option>)}
                </select>
              </div>
            )}

            <div style={{ gridColumn: '1 / -1', marginTop: '10px' }}>
              <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>
                Simpan Akun
              </button>
            </div>
          </form>
        </div>
      )}

      <div style={{ backgroundColor: 'white', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ backgroundColor: '#f1f5f9' }}>
            <tr>
              <th style={{ padding: '15px' }}>Nama</th>
              <th style={{ padding: '15px' }}>Username</th>
              <th style={{ padding: '15px' }}>Role</th>
              <th style={{ padding: '15px', textAlign: 'center' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '15px', fontWeight: 'bold' }}>{u.nama}</td>
                <td style={{ padding: '15px' }}>{u.username}</td>
                <td style={{ padding: '15px' }}>
                  <span style={{ padding: '5px 10px', borderRadius: '15px', fontSize: '12px', backgroundColor: u.role === 'admin' ? '#fee2e2' : (u.role === 'ustadzah' ? '#dbeafe' : '#dcfce3'), color: u.role === 'admin' ? '#991b1b' : (u.role === 'ustadzah' ? '#1e40af' : '#166534') }}>
                    {u.role}
                  </span>
                </td>
                <td style={{ padding: '15px', textAlign: 'center' }}>
                  <button onClick={() => { setEditingId(u.id); setFormData(u); setShowForm(true); window.scrollTo(0,0); }} style={{ padding: '5px 10px', backgroundColor: '#f59e0b', color: 'white', border: 'none', borderRadius: '4px', marginRight: '5px', cursor: 'pointer' }}>Edit</button>
                  <button onClick={() => handleDelete(u.id, u.username)} style={{ padding: '5px 10px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Hapus</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}