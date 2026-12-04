
import { useState, useEffect, useMemo } from 'react'
import { supabase } from '../lib/supabaseClient'
import ProfilSantriHeader from '../components/ProfilSantriHeader'
import './Hafalan.css'

const bulanIndonesia = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]

const getBulanKey = (tanggal) => {
  if (!tanggal) return ''
  return String(tanggal).slice(0, 7)
}

const formatBulan = (key) => {
  if (!key) return '-'
  const [tahun, bulan] = key.split('-')
  return `${bulanIndonesia[Number(bulan) - 1]} ${tahun}`
}

export default function Hafalan() {
  const [hafalanList, setHafalanList] = useState([])
  const [riwayatList, setRiwayatList] = useState([])
  const [santriList, setSantriList] = useState([])
  const [targetList, setTargetList] = useState([])
  const [loading, setLoading] = useState(true)

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [bulanTerpilih, setBulanTerpilih] = useState(
    new Date().toISOString().slice(0, 7)
  )

  const [formData, setFormData] = useState({
    santri_id: '',
    target_hafalan_id: '',
    capaian: '',
    status: 'Proses'
  })

  const userStr = localStorage.getItem('userLogin')
  const user = userStr ? JSON.parse(userStr) : null

  const isAdmin = user?.role === 'admin'
  const isUstadzah = user?.role === 'ustadzah'
  const canManageHafalan = isAdmin || isUstadzah

  useEffect(() => {
    fetchData()
  }, [])

  // ================= AMBIL DATA =================

  const fetchData = async () => {
    setLoading(true)

    let queryHafalan = supabase
      .from('progres_hafalan')
      .select(`
        *,
        santri (nama_santri),
        target_hafalan (nama_hafalan)
      `)
      .order('updated_at', { ascending: false })

    let queryRiwayat = supabase
      .from('riwayat_progres_hafalan')
      .select(`
        id,
        santri_id,
        target_hafalan_id,
        capaian,
        tanggal,
        target_hafalan (nama_hafalan),
        santri (nama_santri)
      `)
      .order('tanggal', { ascending: true })

    if (!canManageHafalan) {
      if (user?.santri_id) {
        queryHafalan = queryHafalan
          .eq('santri_id', user.santri_id)
          .eq('is_approved', true)

        queryRiwayat = queryRiwayat
          .eq('santri_id', user.santri_id)
      } else {
        setHafalanList([])
        setRiwayatList([])
        setLoading(false)
        return
      }
    }

    const [
      { data: dataHafalan, error: errorHafalan },
      { data: dataRiwayat, error: errorRiwayat }
    ] = await Promise.all([
      queryHafalan,
      queryRiwayat
    ])

    if (errorHafalan) {
      console.error('Gagal mengambil data hafalan:', errorHafalan.message)
      setHafalanList([])
    } else {
      setHafalanList(dataHafalan || [])
    }

    if (errorRiwayat) {
      console.error('Gagal mengambil riwayat hafalan:', errorRiwayat.message)
      setRiwayatList([])
    } else {
      setRiwayatList(dataRiwayat || [])
    }

    if (canManageHafalan) {
      const [
        { data: dataSantri, error: errorSantri },
        { data: dataTarget, error: errorTarget }
      ] = await Promise.all([
        supabase
          .from('santri')
          .select('id, nama_santri')
          .order('nama_santri'),

        supabase
          .from('target_hafalan')
          .select('id, nama_hafalan')
          .order('nama_hafalan')
      ])

      if (errorSantri) {
        console.error('Gagal mengambil data santri:', errorSantri.message)
      }

      if (errorTarget) {
        console.error('Gagal mengambil target hafalan:', errorTarget.message)
      }

      setSantriList(dataSantri || [])
      setTargetList(dataTarget || [])
    }

    setLoading(false)
  }

  // ================= FILTER BULAN =================

  const pilihanBulan = useMemo(() => {
    const bulanSet = new Set(
      riwayatList
        .map(item => getBulanKey(item.tanggal))
        .filter(Boolean)
    )

    bulanSet.add(bulanTerpilih)

    return Array.from(bulanSet).sort((a, b) => b.localeCompare(a))
  }, [riwayatList, bulanTerpilih])

  const riwayatBulan = useMemo(() => {
    return riwayatList.filter(
      item => getBulanKey(item.tanggal) === bulanTerpilih
    )
  }, [riwayatList, bulanTerpilih])

  // Ambil capaian terakhir per target pada bulan terpilih.
  // Capaian tidak dijumlahkan karena nilainya dapat bersifat kumulatif.
  const grafikData = useMemo(() => {
    const mapData = new Map()

    riwayatBulan.forEach(item => {
      const targetId = item.target_hafalan_id
      if (!targetId) return

      const namaTarget =
        item.target_hafalan?.nama_hafalan || 'Target Hafalan'

      const tanggal = item.tanggal || ''

      const existing = mapData.get(targetId)

      if (!existing || tanggal >= existing.tanggal) {
        mapData.set(targetId, {
          targetId,
          namaTarget,
          capaian: Number(item.capaian) || 0,
          tanggal
        })
      }
    })

    return Array.from(mapData.values()).sort(
      (a, b) => a.namaTarget.localeCompare(b.namaTarget)
    )
  }, [riwayatBulan])

  const capaianMaksimum = Math.max(
    ...grafikData.map(item => item.capaian),
    1
  )

  // ================= FORM =================

  const handleTambahBaru = () => {
    setEditingId(null)

    setFormData({
      santri_id: '',
      target_hafalan_id: '',
      capaian: '',
      status: 'Proses'
    })

    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleEdit = (item) => {
    if (!canManageHafalan) return

    setEditingId(item.id)

    setFormData({
      santri_id: item.santri_id || '',
      target_hafalan_id: item.target_hafalan_id || '',
      capaian: item.capaian || '',
      status: item.status || 'Proses'
    })

    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!canManageHafalan) return

    if (!formData.santri_id || !formData.target_hafalan_id) {
      alert('Pilih Santri dan Target Hafalan terlebih dahulu!')
      return
    }

    if (!String(formData.capaian).trim()) {
      alert('Capaian hafalan harus diisi!')
      return
    }

    if (!['Proses', 'Selesai'].includes(formData.status)) {
      alert('Status hafalan tidak valid!')
      return
    }

    const payload = {
      santri_id: formData.santri_id,
      target_hafalan_id: formData.target_hafalan_id,
      capaian: String(formData.capaian).trim(),
      status: formData.status,
      is_approved: isAdmin,
      updated_at: new Date().toISOString()
    }

    let error

    if (editingId) {
      const { error: updateError } = await supabase
        .from('progres_hafalan')
        .update(payload)
        .eq('id', editingId)

      error = updateError
    } else {
      const { error: insertError } = await supabase
        .from('progres_hafalan')
        .upsert(payload, {
          onConflict: 'santri_id,target_hafalan_id'
        })

      error = insertError
    }

    if (error) {
      console.error(error)
      alert(`Gagal menyimpan data: ${error.message}`)
      return
    }

    alert(
      isAdmin
        ? 'Data hafalan berhasil disimpan!'
        : 'Data berhasil disimpan dan menunggu persetujuan Admin.'
    )

    setShowForm(false)
    setEditingId(null)

    setFormData({
      santri_id: '',
      target_hafalan_id: '',
      capaian: '',
      status: 'Proses'
    })

    await fetchData()
  }

  // ================= PERSETUJUAN =================

  const handleApprove = async (id) => {
    if (!isAdmin) return

    if (!window.confirm('Setujui data hafalan ini?')) return

    const { error } = await supabase
      .from('progres_hafalan')
      .update({ is_approved: true })
      .eq('id', id)

    if (error) {
      alert(`Gagal menyetujui: ${error.message}`)
      return
    }

    alert('Data hafalan berhasil disetujui!')
    await fetchData()
  }

  const handleDelete = async (id, isReject = false) => {
    if (!isAdmin) return

    const pesan = isReject
      ? 'Tolak dan hapus data ini?'
      : 'Yakin ingin menghapus data hafalan ini?'

    if (!window.confirm(pesan)) return

    const { error } = await supabase
      .from('progres_hafalan')
      .delete()
      .eq('id', id)

    if (error) {
      alert(`Gagal menghapus: ${error.message}`)
      return
    }

    alert(isReject ? 'Data ditolak dan dihapus.' : 'Data berhasil dihapus.')
    await fetchData()
  }

  // ================= RINGKASAN =================

  const jumlahProses = hafalanList.filter(
    item => item.status === 'Proses'
  ).length

  const jumlahSelesai = hafalanList.filter(
    item => item.status === 'Selesai'
  ).length

  const jumlahPending = hafalanList.filter(
    item => !item.is_approved
  ).length

  // ================= TAMPILAN =================

  return (
    <div className="hafalan-page">
      {!canManageHafalan && <ProfilSantriHeader />}

      <header className="hafalan-header">
        <div className="hafalan-header-icon">📖</div>

        <div>
          <h1>Progres Hafalan Santri</h1>
          <p>Pantau perkembangan dan capaian hafalan santri.</p>
        </div>
      </header>

      {/* RINGKASAN */}

      <section className="hafalan-summary">
        <div className="hafalan-summary-card">
          <span className="summary-icon purple">📚</span>
          <div>
            <p>Total Progres</p>
            <h2>{hafalanList.length}</h2>
          </div>
        </div>

        <div className="hafalan-summary-card">
          <span className="summary-icon blue">⏳</span>
          <div>
            <p>Dalam Proses</p>
            <h2>{jumlahProses}</h2>
          </div>
        </div>

        <div className="hafalan-summary-card">
          <span className="summary-icon green">✓</span>
          <div>
            <p>Hafalan Selesai</p>
            <h2>{jumlahSelesai}</h2>
          </div>
        </div>

        {isAdmin && (
          <div className="hafalan-summary-card">
            <span className="summary-icon yellow">!</span>
            <div>
              <p>Menunggu Persetujuan</p>
              <h2>{jumlahPending}</h2>
            </div>
          </div>
        )}
      </section>

      {/* GRAFIK RIWAYAT */}

      {!canManageHafalan && (
        <section className="hafalan-chart-card">
          <div className="hafalan-section-heading">
            <div>
              <h2>Grafik Progres Hafalan</h2>
              <p>Perkembangan capaian hafalan berdasarkan riwayat bulanan.</p>
            </div>

            <select
              className="hafalan-month-select"
              value={bulanTerpilih}
              onChange={(e) => setBulanTerpilih(e.target.value)}
            >
              {pilihanBulan.map(bulan => (
                <option key={bulan} value={bulan}>
                  {formatBulan(bulan)}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="hafalan-empty">Memuat grafik...</div>
          ) : grafikData.length === 0 ? (
            <div className="hafalan-empty">
              Belum ada riwayat hafalan pada {formatBulan(bulanTerpilih)}.
            </div>
          ) : (
            <div className="hafalan-chart">
              {grafikData.map(item => {
                const lebar = Math.max(
                  (item.capaian / capaianMaksimum) * 100,
                  item.capaian > 0 ? 4 : 0
                )

                return (
                  <div className="hafalan-chart-row" key={item.targetId}>
                    <div className="hafalan-chart-label">
                      <strong>{item.namaTarget}</strong>
                      <span>{item.capaian} bagan</span>
                    </div>

                    <div className="hafalan-bar-track">
                      <div
                        className="hafalan-bar"
                        style={{ width: `${lebar}%` }}
                      />
                    </div>

                    <small className="hafalan-chart-date">
                      {item.tanggal}
                    </small>
                  </div>
                )
              })}
            </div>
          )}

          <div className="hafalan-chart-note">
            Grafik menampilkan capaian terakhir setiap target pada bulan yang
            dipilih. Alfiah ditampilkan dalam jumlah capaian, bukan persentase,
            karena jumlah targetnya fleksibel.
          </div>
        </section>
      )}

      {/* BAGIAN DATA */}

      <section className="hafalan-data-heading">
        <div>
          <h2>Data Hafalan</h2>
          <p>Daftar perkembangan hafalan santri.</p>
        </div>

        {canManageHafalan && (
          <button
            type="button"
            className={showForm ? 'hafalan-button danger' : 'hafalan-button'}
            onClick={() => {
              if (showForm) {
                setShowForm(false)
                setEditingId(null)
              } else {
                handleTambahBaru()
              }
            }}
          >
            {showForm ? 'Tutup Form' : '+ Input Hafalan'}
          </button>
        )}
      </section>

      {/* FORM */}

      {canManageHafalan && showForm && (
        <section className="hafalan-form-card">
          <h2>{editingId ? 'Edit Data Hafalan' : 'Form Input Progres Hafalan'}</h2>

          {isUstadzah && (
            <div className="hafalan-alert">
              Data yang diinput atau diedit akan menunggu persetujuan Admin.
            </div>
          )}

          <form className="hafalan-form" onSubmit={handleSubmit}>
            <div className="hafalan-form-field">
              <label>Nama Santri</label>
              <select
                required
                value={formData.santri_id}
                onChange={e => setFormData({
                  ...formData,
                  santri_id: e.target.value
                })}
              >
                <option value="">-- Pilih Santri --</option>
                {santriList.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.nama_santri}
                  </option>
                ))}
              </select>
            </div>

            <div className="hafalan-form-field">
              <label>Target Hafalan</label>
              <select
                required
                value={formData.target_hafalan_id}
                onChange={e => setFormData({
                  ...formData,
                  target_hafalan_id: e.target.value
                })}
              >
                <option value="">-- Pilih Target --</option>
                {targetList.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.nama_hafalan}
                  </option>
                ))}
              </select>
            </div>

            <div className="hafalan-form-field">
              <label>Capaian Hafalan</label>
              <input
                type="number"
                min="0"
                required
                value={formData.capaian}
                onChange={e => setFormData({
                  ...formData,
                  capaian: e.target.value
                })}
                placeholder="Contoh: 18"
              />
            </div>

            <div className="hafalan-form-field">
              <label>Status Hafalan</label>
              <select
                required
                value={formData.status}
                onChange={e => setFormData({
                  ...formData,
                  status: e.target.value
                })}
              >
                <option value="Proses">Proses</option>
                <option value="Selesai">Selesai</option>
              </select>
            </div>

            <button type="submit" className="hafalan-button">
              {editingId ? 'Update Data' : 'Simpan Data'}
            </button>
          </form>
        </section>
      )}

      {/* TABEL */}

      <section className="hafalan-table-card">
        <div className="hafalan-table-heading">
          <h2>Rincian Progres Hafalan</h2>
          <p>Informasi capaian dan status hafalan santri.</p>
        </div>

        {loading ? (
          <div className="hafalan-empty">Memuat data hafalan...</div>
        ) : (
          <div className="hafalan-table-wrapper">
            <table className="hafalan-table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nama Santri</th>
                  <th>Target Hafalan</th>
                  <th>Capaian</th>
                  <th>Status</th>
                  {isAdmin && <th>Persetujuan</th>}
                  {canManageHafalan && <th className="no-print">Aksi</th>}
                </tr>
              </thead>

              <tbody>
                {hafalanList.length === 0 ? (
                  <tr>
                    <td
                      colSpan={isAdmin ? 7 : canManageHafalan ? 6 : 5}
                      className="hafalan-empty"
                    >
                      Belum ada data progres hafalan.
                    </td>
                  </tr>
                ) : (
                  hafalanList.map((item, index) => (
                    <tr key={item.id}>
                      <td>{index + 1}</td>
                      <td className="hafalan-name">
                        {item.santri?.nama_santri || 'Santri Terhapus'}
                      </td>
                      <td>{item.target_hafalan?.nama_hafalan || '-'}</td>
                      <td>{item.capaian || '-'}</td>
                      <td>
                        <span className={`hafalan-status ${
                          item.status === 'Selesai' ? 'status-done' : 'status-process'
                        }`}>
                          {item.status}
                        </span>
                      </td>

                      {isAdmin && (
                        <td>
                          <span className={`hafalan-status ${
                            item.is_approved ? 'status-done' : 'status-pending'
                          }`}>
                            {item.is_approved ? 'Disetujui' : 'Pending'}
                          </span>
                        </td>
                      )}

                      {canManageHafalan && (
                        <td className="no-print hafalan-actions">
                          {isAdmin && !item.is_approved && (
                            <>
                              <button
                                type="button"
                                className="hafalan-action approve"
                                onClick={() => handleApprove(item.id)}
                              >
                                Setujui
                              </button>

                              <button
                                type="button"
                                className="hafalan-action reject"
                                onClick={() => handleDelete(item.id, true)}
                              >
                                Tolak
                              </button>
                            </>
                          )}

                          <button
                            type="button"
                            className="hafalan-action edit"
                            onClick={() => handleEdit(item)}
                          >
                            Edit
                          </button>

                          {isAdmin && (
                            <button
                              type="button"
                              className="hafalan-action reject"
                              onClick={() => handleDelete(item.id)}
                            >
                              Hapus
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
