import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function ProfilSantriHeader() {
  const [user, setUser] = useState(null)
  const [namaKelas, setNamaKelas] = useState('...')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      const userStr = localStorage.getItem('userLogin')
      const currentUser = userStr ? JSON.parse(userStr) : null
      setUser(currentUser)

      // Ambil nama kelas dari database
      if (currentUser?.santri_id) {
        const { data: santriData } = await supabase
          .from('santri')
          .select(`kelas_diniyah(nama_kelas)`)
          .eq('id', currentUser.santri_id)
          .single()
        
        if (santriData && santriData.kelas_diniyah) {
          setNamaKelas(santriData.kelas_diniyah.nama_kelas)
        }
      }
      setLoading(false)
    }
    fetchData()
  }, [])

  if (loading) return null

  return (
    <div style={{ 
      backgroundColor: '#1e293b', 
      backgroundImage: 'linear-gradient(to bottom right, #1e293b, #334155)',
      padding: '25px 30px', 
      color: 'white',
      borderBottomLeftRadius: '25px',
      borderBottomRightRadius: '25px',
      boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
      marginBottom: '25px',
      display: 'flex',
      alignItems: 'center',
      gap: '20px'
    }}>
      <div style={{ width: '65px', height: '65px', backgroundColor: '#e2e8f0', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '30px' }}>
        👤
      </div>
      <div>
        <p style={{ margin: 0, fontSize: '13px', color: '#cbd5e1' }}>Tahun Akademik 2025/2026</p>
        <h2 style={{ margin: '5px 0', fontSize: '20px', fontWeight: 'bold' }}>{user?.nama || 'Santri'}</h2>
        <p style={{ margin: 0, fontSize: '14px', color: '#4ade80', fontWeight: 'bold' }}>Kelas: {namaKelas}</p>
      </div>
    </div>
  )
}