import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function ManajemenJadwal() {
  const [jadwalList, setJadwalList] = useState([])
  const [mapelList, setMapelList] = useState([])
  const [kelasList, setKelasList] = useState([])
  const [guruList, setGuruList] = useState([])
  
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({ hari: 'Senin', jam_ke: '', mata_pelajaran_id: '', kelas_diniyah_id: '', guru_id: '' })

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    const { data: dataJadwal } = await supabase.from('jadwal_diniyah').select('*').order('jam_ke', { ascending: true })
    const { data: dataMapel } = await supabase.from('mata_pelajaran').select('id, nama_mapel')
    const { data: dataKelas } = await supabase.from('kelas_diniyah').select('id, nama_kelas')
    const { data: dataGuru } = await supabase.from('guru').select('id, nama_guru')

    if (dataJadwal) {
      const combined = dataJadwal.map(j => ({
        ...j,
        mapel: dataMapel?.find(m => m.id === j.mata_pelajaran_id)?.nama_mapel || '-',
        kelas: dataKelas?.find(k => k.id === j.kelas_diniyah_id)?.nama_kelas || '-',
        guru: dataGuru?.find(g => g.id === j.guru_id)?.nama_guru || '-'
      }))
      setJadwalList(combined)
    }
    if (dataMapel) setMapelList(dataMapel)
    if (dataKelas) setKelasList(dataKelas)
    if (dataGuru) setGuruList(dataGuru)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (editingId) {
      await supabase.from('jadwal_diniyah').update(formData).eq('id', editingId)
    } else {
      await supabase.from('jadwal_diniyah').insert([formData])
    }
    setShowForm(false)
    setEditingId(null)
    setFormData({ hari: 'Senin', jam_ke: '', mata_pelajaran_id: '', kelas_diniyah_id: '', guru_id: '' })
    fetchData()
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus jadwal ini?')) return
    await supabase.from('jadwal_diniyah').delete().eq('id', id)
    fetchData()
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ color: '#1e293b', margin: 0 }}>Kelola Jadwal Diniyah</h1>
        <button onClick={() => setShowForm(!showForm)} style={{ padding: '10px 20px', backgroundColor: showForm ? '#ef4444' : '#3b82f6', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>
          {showForm ? 'Tutup Form' : '+ Tambah Jadwal'}
        </button>
      </div>

      {showForm && (
        <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div>
              <label style={{ fontWeight: 'bold' }}>Hari</label>
              <select value={formData.hari} onChange={e => setFormData({...formData, hari: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }}>
                {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Ahad'].map(h => <option key={h} value={h}>{h}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontWeight: 'bold' }}>Jam Ke (Angka)</label>
              <input type="number" required value={formData.jam_ke} onChange={e => setFormData({...formData, jam_ke: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }} placeholder="Contoh: 1" />
            </div>
            <div>
              <label style={{ fontWeight: 'bold' }}>Mata Pelajaran</label>
              <select required value={formData.mata_pelajaran_id} onChange={e => setFormData({...formData, mata_pelajaran_id: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }}>
                <option value="">-- Pilih Mapel --</option>
                {mapelList.map(m => <option key={m.id} value={m.id}>{m.nama_mapel}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontWeight: 'bold' }}>Kelas</label>
              <select required value={formData.kelas_diniyah_id} onChange={e => setFormData({...formData, kelas_diniyah_id: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }}>
                <option value="">-- Pilih Kelas --</option>
                {kelasList.map(k => <option key={k.id} value={k.id}>{k.nama_kelas}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontWeight: 'bold' }}>Guru Pengampu</label>
              <select required value={formData.guru_id} onChange={e => setFormData({...formData, guru_id: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }}>
                <option value="">-- Pilih Guru --</option>
                {guruList.map(g => <option key={g.id} value={g.id}>{g.nama_guru}</option>)}
              </select>
            </div>
            <div style={{ gridColumn: '1 / -1', marginTop: '10px' }}>
              <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>Simpan Jadwal</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ backgroundColor: 'white', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ backgroundColor: '#f1f5f9' }}>
            <tr>
              <th style={{ padding: '15px' }}>Hari</th>
              <th style={{ padding: '15px' }}>Jam Ke</th>
              <th style={{ padding: '15px' }}>Mapel</th>
              <th style={{ padding: '15px' }}>Kelas</th>
              <th style={{ padding: '15px' }}>Guru</th>
              <th style={{ padding: '15px', textAlign: 'center' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {jadwalList.map(item => (
              <tr key={item.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '15px', fontWeight: 'bold' }}>{item.hari}</td>
                <td style={{ padding: '15px' }}>Ke-{item.jam_ke}</td>
                <td style={{ padding: '15px' }}>{item.mapel}</td>
                <td style={{ padding: '15px' }}>{item.kelas}</td>
                <td style={{ padding: '15px' }}>{item.guru}</td>
                <td style={{ padding: '15px', textAlign: 'center' }}>
                  <button onClick={() => { setEditingId(item.id); setFormData(item); setShowForm(true); }} style={{ padding: '5px 10px', backgroundColor: '#f59e0b', color: 'white', border: 'none', borderRadius: '4px', marginRight: '5px', cursor: 'pointer' }}>Edit</button>
                  <button onClick={() => handleDelete(item.id)} style={{ padding: '5px 10px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Hapus</button>
                </td>
              </tr>
            ))}
            {jadwalList.length === 0 && (
              <tr><td colSpan="6" style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>Belum ada jadwal diniyah.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}