
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import ProfilSantriHeader from '../components/ProfilSantriHeader'
import './RiwayatPembayaran.css'

const bulanIndo = [
  'Januari', 'Februari', 'Maret', 'April',
  'Mei', 'Juni', 'Juli', 'Agustus',
  'September', 'Oktober', 'November', 'Desember'
]

// Mengubah nama bulan atau angka bulan menjadi angka 1-12
const normalisasiBulan = (bulan) => {
  if (!bulan) return null

  const nilai = String(bulan).trim().toLowerCase()

  const angka = Number(nilai)

  if (angka >= 1 && angka <= 12) {
    return angka
  }

  const index = bulanIndo.findIndex(
    nama => nama.toLowerCase() === nilai
  )

  return index !== -1 ? index + 1 : null
}

export default function RiwayatPembayaran() {
  const [pembayaranList, setPembayaranList] = useState([])
  const [masterBiaya, setMasterBiaya] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('Uang Makan')

  const currentDate = new Date()
  const currentMonthNumber = currentDate.getMonth() + 1
  const currentMonth = bulanIndo[currentDate.getMonth()]
  const currentYear = String(currentDate.getFullYear())

  // ================= AMBIL DATA =================

  useEffect(() => {
    async function fetchData() {
      try {
        const userStr = localStorage.getItem('userLogin')
        const user = userStr ? JSON.parse(userStr) : null

        if (!user?.santri_id) {
          setPembayaranList([])
          setMasterBiaya([])
          return
        }

        const { data: dataBayar, error: errorBayar } = await supabase
          .from('pembayaran')
          .select('*')
          .eq('santri_id', user.santri_id)
          .order('tanggal_bayar', { ascending: false })

        const { data: dataMaster, error: errorMaster } = await supabase
          .from('master_biaya')
          .select('*')

        if (errorBayar) {
          console.error('Gagal mengambil pembayaran:', errorBayar.message)
        } else {
          setPembayaranList(dataBayar || [])
        }

        if (errorMaster) {
          console.error('Gagal mengambil master biaya:', errorMaster.message)
        } else {
          setMasterBiaya(dataMaster || [])
        }
      } catch (error) {
        console.error('Terjadi kesalahan:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // ================= FORMAT =================

  const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(Number(angka) || 0)
  }

  const formatTanggal = (tanggal) => {
    if (!tanggal) return '-'

    return new Date(tanggal + 'T00:00:00').toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    })
  }

  // ================= TARIF MASTER BIAYA =================

  const tarifMakan = Number(
    masterBiaya.find(
      b => b.jenis_pembayaran === 'Uang Makan'
    )?.nominal || 0
  )

  const tarifSyariah = Number(
    masterBiaya.find(
      b => b.jenis_pembayaran === 'Syariah'
    )?.nominal || 0
  )

  // ================= CEK STATUS PEMBAYARAN =================

  const cekSudahBayar = (jenisPembayaran) => {
    return pembayaranList.some((p) => {
      const bulanPembayaran = normalisasiBulan(p.bulan)

      const tahunPembayaran = String(p.tahun || '')

      const statusPembayaran = p.status_verifikasi || 'Menunggu'

      return (
        p.jenis_pembayaran === jenisPembayaran &&
        bulanPembayaran === currentMonthNumber &&
        tahunPembayaran === currentYear &&
        statusPembayaran === 'Disetujui'
      )
    })
  }

  const sudahBayarMakan = cekSudahBayar('Uang Makan')
  const sudahBayarSyariah = cekSudahBayar('Syariah')

  const tagihanMakan = sudahBayarMakan ? 0 : tarifMakan
  const tagihanSyariah = sudahBayarSyariah ? 0 : tarifSyariah

  // ================= FILTER RIWAYAT =================

  const filteredData = pembayaranList.filter(
    item => item.jenis_pembayaran === activeTab
  )

  // ================= STATUS RIWAYAT =================

  const renderStatus = (item) => {
    const status = item.status_verifikasi || 'Menunggu'

    if (status === 'Disetujui') {
      return (
        <span className="riwayat-lunas-badge">
          <span className="riwayat-lunas-dot"></span>
          Lunas
        </span>
      )
    }

    if (status === 'Ditolak') {
      return (
        <span className="riwayat-lunas-badge" style={{
          backgroundColor: '#fee2e2',
          color: '#b91c1c'
        }}>
          Ditolak
        </span>
      )
    }

    return (
      <span className="riwayat-lunas-badge" style={{
        backgroundColor: '#fef3c7',
        color: '#92400e'
      }}>
        Menunggu Persetujuan
      </span>
    )
  }

  // ================= TAMPILAN =================

  return (
    <div className="riwayat-pembayaran-page">
      <ProfilSantriHeader />

      <div className="riwayat-pembayaran-container">

        {/* HEADER */}

        <div className="riwayat-page-heading">
          <div>
            <span className="riwayat-subtitle">
              INFORMASI KEUANGAN
            </span>

            <h1>Riwayat Pembayaran</h1>

            <p>
              Pantau tagihan dan riwayat pembayaran santri.
            </p>
          </div>

          <div className="riwayat-heading-icon">
            💳
          </div>
        </div>

        {/* TAGIHAN BULAN INI */}

        <div className="tagihan-bulan-card">
          <div className="tagihan-bulan-header">
            <div>
              <span className="tagihan-subtitle">
                RINGKASAN TAGIHAN
              </span>

              <h2>Tagihan Bulan Ini</h2>

              <p>
                Periode: {currentMonth} {currentYear}
              </p>
            </div>

            <div className="tagihan-header-icon">
              📋
            </div>
          </div>

          <div className="tagihan-list">

            {/* UANG MAKAN */}

            <div className="tagihan-item">
              <div className="tagihan-item-left">
                <div className="tagihan-item-icon makan-icon">
                  🍛
                </div>

                <div className="tagihan-item-info">
                  <h3>Uang Makan</h3>

                  <p>
                    Tarif: {formatRupiah(tarifMakan)}
                  </p>
                </div>
              </div>

              <div className="tagihan-item-right">
                {loading ? (
                  <span className="tagihan-label">
                    Memuat...
                  </span>
                ) : sudahBayarMakan ? (
                  <span className="tagihan-status-lunas">
                    <span>✓</span> LUNAS
                  </span>
                ) : (
                  <>
                    <span className="tagihan-label">
                      Belum Dibayar
                    </span>

                    <h3 className="tagihan-nominal">
                      {formatRupiah(tagihanMakan)}
                    </h3>
                  </>
                )}
              </div>
            </div>

            {/* SYARIAH */}

            <div className="tagihan-item">
              <div className="tagihan-item-left">
                <div className="tagihan-item-icon syariah-icon">
                  🏛️
                </div>

                <div className="tagihan-item-info">
                  <h3>Syariah</h3>

                  <p>
                    Tarif: {formatRupiah(tarifSyariah)}
                  </p>
                </div>
              </div>

              <div className="tagihan-item-right">
                {loading ? (
                  <span className="tagihan-label">
                    Memuat...
                  </span>
                ) : sudahBayarSyariah ? (
                  <span className="tagihan-status-lunas">
                    <span>✓</span> LUNAS
                  </span>
                ) : (
                  <>
                    <span className="tagihan-label">
                      Belum Dibayar
                    </span>

                    <h3 className="tagihan-nominal">
                      {formatRupiah(tagihanSyariah)}
                    </h3>
                  </>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* RIWAYAT PEMBAYARAN */}

        <div className="riwayat-list-section">
          <div className="riwayat-list-heading">
            <div>
              <h2>Riwayat Pembayaran</h2>

              <p>
                Rincian pembayaran yang telah tercatat.
              </p>
            </div>
          </div>

          {/* TAB MENU */}

          <div className="riwayat-tabs">
            <button
              className={`riwayat-tab ${
                activeTab === 'Uang Makan' ? 'active' : ''
              }`}
              onClick={() => setActiveTab('Uang Makan')}
            >
              🍛 Uang Makan
            </button>

            <button
              className={`riwayat-tab ${
                activeTab === 'Syariah' ? 'active' : ''
              }`}
              onClick={() => setActiveTab('Syariah')}
            >
              🏛️ Syariah
            </button>
          </div>

          {/* DATA */}

          {loading ? (
            <div className="riwayat-loading">
              <div className="riwayat-spinner"></div>
              <p>Memuat data pembayaran...</p>
            </div>
          ) : filteredData.length === 0 ? (
            <div className="riwayat-empty">
              <div className="riwayat-empty-icon">
                📄
              </div>

              <h3>Belum Ada Riwayat</h3>

              <p>
                Belum ada riwayat pembayaran {activeTab}.
              </p>
            </div>
          ) : (
            <div className="riwayat-payment-list">
              {filteredData.map(item => (
                <div
                  key={item.id}
                  className="riwayat-payment-card"
                >
                  <div className="riwayat-payment-left">
                    <div className="riwayat-payment-icon">
                      {item.jenis_pembayaran === 'Uang Makan'
                        ? '🍛'
                        : '🏛️'}
                    </div>

                    <div className="riwayat-payment-info">
                      <h3>
                        {bulanIndo[normalisasiBulan(item.bulan) - 1] || item.bulan} {item.tahun}
                      </h3>

                      <p className="riwayat-payment-date">
                        📅 Tanggal Bayar: {formatTanggal(item.tanggal_bayar)}
                      </p>

                      {item.keterangan && (
                        <p className="riwayat-payment-note">
                          Keterangan: {item.keterangan}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="riwayat-payment-right">
                    <h3>
                      {formatRupiah(item.nominal)}
                    </h3>

                    {renderStatus(item)}
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
