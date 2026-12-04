import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import ProfilSantriHeader from '../components/ProfilSantriHeader'

export default function Absensi() {
  const [absensiList, setAbsensiList] = useState([])
  const [santriList, setSantriList] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [formData, setFormData] = useState({
    santri_id: '',
    tanggal: new Date().toISOString().split('T')[0],
    status: 'Hadir'
  })

  const userStr = localStorage.getItem('userLogin')
  const user = userStr ? JSON.parse(userStr) : null

  const isAdmin = user?.role === 'admin'
  const isUstadzah = user?.role === 'ustadzah'
  const canManageAbsensi = isAdmin || isUstadzah

  // ================= AMBIL DATA =================

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)

    let query = supabase
      .from('absensi_diniyah')
      .select('*, santri (nama_santri)')
      .order('tanggal', { ascending: false })

    // Santri/wali hanya melihat absensi miliknya yang disetujui
    if (!canManageAbsensi && user?.santri_id) {
      query = query
        .eq('santri_id', user.santri_id)
        .eq('is_approved', true)
    } else if (!canManageAbsensi) {
      setAbsensiList([])
      setLoading(false)
      return
    }

    const { data: dataAbsensi, error } = await query

    if (error) {
      console.error('Gagal mengambil data absensi:', error.message)
      setAbsensiList([])
    } else if (dataAbsensi) {
      setAbsensiList(dataAbsensi)
    }

    // Admin dan ustadzah dapat mengambil daftar santri
    if (canManageAbsensi) {
      const { data: dataSantri, error: errorSantri } = await supabase
        .from('santri')
        .select('id, nama_santri')
        .order('nama_santri')

      if (errorSantri) {
        console.error('Gagal mengambil data santri:', errorSantri.message)
      }

      if (dataSantri) setSantriList(dataSantri)
    }

    setLoading(false)
  }

  // ================= TAMBAH DATA =================

  const handleTambahBaru = () => {
    if (!canManageAbsensi) return

    setEditingId(null)

    setFormData({
      santri_id: '',
      tanggal: new Date().toISOString().split('T')[0],
      status: 'Hadir'
    })

    setShowForm(!showForm)
  }

  // ================= EDIT DATA =================

  const handleEdit = (item) => {
    if (!canManageAbsensi) return

    setEditingId(item.id)

    setFormData({
      santri_id: item.santri_id || '',
      tanggal: item.tanggal || new Date().toISOString().split('T')[0],
      status: item.status || 'Hadir'
    })

    setShowForm(true)
    window.scrollTo(0, 0)
  }

  // ================= SETUJUI DATA =================

  const handleApprove = async (id) => {
    if (!isAdmin) return

    if (!window.confirm(
      'Setujui data absensi ini agar tayang di akun santri?'
    )) return

    const { error } = await supabase
      .from('absensi_diniyah')
      .update({ is_approved: true })
      .eq('id', id)

    if (error) {
      alert(`Gagal menyetujui absensi: ${error.message}`)
      return
    }

    alert('Data absensi berhasil disetujui!')
    fetchData()
  }

  // ================= TOLAK / HAPUS DATA =================

  const handleDelete = async (id, isReject = false) => {
    if (!isAdmin) return

    const confirmMsg = isReject
      ? 'Tolak dan hapus data ini? Ustadzah harus input ulang.'
      : 'Yakin ingin menghapus data absensi ini?'

    if (!window.confirm(confirmMsg)) return

    const { error } = await supabase
      .from('absensi_diniyah')
      .delete()
      .eq('id', id)

    if (error) {
      alert(`Gagal menghapus absensi: ${error.message}`)
      return
    }

    alert(
      isReject
        ? 'Data absensi berhasil ditolak dan dihapus.'
        : 'Data absensi berhasil dihapus.'
    )

    fetchData()
  }

  // ================= SIMPAN DATA =================

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!canManageAbsensi) return

    if (!formData.santri_id) {
      alert('Pilih Santri terlebih dahulu!')
      return
    }

    if (!formData.tanggal) {
      alert('Pilih tanggal absensi terlebih dahulu!')
      return
    }

    if (!['Hadir', 'Sakit', 'Izin', 'Alpa'].includes(formData.status)) {
      alert('Status kehadiran tidak valid!')
      return
    }

    // Admin langsung disetujui.
    // Ustadzah input/edit data dengan status Pending.
    const payload = {
      santri_id: formData.santri_id,
      tanggal: formData.tanggal,
      status: formData.status,
      is_approved: isAdmin
    }

    let error

    if (editingId) {
      const { error: err } = await supabase
        .from('absensi_diniyah')
        .update({
          ...payload,
          updated_at: new Date().toISOString()
        })
        .eq('id', editingId)

      error = err
    } else {
      const { error: err } = await supabase
        .from('absensi_diniyah')
        .insert([payload])

      error = err
    }

    if (error) {
      alert(`Gagal menyimpan absensi: ${error.message}`)
    } else {
      alert(
        isAdmin
          ? 'Data absensi berhasil disimpan!'
          : 'Data absensi berhasil disimpan dan menunggu persetujuan Admin.'
      )

      setShowForm(false)
      setEditingId(null)
      fetchData()
    }
  }

  // ================= WARNA STATUS =================

  const getStatusColor = (status) => {
    switch (status) {
      case 'Hadir':
        return { bg: '#dcfce7', text: '#15803d' }
      case 'Sakit':
        return { bg: '#fef3c7', text: '#92400e' }
      case 'Izin':
        return { bg: '#dbeafe', text: '#1d4ed8' }
      case 'Alpa':
        return { bg: '#fee2e2', text: '#b91c1c' }
      default:
        return { bg: '#f1f5f9', text: '#475569' }
    }
  }

  // ================= RINGKASAN =================

  const totalHadir = absensiList.filter(a => a.status === 'Hadir').length
  const totalSakit = absensiList.filter(a => a.status === 'Sakit').length
  const totalIzin = absensiList.filter(a => a.status === 'Izin').length
  const totalAlpa = absensiList.filter(a => a.status === 'Alpa').length

  const totalPending = absensiList.filter(
    a => !a.is_approved
  ).length

  // ================= STYLE =================

  const cardStyle = {
    backgroundColor: '#ffffff',
    borderRadius: '14px',
    padding: '20px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)'
  }

  const inputStyle = {
    width: '100%',
    padding: '11px 12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
    backgroundColor: '#ffffff'
  }

  const buttonStyle = {
    padding: '10px 16px',
    border: 'none',
    borderRadius: '8px',
    color: '#ffffff',
    fontWeight: '600',
    cursor: 'pointer',
    fontSize: '13px'
  }

  // ================= TAMPILAN =================

  return (
    <div style={{ padding: '4px', color: '#1e293b' }}>

      {!canManageAbsensi && <ProfilSantriHeader />}

      {/* HEADER */}

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
        marginBottom: '24px'
      }}>
        <div>
          <h1 style={{
            fontSize: '25px',
            fontWeight: '700',
            margin: '0 0 6px',
            color: '#1e293b'
          }}>
            Absensi Diniyah
          </h1>

          <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>
            Informasi kehadiran santri dalam kegiatan Diniyah.
          </p>
        </div>

        {canManageAbsensi && (
          <button
            type="button"
            onClick={handleTambahBaru}
            style={{
              ...buttonStyle,
              backgroundColor: showForm ? '#64748b' : '#15803d',
              padding: '11px 18px'
            }}
          >
            {showForm ? '✕ Tutup Form' : '+ Input Absensi'}
          </button>
        )}
      </div>

      {/* RINGKASAN */}

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
        gap: '14px',
        marginBottom: '22px'
      }}>
        {[
          {
            label: 'Total Kehadiran',
            value: absensiList.length,
            color: '#2563eb',
            icon: '📋'
          },
          {
            label: 'Hadir',
            value: totalHadir,
            color: '#15803d',
            icon: '✓'
          },
          {
            label: 'Sakit',
            value: totalSakit,
            color: '#d97706',
            icon: '✚'
          },
          {
            label: 'Izin',
            value: totalIzin,
            color: '#2563eb',
            icon: '📝'
          },
          {
            label: 'Alpa',
            value: totalAlpa,
            color: '#dc2626',
            icon: '!'
          },
          ...(isAdmin ? [{
            label: 'Menunggu Persetujuan',
            value: totalPending,
            color: '#b45309',
            icon: '⏳'
          }] : [])
        ].map((item, index) => (
          <div key={index} style={cardStyle}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '12px'
            }}>
              <span style={{
                fontSize: '13px',
                color: '#64748b',
                fontWeight: '500'
              }}>
                {item.label}
              </span>

              <span style={{ fontSize: '19px' }}>
                {item.icon}
              </span>
            </div>

            <div style={{
              fontSize: '27px',
              fontWeight: '700',
              color: item.color
            }}>
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* FORM INPUT */}

      {canManageAbsensi && showForm && (
        <div style={{
          ...cardStyle,
          marginBottom: '22px',
          borderTop: '4px solid #15803d'
        }}>
          <h3 style={{ margin: '0 0 6px', fontSize: '18px' }}>
            {editingId ? 'Edit Data Absensi' : 'Form Input Kehadiran'}
          </h3>

          <p style={{
            margin: '0 0 18px',
            color: '#64748b',
            fontSize: '13px'
          }}>
            Masukkan informasi kehadiran santri dengan benar.
          </p>

          {isUstadzah && (
            <div style={{
              backgroundColor: '#fffbeb',
              border: '1px solid #fde68a',
              color: '#92400e',
              padding: '11px 13px',
              borderRadius: '8px',
              fontSize: '13px',
              marginBottom: '18px'
            }}>
              Data yang Anda input atau edit akan berstatus Pending
              dan harus disetujui Admin.
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px'
            }}>

              {/* NAMA SANTRI */}

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: '600',
                  marginBottom: '7px'
                }}>
                  Nama Santri
                </label>

                <select
                  required
                  value={formData.santri_id}
                  onChange={(e) => setFormData({
                    ...formData,
                    santri_id: e.target.value
                  })}
                  style={inputStyle}
                >
                  <option value="">-- Pilih Santri --</option>

                  {santriList.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.nama_santri}
                    </option>
                  ))}
                </select>
              </div>

              {/* TANGGAL */}

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: '600',
                  marginBottom: '7px'
                }}>
                  Tanggal
                </label>

                <input
                  type="date"
                  required
                  value={formData.tanggal}
                  onChange={(e) => setFormData({
                    ...formData,
                    tanggal: e.target.value
                  })}
                  style={inputStyle}
                />
              </div>

              {/* STATUS */}

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: '600',
                  marginBottom: '7px'
                }}>
                  Status Kehadiran
                </label>

                <select
                  required
                  value={formData.status}
                  onChange={(e) => setFormData({
                    ...formData,
                    status: e.target.value
                  })}
                  style={inputStyle}
                >
                  <option value="Hadir">Hadir</option>
                  <option value="Sakit">Sakit</option>
                  <option value="Izin">Izin</option>
                  <option value="Alpa">Alpa</option>
                </select>
              </div>

            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '10px',
              marginTop: '20px'
            }}>
              <button
                type="submit"
                style={{
                  ...buttonStyle,
                  backgroundColor: '#15803d',
                  padding: '11px 22px'
                }}
              >
                {editingId ? 'Update Absensi' : 'Simpan Absensi'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TABEL DATA */}

      <div style={{
        ...cardStyle,
        padding: 0,
        overflow: 'hidden'
      }}>
        <div style={{
          padding: '18px 20px',
          borderBottom: '1px solid #e2e8f0'
        }}>
          <h3 style={{ margin: 0, fontSize: '16px' }}>
            Riwayat Kehadiran
          </h3>

          <p style={{
            margin: '5px 0 0',
            color: '#64748b',
            fontSize: '12px'
          }}>
            Daftar catatan kehadiran Diniyah santri.
          </p>
        </div>

        {loading ? (
          <div style={{
            padding: '40px',
            textAlign: 'center',
            color: '#64748b'
          }}>
            Memuat data...
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              minWidth: '650px',
              borderCollapse: 'collapse',
              textAlign: 'left'
            }}>
              <thead style={{ backgroundColor: '#f8fafc' }}>
                <tr>
                  {[
                    'No.',
                    'Tanggal',
                    'Nama Santri',
                    'Status',
                    ...(isAdmin ? ['Persetujuan'] : []),
                    ...(canManageAbsensi ? ['Aksi'] : [])
                  ].map((heading, index) => (
                    <th key={index} style={{
                      padding: '14px 16px',
                      fontSize: '12px',
                      color: '#64748b',
                      fontWeight: '700',
                      borderBottom: '1px solid #e2e8f0',
                      whiteSpace: 'nowrap'
                    }}>
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {absensiList.length === 0 ? (
                  <tr>
                    <td
                      colSpan={
                        isAdmin ? 6 : canManageAbsensi ? 5 : 4
                      }
                      style={{
                        padding: '35px 15px',
                        textAlign: 'center',
                        color: '#94a3b8',
                        fontSize: '14px'
                      }}
                    >
                      Belum ada data absensi.
                    </td>
                  </tr>
                ) : (
                  absensiList.map((item, index) => {
                    const color = getStatusColor(item.status)

                    return (
                      <tr key={item.id} style={{
                        borderBottom: '1px solid #f1f5f9'
                      }}>
                        <td style={{
                          padding: '14px 16px',
                          fontSize: '13px'
                        }}>
                          {index + 1}
                        </td>

                        <td style={{
                          padding: '14px 16px',
                          fontSize: '13px',
                          fontWeight: '600',
                          whiteSpace: 'nowrap'
                        }}>
                          {item.tanggal}
                        </td>

                        <td style={{
                          padding: '14px 16px',
                          fontSize: '13px'
                        }}>
                          {item.santri?.nama_santri || 'Santri Terhapus'}
                        </td>

                        <td style={{ padding: '14px 16px' }}>
                          <span style={{
                            backgroundColor: color.bg,
                            color: color.text,
                            padding: '6px 11px',
                            borderRadius: '20px',
                            fontWeight: '700',
                            fontSize: '11px',
                            whiteSpace: 'nowrap'
                          }}>
                            {item.status}
                          </span>
                        </td>

                        {/* PERSETUJUAN ADMIN */}

                        {isAdmin && (
                          <td style={{ padding: '14px 16px' }}>
                            <span style={{
                              backgroundColor: item.is_approved
                                ? '#dcfce7'
                                : '#fef3c7',
                              color: item.is_approved
                                ? '#166534'
                                : '#92400e',
                              padding: '6px 10px',
                              borderRadius: '20px',
                              fontWeight: '600',
                              fontSize: '11px',
                              whiteSpace: 'nowrap'
                            }}>
                              {item.is_approved
                                ? 'Disetujui'
                                : 'Pending'}
                            </span>
                          </td>
                        )}

                        {/* AKSI */}

                        {canManageAbsensi && (
                          <td style={{ padding: '14px 16px' }}>
                            <div style={{
                              display: 'flex',
                              gap: '6px',
                              alignItems: 'center',
                              flexWrap: 'wrap'
                            }}>

                              {/* ADMIN: SETUJUI DAN TOLAK */}

                              {isAdmin && !item.is_approved && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleApprove(item.id)}
                                    style={{
                                      ...buttonStyle,
                                      backgroundColor: '#15803d',
                                      padding: '7px 10px',
                                      fontSize: '11px'
                                    }}
                                  >
                                    ✓ Setujui
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => handleDelete(item.id, true)}
                                    style={{
                                      ...buttonStyle,
                                      backgroundColor: '#dc2626',
                                      padding: '7px 10px',
                                      fontSize: '11px'
                                    }}
                                  >
                                    ✕ Tolak
                                  </button>
                                </>
                              )}

                              {/* ADMIN DAN USTADZAH: EDIT */}

                              <button
                                type="button"
                                onClick={() => handleEdit(item)}
                                style={{
                                  ...buttonStyle,
                                  backgroundColor: '#d97706',
                                  padding: '7px 10px',
                                  fontSize: '11px'
                                }}
                              >
                                Edit
                              </button>

                              {/* ADMIN SAJA: HAPUS */}

                              {isAdmin && (
                                <button
                                  type="button"
                                  onClick={() => handleDelete(item.id)}
                                  style={{
                                    ...buttonStyle,
                                    backgroundColor: '#dc2626',
                                    padding: '7px 11px',
                                    fontSize: '11px'
                                  }}
                                >
                                  Hapus
                                </button>
                              )}

                            </div>
                          </td>
                        )}

                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  )
}
