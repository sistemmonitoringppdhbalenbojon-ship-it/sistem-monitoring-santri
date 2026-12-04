import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function ManajemenKonten() {
  const [profil, setProfil] = useState({ deskripsi: '', nama_pengasuh: '', foto_pengasuh: '' })
  const [visiMisi, setVisiMisi] = useState({ visi: '', misi: '' })
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    async function fetchData() {
      const { data: dataProfil } = await supabase.from('profil_pondok').select('*').single()
      const { data: dataVisi } = await supabase.from('visi_misi').select('*').single()
      if (dataProfil) setProfil(dataProfil)
      if (dataVisi) setVisiMisi(dataVisi)
    }
    fetchData()
  }, [])

  // Fungsi Upload Foto ke Supabase Storage
  const uploadFoto = async (e) => {
    try {
      setUploading(true)
      const file = e.target.files[0]
      if (!file) return

      const fileName = `pengasuh-${Date.now()}.${file.name.split('.').pop()}`
      
      const { error: uploadError } = await supabase.storage
        .from('foto_pondok')
        .upload(fileName, file)

      if (uploadError) throw uploadError

      const { data } = supabase.storage.from('foto_pondok').getPublicUrl(fileName)
      setProfil({ ...profil, foto_pengasuh: data.publicUrl })
      alert('Foto berhasil diupload! Jangan lupa klik Simpan.')
    } catch (error) {
      alert('Gagal upload foto: ' + error.message)
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMsg('')
    try {
      if (profil.id) {
        await supabase.from('profil_pondok').update({ 
          deskripsi: profil.deskripsi, 
          nama_pengasuh: profil.nama_pengasuh,
          foto_pengasuh: profil.foto_pengasuh 
        }).eq('id', profil.id)
      }
      if (visiMisi.id) {
        await supabase.from('visi_misi').update({ visi: visiMisi.visi, misi: visiMisi.misi }).eq('id', visiMisi.id)
      }
      setMsg('✅ Konten berhasil diperbarui!')
    } catch (error) {
      setMsg('❌ Gagal menyimpan: ' + error.message)
    }
    setLoading(false)
  }

  return (
    <div>
      <h1 style={{ color: '#1e293b', marginBottom: '20px' }}>Kelola Konten Website</h1>
      {msg && <div style={{ padding: '15px', backgroundColor: msg.includes('✅') ? '#dcfce3' : '#fee2e2', color: msg.includes('✅') ? '#166534' : '#991b1b', borderRadius: '8px', marginBottom: '20px', fontWeight: 'bold' }}>{msg}</div>}
      
      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Profil */}
        <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginTop: 0, color: '#059669', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>Profil Pondok</h3>
          
          <div style={{ display: 'flex', gap: '20px', marginTop: '15px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontWeight: 'bold' }}>Nama Pengasuh</label>
              <input type="text" value={profil.nama_pengasuh || ''} onChange={e => setProfil({...profil, nama_pengasuh: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }} />
              
              <label style={{ fontWeight: 'bold', display: 'block', marginTop: '15px' }}>Upload Foto Pengasuh (JPG/PNG)</label>
              <input type="file" accept="image/*" onChange={uploadFoto} disabled={uploading} style={{ marginTop: '5px' }} />
              {uploading && <p style={{ color: '#f59e0b', fontSize: '12px' }}>Sedang mengupload...</p>}
            </div>
            
            {/* Preview Foto */}
            <div style={{ width: '150px' }}>
              {profil.foto_pengasuh ? (
                <img src={profil.foto_pengasuh} alt="Pengasuh" style={{ width: '100%', borderRadius: '8px', objectFit: 'cover', height: '150px' }} />
              ) : (
                <div style={{ width: '100%', height: '150px', backgroundColor: '#f1f5f9', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#94a3b8', fontSize: '12px' }}>Belum ada foto</div>
              )}
            </div>
          </div>

          <div style={{ marginTop: '15px' }}>
            <label style={{ fontWeight: 'bold' }}>Deskripsi Pondok</label>
            <textarea rows="5" value={profil.deskripsi || ''} onChange={e => setProfil({...profil, deskripsi: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }} />
          </div>
        </div>

        {/* Visi Misi */}
        <div style={{ backgroundColor: 'white', padding: '25px', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginTop: 0, color: '#059669', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>Visi & Misi</h3>
          <div style={{ marginTop: '15px' }}>
            <label style={{ fontWeight: 'bold' }}>Visi</label>
            <textarea rows="2" value={visiMisi.visi || ''} onChange={e => setVisiMisi({...visiMisi, visi: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }} />
          </div>
          <div style={{ marginTop: '15px' }}>
            <label style={{ fontWeight: 'bold' }}>Misi (Pisahkan dengan Enter)</label>
            <textarea rows="5" value={visiMisi.misi || ''} onChange={e => setVisiMisi({...visiMisi, misi: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1', marginTop: '5px' }} />
          </div>
        </div>

        <button type="submit" disabled={loading} style={{ padding: '15px', backgroundColor: '#059669', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer' }}>
          {loading ? 'Menyimpan...' : 'Simpan Semua Perubahan'}
        </button>
      </form>
    </div>
  )
}