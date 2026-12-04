import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function ManajemenPendaftaran() {
  const [data, setData] = useState({ 
    id: null, 
    link_gform: '', 
    syarat: '', 
    biaya_administrasi: '', 
    biaya_rutin: '' 
  })
  const [msg, setMsg] = useState('')

  useEffect(() => {
    async function fetchData() {
      const { data: dbData } = await supabase.from('pengaturan_pendaftaran').select('*').single()
      if (dbData) setData(dbData)
    }
    fetchData()
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    if (!data.id) return
    
    const { error } = await supabase
      .from('pengaturan_pendaftaran')
      .update({ 
        link_gform: data.link_gform, 
        syarat: data.syarat,
        biaya_administrasi: data.biaya_administrasi,
        biaya_rutin: data.biaya_rutin
      })
      .eq('id', data.id)

    if (error) setMsg('❌ Gagal menyimpan: ' + error.message)
    else setMsg('✅ Pengaturan pendaftaran berhasil diperbarui!')
  }

  return (
    <div>
      <h1 style={{ color: '#1e293b', marginBottom: '20px' }}>Edit Halaman Pendaftaran</h1>
      
      {msg && (
        <div style={{ padding: '15px', backgroundColor: msg.includes('✅') ? '#dcfce3' : '#fee2e2', color: msg.includes('✅') ? '#166534' : '#991b1b', borderRadius: '8px', marginBottom: '20px', fontWeight: 'bold' }}>
          {msg}
        </div>
      )}
      
      <form onSubmit={handleSave} style={{ backgroundColor: 'white', padding: '25px', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        
        {/* Link GForm */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>Link Google Form Pendaftaran</label>
          <input type="url" required value={data.link_gform || ''} onChange={e => setData({...data, link_gform: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '5px', border: '1px solid #cbd5e1' }} placeholder="https://forms.gle/..." />
        </div>

        {/* Biaya (Diubah jadi Textarea agar bisa Enter) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
          <div>
            <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>Biaya Administrasi (Awal)</label>
            <textarea rows="4" value={data.biaya_administrasi || ''} onChange={e => setData({...data, biaya_administrasi: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '5px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} placeholder="Pendaftaran: Rp 20.000&#10;Jariyah: Rp 50.000&#10;Seragam: Rp 220.000" />
          </div>
          <div>
            <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>Biaya Rutin (Bulanan)</label>
            <textarea rows="4" value={data.biaya_rutin || ''} onChange={e => setData({...data, biaya_rutin: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '5px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} placeholder="Syariah: Rp 50.000&#10;Uang Makan: Rp 350.000" />
          </div>
        </div>

        {/* Syarat */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>Syarat Pendaftaran (Pisahkan dengan Enter)</label>
          <textarea rows="6" required value={data.syarat || ''} onChange={e => setData({...data, syarat: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '5px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} placeholder="Contoh:&#10;1. Mengisi Formulir&#10;2. Fc KK 2 Lembar"></textarea>
        </div>
        
        <button type="submit" style={{ padding: '12px 25px', backgroundColor: '#059669', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>
          Simpan Perubahan
        </button>
      </form>
    </div>
  )
}