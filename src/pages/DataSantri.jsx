import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function DataSantri() {
  const [santriList, setSantriList] = useState([])
  const [loading, setLoading] = useState(true)
  
  // State untuk Form
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ nis: '', nama_santri: '', alamat: '' })
  const [submitLoading, setSubmitLoading] = useState(false)
  
  // State untuk menandai apakah sedang Edit atau Tambah Baru
  const [editingId, setEditingId] = useState(null) 

  useEffect(() => {
    fetchSantri()
  }, [])

  const fetchSantri = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('santri')
      .select('*')
      .order('nama_santri', { ascending: true })

    if (error) console.error(error)
    else setSantriList(data)
    setLoading(false)
  }

  // Fungsi untuk membuka form Tambah Baru
  const handleTambahBaru = () => {
    setEditingId(null)
    setFormData({ nis: '', nama_santri: '', alamat: '' })
    setShowForm(true)
  }

  // Fungsi untuk membuka form Edit dan mengisi datanya
  const handleEdit = (item) => {
    setEditingId(item.id)
    setFormData({ nis: item.nis || '', nama_santri: item.nama_santri || '', alamat: item.alamat || '' })
    setShowForm(true)
    window.scrollTo(0, 0) // Scroll ke atas agar form terlihat
  }

  // Fungsi Simpan (Bisa untuk Insert maupun Update)
  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitLoading(true)

    let error;
    if (editingId) {
      // Jika ada editingId, kita lakukan UPDATE
      const { error: errUpdate } = await supabase
        .from('santri')
        .update(formData)
        .eq('id', editingId)
      error = errUpdate;
    } else {
      // Jika tidak ada, kita lakukan INSERT (Tambah baru)
      const { error: errInsert } = await supabase
        .from('santri')
        .insert([formData])
      error = errInsert;
    }

    if (error) {
      alert(`Gagal menyimpan data: ${error.message}`)
    } else {
      alert(editingId ? 'Data berhasil diupdate!' : 'Data santri berhasil ditambahkan!')
      setFormData({ nis: '', nama_santri: '', alamat: '' })
      setEditingId(null)
      setShowForm(false) 
      fetchSantri() 
    }
    setSubmitLoading(false)
  }

  const handleDelete = async (id, nama) => {
    const confirmDelete = window.confirm(`Yakin ingin menghapus data santri: ${nama}?`)
    if (!confirmDelete) return

    const { error } = await supabase
      .from('santri')
      .delete()
      .eq('id', id)

    if (error) alert('Gagal menghapus: ' + error.message)
    else fetchSantri()
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ color: '#1e293b', margin: 0 }}>Manajemen Data Santri</h1>
        <button 
          onClick={handleTambahBaru}
          style={{ padding: '10px 20px', backgroundColor: showForm ? '#ef4444' : '#059669', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}
        >
          {showForm ? 'Tutup Form' : '+ Tambah Santri'}
        </button>
      </div>

      {/* FORM TAMBAH / EDIT DATA */}
      {showForm && (
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginTop: 0, color: editingId ? '#3b82f6' : '#059669' }}>
            {editingId ? 'Edit Data Santri' : 'Form Tambah Santri Baru'}
          </h3>
          <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '15px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '5px' }}>NIS</label>
              <input type="text" required value={formData.nis} onChange={(e) => setFormData({...formData, nis: e.target.value})} style={{ padding: '8px', borderRadius: '5px', border: '1px solid #cbd5e1' }} placeholder="Contoh: 2024001" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '5px' }}>Nama Santri</label>
              <input type="text" required value={formData.nama_santri} onChange={(e) => setFormData({...formData, nama_santri: e.target.value})} style={{ padding: '8px', borderRadius: '5px', border: '1px solid #cbd5e1' }} placeholder="Nama Lengkap" />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '5px' }}>Alamat</label>
              <input type="text" value={formData.alamat} onChange={(e) => setFormData({...formData, alamat: e.target.value})} style={{ width: '100%', padding: '8px', borderRadius: '5px', border: '1px solid #cbd5e1' }} placeholder="Alamat Lengkap" />
            </div>
            <button type="submit" disabled={submitLoading} style={{ padding: '9px 20px', backgroundColor: editingId ? '#3b82f6' : '#059669', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>
              {submitLoading ? 'Menyimpan...' : (editingId ? 'Update Data' : 'Simpan Data')}
            </button>
          </form>
        </div>
      )}

      {/* TABEL DATA SANTRI */}
      <div style={{ backgroundColor: 'white', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        {loading ? (
          <div style={{ padding: '30px', textAlign: 'center' }}>Memuat data...</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ backgroundColor: '#f1f5f9' }}>
              <tr>
                <th style={{ padding: '15px', borderBottom: '1px solid #e2e8f0' }}>No</th>
                <th style={{ padding: '15px', borderBottom: '1px solid #e2e8f0' }}>NIS</th>
                <th style={{ padding: '15px', borderBottom: '1px solid #e2e8f0' }}>Nama Santri</th>
                <th style={{ padding: '15px', borderBottom: '1px solid #e2e8f0' }}>Alamat</th>
                <th style={{ padding: '15px', borderBottom: '1px solid #e2e8f0', textAlign: 'center' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {santriList.length === 0 ? (
                <tr><td colSpan="5" style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>Belum ada data santri.</td></tr>
              ) : (
                santriList.map((item, index) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '15px' }}>{index + 1}</td>
                    <td style={{ padding: '15px', fontWeight: 'bold' }}>{item.nis || '-'}</td>
                    <td style={{ padding: '15px' }}>{item.nama_santri}</td>
                    <td style={{ padding: '15px' }}>{item.alamat || '-'}</td>
                    <td style={{ padding: '15px', textAlign: 'center' }}>
                      {/* Tombol Edit */}
                      <button 
                        onClick={() => handleEdit(item)}
                        style={{ padding: '5px 10px', backgroundColor: '#f59e0b', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', marginRight: '5px' }}
                      >
                        Edit
                      </button>
                      {/* Tombol Hapus */}
                      <button 
                        onClick={() => handleDelete(item.id, item.nama_santri)}
                        style={{ padding: '5px 10px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}