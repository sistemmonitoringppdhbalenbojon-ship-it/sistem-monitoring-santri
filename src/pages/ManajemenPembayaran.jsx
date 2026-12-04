import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import './ManajemenPembayaran.css'

const tanggalHariIni = () => {
  const tanggal = new Date()
  const tahun = tanggal.getFullYear()
  const bulan = String(tanggal.getMonth() + 1).padStart(2, '0')
  const hari = String(tanggal.getDate()).padStart(2, '0')

  return `${tahun}-${bulan}-${hari}`
}

const formAwal = {
  santri_id: '',
  jenis_pembayaran: 'Uang Makan',
  bulan: String(new Date().getMonth() + 1),
  tahun: String(new Date().getFullYear()),
  nominal: '',
  tanggal_bayar: tanggalHariIni(),
  keterangan: '',
}

const formatRupiah = (angka) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(angka) || 0)
}

const namaBulan = [
  'Januari', 'Februari', 'Maret', 'April',
  'Mei', 'Juni', 'Juli', 'Agustus',
  'September', 'Oktober', 'November', 'Desember',
]

export default function ManajemenPembayaran() {
  const [pembayaranList, setPembayaranList] = useState([])
  const [santriList, setSantriList] = useState([])
  const [loading, setLoading] = useState(true)

  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(formAwal)

  const userStr = localStorage.getItem('userLogin')
  const user = userStr ? JSON.parse(userStr) : null

  const isAdmin = user?.role === 'admin'
  const isUstadzah = user?.role === 'ustadzah'
  const canManage = isAdmin || isUstadzah

  useEffect(() => {
    if (canManage) {
      fetchData()
    } else {
      setLoading(false)
    }
  }, [])

  // ================= AMBIL DATA =================

  const fetchData = async () => {
    if (!canManage) return

    setLoading(true)

    const { data: pembayaran, error: errorPembayaran } = await supabase
      .from('pembayaran')
      .select('*, santri(nama_santri)')
      .order('tanggal_bayar', { ascending: false })

    const { data: santri, error: errorSantri } = await supabase
      .from('santri')
      .select('id, nama_santri')
      .order('nama_santri', { ascending: true })

    if (errorPembayaran) {
      alert('Gagal mengambil data pembayaran: ' + errorPembayaran.message)
    }

    if (errorSantri) {
      alert('Gagal mengambil data santri: ' + errorSantri.message)
    }

    setPembayaranList(pembayaran || [])
    setSantriList(santri || [])
    setLoading(false)
  }

  // ================= FORM =================

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const bukaTambah = () => {
    if (!canManage) return

    setEditId(null)

    setForm({
      ...formAwal,
      tanggal_bayar: tanggalHariIni(),
      tahun: String(new Date().getFullYear()),
    })

    setShowForm(true)
  }

  const bukaEdit = (item) => {
    if (!canManage) return

    setEditId(item.id)

    setForm({
      santri_id: item.santri_id || '',
      jenis_pembayaran: item.jenis_pembayaran || 'Uang Makan',
      bulan: String(item.bulan || new Date().getMonth() + 1),
      tahun: String(item.tahun || new Date().getFullYear()),
      nominal: item.nominal || '',
      tanggal_bayar: item.tanggal_bayar || tanggalHariIni(),
      keterangan: item.keterangan || '',
    })

    setShowForm(true)
  }

  // ================= SIMPAN =================

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!canManage) {
      alert('Akses ditolak.')
      return
    }

    if (!form.santri_id) {
      alert('Silakan pilih santri terlebih dahulu.')
      return
    }

    if (!form.nominal || Number(form.nominal) <= 0) {
      alert('Nominal pembayaran harus lebih dari 0.')
      return
    }

    const dataSimpan = {
      santri_id: form.santri_id,
      jenis_pembayaran: form.jenis_pembayaran,
      bulan: Number(form.bulan),
      tahun: Number(form.tahun),
      nominal: Number(form.nominal),
      tanggal_bayar: form.tanggal_bayar,
      keterangan: form.keterangan,
    }

    let error

    if (editId) {
      const dataUpdate = {
        ...dataSimpan,
      }

      // Edit oleh ustadzah harus menunggu persetujuan admin
      if (isUstadzah) {
        dataUpdate.status_verifikasi = 'Menunggu'
        dataUpdate.catatan_admin = null
      }

      const hasil = await supabase
        .from('pembayaran')
        .update(dataUpdate)
        .eq('id', editId)

      error = hasil.error
    } else {
      const hasil = await supabase
        .from('pembayaran')
        .insert({
          ...dataSimpan,
          status_verifikasi: isAdmin ? 'Disetujui' : 'Menunggu',
          catatan_admin: null,
        })

      error = hasil.error
    }

    if (error) {
      alert('Gagal menyimpan pembayaran: ' + error.message)
      return
    }

    alert(
      editId
        ? 'Data pembayaran berhasil diperbarui.'
        : isAdmin
          ? 'Pembayaran tunai berhasil dicatat dan disetujui.'
          : 'Pembayaran berhasil dicatat dan menunggu persetujuan admin.'
    )

    setShowForm(false)
    setEditId(null)

    setForm({
      ...formAwal,
      tanggal_bayar: tanggalHariIni(),
    })

    fetchData()
  }

  // ================= SETUJUI =================

  const handleSetujui = async (item) => {
    if (!isAdmin) {
      alert('Hanya admin yang dapat menyetujui pembayaran.')
      return
    }

    const konfirmasi = window.confirm(
      `Setujui pembayaran ${item.santri?.nama_santri || 'santri ini'}?`
    )

    if (!konfirmasi) return

    const { error } = await supabase
      .from('pembayaran')
      .update({
        status_verifikasi: 'Disetujui',
        catatan_admin: null,
      })
      .eq('id', item.id)

    if (error) {
      alert('Gagal menyetujui pembayaran: ' + error.message)
      return
    }

    alert('Pembayaran berhasil disetujui.')
    fetchData()
  }

  // ================= TOLAK =================

  const handleTolak = async (item) => {
    if (!isAdmin) {
      alert('Hanya admin yang dapat menolak pembayaran.')
      return
    }

    const alasan = window.prompt(
      `Masukkan alasan penolakan pembayaran ${item.santri?.nama_santri || 'santri ini'}:`
    )

    if (alasan === null) return

    if (!alasan.trim()) {
      alert('Alasan penolakan harus diisi.')
      return
    }

    const { error } = await supabase
      .from('pembayaran')
      .update({
        status_verifikasi: 'Ditolak',
        catatan_admin: alasan.trim(),
      })
      .eq('id', item.id)

    if (error) {
      alert('Gagal menolak pembayaran: ' + error.message)
      return
    }

    alert('Pembayaran telah ditolak.')
    fetchData()
  }

  // ================= HAPUS =================

  const handleHapus = async (id) => {
    if (!isAdmin) {
      alert('Hanya admin yang dapat menghapus pembayaran.')
      return
    }

    const konfirmasi = window.confirm(
      'Apakah Anda yakin ingin menghapus data pembayaran ini?'
    )

    if (!konfirmasi) return

    const { error } = await supabase
      .from('pembayaran')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Gagal menghapus data: ' + error.message)
      return
    }

    alert('Data pembayaran berhasil dihapus.')
    fetchData()
  }

  // ================= STATUS =================

  const getStatus = (item) => {
    return item.status_verifikasi || 'Menunggu'
  }

  const renderStatus = (item) => {
    const status = getStatus(item)

    let className = 'status-pembayaran'

    if (status === 'Disetujui') {
      className += ' status-disetujui'
    } else if (status === 'Ditolak') {
      className += ' status-ditolak'
    } else {
      className += ' status-menunggu'
    }

    return (
      <div>
        <span className={className}>{status}</span>

        {status === 'Ditolak' && item.catatan_admin && (
          <p className="catatan-penolakan">
            Alasan: {item.catatan_admin}
          </p>
        )}
      </div>
    )
  }

  // ================= AKSES DITOLAK =================

  if (!canManage) {
    return (
      <div className="manajemen-pembayaran">
        <div className="pembayaran-table-card">
          <h2>Akses Ditolak</h2>
          <p>
            Halaman Manajemen Pembayaran hanya dapat diakses oleh Admin dan Ustadzah.
          </p>
        </div>
      </div>
    )
  }

  // ================= TAMPILAN =================

  return (
    <div className="manajemen-pembayaran">
      <div className="pembayaran-header">
        <div>
          <h2>Manajemen Pembayaran</h2>
          <p>
            Pencatatan pembayaran tunai dan verifikasi oleh admin.
          </p>
        </div>

        <button
          className="btn-tambah-pembayaran"
          onClick={bukaTambah}
        >
          + Tambah Pembayaran
        </button>
      </div>

      {showForm && (
        <div className="form-pembayaran-card">
          <h3>{editId ? 'Edit Pembayaran' : 'Tambah Pembayaran'}</h3>

          <form onSubmit={handleSubmit}>
            <div className="form-pembayaran-grid">
              <div className="form-group">
                <label>Nama Santri</label>
                <select
                  name="santri_id"
                  value={form.santri_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">-- Pilih Santri --</option>

                  {santriList.map((santri) => (
                    <option key={santri.id} value={santri.id}>
                      {santri.nama_santri}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Jenis Pembayaran</label>
                <select
                  name="jenis_pembayaran"
                  value={form.jenis_pembayaran}
                  onChange={handleChange}
                  required
                >
                  <option value="Uang Makan">Uang Makan</option>
                  <option value="Syariah">Syariah</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div className="form-group">
                <label>Bulan</label>
                <select
                  name="bulan"
                  value={form.bulan}
                  onChange={handleChange}
                  required
                >
                  {namaBulan.map((bulan, index) => (
                    <option key={index} value={index + 1}>
                      {bulan}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Tahun</label>
                <input
                  type="number"
                  name="tahun"
                  value={form.tahun}
                  onChange={handleChange}
                  min="2020"
                  max="2100"
                  required
                />
              </div>

              <div className="form-group">
                <label>Nominal Pembayaran (Rp)</label>
                <input
                  type="number"
                  name="nominal"
                  value={form.nominal}
                  onChange={handleChange}
                  min="1"
                  placeholder="Masukkan nominal"
                  required
                />
              </div>

              <div className="form-group">
                <label>Tanggal Pembayaran</label>
                <input
                  type="date"
                  name="tanggal_bayar"
                  value={form.tanggal_bayar}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group form-group-full">
                <label>Keterangan</label>
                <textarea
                  name="keterangan"
                  value={form.keterangan}
                  onChange={handleChange}
                  placeholder="Contoh: Pembayaran tunai diterima oleh pengurus"
                  rows="3"
                />
              </div>
            </div>

            <div className="form-pembayaran-actions">
              <button type="submit" className="btn-simpan-pembayaran">
                {editId ? 'Simpan Perubahan' : 'Simpan Pembayaran'}
              </button>

              <button
                type="button"
                className="btn-batal-pembayaran"
                onClick={() => {
                  setShowForm(false)
                  setEditId(null)
                }}
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="pembayaran-table-card">
        <div className="pembayaran-table-header">
          <h3>Daftar Pembayaran</h3>
          <span>{pembayaranList.length} data</span>
        </div>

        {loading ? (
          <div className="pembayaran-loading">
            Memuat data pembayaran...
          </div>
        ) : (
          <div className="pembayaran-table-wrapper">
            <table className="pembayaran-table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Nama Santri</th>
                  <th>Jenis</th>
                  <th>Periode</th>
                  <th>Nominal</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {pembayaranList.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="pembayaran-empty">
                      Belum ada data pembayaran.
                    </td>
                  </tr>
                ) : (
                  pembayaranList.map((item) => (
                    <tr key={item.id}>
                      <td>
                        {item.tanggal_bayar
                          ? new Date(item.tanggal_bayar).toLocaleDateString('id-ID')
                          : '-'}
                      </td>

                      <td>{item.santri?.nama_santri || '-'}</td>

                      <td>{item.jenis_pembayaran || '-'}</td>

                      <td>
                        {namaBulan[Number(item.bulan) - 1] || item.bulan} {item.tahun}
                      </td>

                      <td className="nominal-pembayaran">
                        {formatRupiah(item.nominal)}
                      </td>

                      <td>{renderStatus(item)}</td>

                      <td>
                        <div className="aksi-pembayaran">
                          {isAdmin && getStatus(item) === 'Menunggu' && (
                            <>
                              <button
                                className="btn-setujui"
                                onClick={() => handleSetujui(item)}
                              >
                                Setujui
                              </button>

                              <button
                                className="btn-tolak"
                                onClick={() => handleTolak(item)}
                              >
                                Tolak
                              </button>
                            </>
                          )}

                          <button
                            className="btn-edit-pembayaran"
                            onClick={() => bukaEdit(item)}
                          >
                            Edit
                          </button>

                          {isAdmin && (
                            <button
                              className="btn-hapus-pembayaran"
                              onClick={() => handleHapus(item.id)}
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}