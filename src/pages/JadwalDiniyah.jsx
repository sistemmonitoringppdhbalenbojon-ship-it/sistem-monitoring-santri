import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function JadwalDiniyah() {
  const [jadwalList, setJadwalList] = useState([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [namaKelas, setNamaKelas] = useState('')
  const [selectedDay, setSelectedDay] = useState('')

  useEffect(() => {
    async function fetchData() {
      const userStr = localStorage.getItem('userLogin')
      const currentUser = userStr ? JSON.parse(userStr) : null
      setUser(currentUser)
      
      const isSantri = currentUser?.role === 'santri' || currentUser?.role === 'wali'
      let targetKelasId = null

      // Cari ID kelas santri
      if (isSantri && currentUser?.santri_id) {
        const { data: santriData } = await supabase
          .from('santri')
          .select('kelas_diniyah_id')
          .eq('id', currentUser.santri_id)
          .single()
        
        if (santriData) targetKelasId = santriData.kelas_diniyah_id
      }

      // Ambil jadwal
      let query = supabase.from('jadwal_diniyah').select('*').order('jam_ke', { ascending: true })
      if (isSantri && targetKelasId) {
        query = query.eq('kelas_diniyah_id', targetKelasId)
      }

      const { data: dataJadwal } = await query
      
      // Ambil data relasi
      const { data: dataMapel } = await supabase.from('mata_pelajaran').select('id, nama_mapel')
      const { data: dataKelas } = await supabase.from('kelas_diniyah').select('id, nama_kelas')
      const { data: dataGuru } = await supabase.from('guru').select('id, nama_guru')

      if (targetKelasId && dataKelas) {
        const kelasSantri = dataKelas.find(k => k.id === targetKelasId)
        if (kelasSantri) setNamaKelas(kelasSantri.nama_kelas)
      }

      if (dataJadwal) {
        const combinedData = dataJadwal.map(jadwal => {
          const mapel = dataMapel?.find(m => m.id === jadwal.mata_pelajaran_id)
          const kelas = dataKelas?.find(k => k.id === jadwal.kelas_diniyah_id)
          const guru = dataGuru?.find(g => g.id === jadwal.guru_id)

          return {
            ...jadwal,
            nama_mapel_asli: mapel ? mapel.nama_mapel : 'Mapel',
            nama_kelas_asli: kelas ? kelas.nama_kelas : 'Kelas',
            nama_guru_asli: guru ? guru.nama_guru : '-'
          }
        })
        setJadwalList(combinedData)

        // OTOMATIS PILIH HARI PERTAMA YANG ADA DI DATABASE
        // Kita ambil semua teks 'hari' yang unik (misal: "Malam Sabtu", "Malam Senin")
        const uniqueDays = [...new Set(combinedData.map(item => item.hari))];
        if (uniqueDays.length > 0) {
          setSelectedDay(uniqueDays[0]); // Set tab pertama otomatis terbuka
        }
      }
      
      setLoading(false)
    }
    fetchData()
  }, [])

  // AMBIL SEMUA DAFTAR HARI DARI DATABASE (Bukan hardcode)
  const uniqueDays = [...new Set(jadwalList.map(item => item.hari))];

  // Filter jadwal berdasarkan hari yang dipilih (Sekarang pakai pencocokan persis)
  const filteredJadwal = jadwalList.filter(j => j.hari === selectedDay)

  return (
    <div style={{ backgroundColor: '#f3f4f6', minHeight: '100vh', paddingBottom: '30px' }}>
      
      {/* ================= HEADER PROFIL ================= */}
      <div style={{ 
        backgroundColor: '#1e293b', 
        backgroundImage: 'linear-gradient(to bottom right, #1e293b, #334155)',
        padding: '30px 20px', 
        color: 'white',
        borderBottomLeftRadius: '25px',
        borderBottomRightRadius: '25px',
        boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ width: '60px', height: '60px', backgroundColor: '#e2e8f0', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '24px' }}>
            👤
          </div>
          <div>
            <p style={{ margin: 0, fontSize: '13px', color: '#cbd5e1' }}>Tahun Akademik 2025/2026</p>
            <h2 style={{ margin: '5px 0', fontSize: '18px', fontWeight: 'bold' }}>{user?.nama || 'Santri'}</h2>
            <p style={{ margin: 0, fontSize: '13px', color: '#4ade80', fontWeight: 'bold' }}>Kelas: {namaKelas || '-'}</p>
          </div>
        </div>
      </div>

      <div style={{ padding: '20px' }}>
        
        {loading ? (
          <p style={{ textAlign: 'center' }}>Memuat jadwal...</p>
        ) : jadwalList.length === 0 ? (
          <div style={{ backgroundColor: 'white', padding: '40px 20px', borderRadius: '15px', textAlign: 'center', color: '#94a3b8' }}>
            Belum ada jadwal untuk kelas ini.
          </div>
        ) : (
          <>
            {/* ================= TAB HARI (Otomatis dari Database) ================= */}
            <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '10px', marginBottom: '20px', scrollbarWidth: 'none' }}>
              {uniqueDays.map((day) => (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  style={{
                    padding: '10px 20px',
                    borderRadius: '10px',
                    border: 'none',
                    fontWeight: 'bold',
                    fontSize: '14px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    backgroundColor: selectedDay === day ? '#1e293b' : 'white',
                    color: selectedDay === day ? 'white' : '#64748b',
                    boxShadow: selectedDay === day ? '0 4px 10px rgba(30, 41, 59, 0.3)' : '0 2px 4px rgba(0,0,0,0.02)',
                    transition: 'all 0.2s'
                  }}
                >
                  {selectedDay === day ? '✓ ' : ''}{day}
                </button>
              ))}
            </div>

            {/* ================= DAFTAR JADWAL PER HARI ================= */}
            {filteredJadwal.length === 0 ? (
              <div style={{ backgroundColor: 'white', padding: '40px 20px', borderRadius: '15px', textAlign: 'center', color: '#94a3b8' }}>
                Tidak ada jadwal untuk {selectedDay}.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {filteredJadwal.map((item) => (
                  <div key={item.id} style={{ 
                    backgroundColor: 'white', borderRadius: '15px', padding: '20px', 
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0',
                    display: 'flex', flexDirection: 'column', gap: '10px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px' }}>
                          <span style={{ fontSize: '18px', fontWeight: '800', color: '#1e293b' }}>Jam ke-{item.jam_ke}</span>
                          <span style={{ backgroundColor: '#eff6ff', color: '#2563eb', padding: '3px 8px', borderRadius: '5px', fontSize: '11px', fontWeight: 'bold' }}>{item.hari}</span>
                        </div>
                        <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', color: '#1e293b' }}>{item.nama_mapel_asli}</h3>
                      </div>
                      
                      <div style={{ backgroundColor: '#1e293b', color: 'white', width: '35px', height: '35px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                        🕒
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '20px', fontSize: '13px', color: '#475569' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        🏫 {item.nama_kelas_asli}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        👨‍🏫 {item.nama_guru_asli}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}