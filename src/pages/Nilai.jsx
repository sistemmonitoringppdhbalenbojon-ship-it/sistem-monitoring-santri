
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

// ================= IKON =================

const IkonBuku = ({ color = 'currentColor' }) => (
  <svg
    width="28"
    height="28"
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
    <path d="M8 7h8M8 11h8" />
  </svg>
)

const IkonKembali = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
)

const IkonPrint = () => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="6 9 6 2 18 2 18 9" />
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <rect x="6" y="14" width="12" height="8" />
  </svg>
)

// ================= KOMPONEN NILAI =================

export default function Nilai() {
  const [nilaiList, setNilaiList] = useState([])
  const [santriList, setSantriList] = useState([])
  const [mapelList, setMapelList] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [selectedJenis, setSelectedJenis] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [formData, setFormData] = useState({
    santri_id: '',
    mata_pelajaran_id: '',
    jenis: 'UTS',
    nilai: '',
    semester: 'Ganjil',
    tahun_ajaran: '2025/2026'
  })

  const userStr = localStorage.getItem('userLogin')
  const user = userStr ? JSON.parse(userStr) : null

  // ================= HAK AKSES =================

  // Admin dan ustadzah dapat mengelola nilai
  const isPengelola =
    user?.role === 'admin' || user?.role === 'ustadzah'

  // Hanya admin yang boleh menyetujui, menolak, dan menghapus
  const isAdmin = user?.role === 'admin'

  // ================= AMBIL DATA =================

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)

    let query = supabase
      .from('nilai')
      .select(`
        *,
        santri (nama_santri),
        mata_pelajaran (nama_mapel)
      `)
      .order('created_at', { ascending: false })

    // Santri/wali hanya melihat nilai miliknya yang sudah disetujui
    if (!isPengelola && user?.santri_id) {
      query = query
        .eq('santri_id', user.santri_id)
        .eq('is_approved', true)
    } else if (!isPengelola && !user?.santri_id) {
      setNilaiList([])
      setLoading(false)
      return
    }

    const { data: dataNilai, error: errorNilai } = await query

    if (errorNilai) {
      console.error('Gagal mengambil nilai:', errorNilai.message)
      setNilaiList([])
    } else {
      setNilaiList(dataNilai || [])
    }

    // Data dropdown untuk admin dan ustadzah
    if (isPengelola) {
      const { data: dataSantri, error: errorSantri } = await supabase
        .from('santri')
        .select('id, nama_santri')
        .order('nama_santri')

      const { data: dataMapel, error: errorMapel } = await supabase
        .from('mata_pelajaran')
        .select('id, nama_mapel')
        .order('nama_mapel')

      if (errorSantri) {
        console.error('Gagal mengambil santri:', errorSantri.message)
      }

      if (errorMapel) {
        console.error('Gagal mengambil mata pelajaran:', errorMapel.message)
      }

      setSantriList(dataSantri || [])
      setMapelList(dataMapel || [])
    }

    setLoading(false)
  }

  // ================= TAMBAH NILAI =================

  const handleTambahBaru = () => {
    setEditingId(null)

    setFormData({
      santri_id: '',
      mata_pelajaran_id: '',
      jenis: selectedJenis || 'UTS',
      nilai: '',
      semester: 'Ganjil',
      tahun_ajaran: '2025/2026'
    })

    setShowForm(true)

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // ================= EDIT NILAI =================

  const handleEdit = (item) => {
    setEditingId(item.id)

    setFormData({
      santri_id: item.santri_id || '',
      mata_pelajaran_id: item.mata_pelajaran_id || '',
      jenis: item.jenis || selectedJenis || 'UTS',
      nilai: item.nilai ?? '',
      semester: item.semester || 'Ganjil',
      tahun_ajaran: item.tahun_ajaran || '2025/2026'
    })

    setShowForm(true)

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // ================= SETUJUI NILAI =================

  const handleApprove = async (id) => {
    if (!isAdmin) {
      alert('Hanya Admin yang dapat menyetujui nilai!')
      return
    }

    if (!window.confirm(
      'Setujui data nilai ini agar dapat ditampilkan pada akun santri?'
    )) {
      return
    }

    const { error } = await supabase
      .from('nilai')
      .update({ is_approved: true })
      .eq('id', id)

    if (error) {
      alert(`Gagal menyetujui nilai: ${error.message}`)
      return
    }

    alert('Nilai berhasil disetujui!')

    fetchData()
  }

  // ================= TOLAK / HAPUS NILAI =================

  const handleDelete = async (id, isReject = false) => {
    if (!isAdmin) {
      alert('Hanya Admin yang dapat menolak atau menghapus nilai!')
      return
    }

    const confirmMsg = isReject
      ? 'Tolak dan hapus data nilai ini? Ustadzah harus menginput ulang.'
      : 'Yakin ingin menghapus nilai ini?'

    if (!window.confirm(confirmMsg)) {
      return
    }

    const { error } = await supabase
      .from('nilai')
      .delete()
      .eq('id', id)

    if (error) {
      alert(`Gagal menghapus nilai: ${error.message}`)
      return
    }

    alert(
      isReject
        ? 'Data nilai berhasil ditolak dan dihapus.'
        : 'Data nilai berhasil dihapus.'
    )

    fetchData()
  }

  // ================= SIMPAN NILAI =================

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!isPengelola) {
      alert('Anda tidak memiliki akses untuk mengelola nilai!')
      return
    }

    if (!formData.santri_id || !formData.mata_pelajaran_id) {
      alert('Pilih Santri dan Mata Pelajaran terlebih dahulu!')
      return
    }

    const nilaiAngka = Number(formData.nilai)

    if (
      formData.nilai === '' ||
      Number.isNaN(nilaiAngka) ||
      nilaiAngka < 0 ||
      nilaiAngka > 100
    ) {
      alert('Nilai harus berupa angka antara 0 sampai 100.')
      return
    }

    if (!formData.tahun_ajaran.trim()) {
      alert('Tahun ajaran wajib diisi!')
      return
    }

    setSaving(true)

    const payload = {
      santri_id: formData.santri_id,
      mata_pelajaran_id: formData.mata_pelajaran_id,
      jenis: selectedJenis || formData.jenis,
      nilai: nilaiAngka,
      semester: formData.semester,
      tahun_ajaran: formData.tahun_ajaran.trim(),

      // Admin otomatis disetujui, ustadzah pending
      is_approved: isAdmin
    }

    let error

    if (editingId) {
      const { error: updateError } = await supabase
        .from('nilai')
        .update(payload)
        .eq('id', editingId)

      error = updateError
    } else {
      const { error: insertError } = await supabase
        .from('nilai')
        .insert([payload])

      error = insertError
    }

    setSaving(false)

    if (error) {
      alert(`Gagal menyimpan nilai: ${error.message}`)
      return
    }

    alert(
      isAdmin
        ? 'Data nilai berhasil disimpan dan disetujui!'
        : 'Data nilai berhasil disimpan. Menunggu persetujuan Admin.'
    )

    setShowForm(false)
    setEditingId(null)

    fetchData()
  }

  // ================= JENIS UJIAN =================

  const jenisUjian = ['UTS', 'UAS']

  const currentNilai = nilaiList.filter(
    item => item.jenis === selectedJenis
  )

  // ================= TAMPILAN FOLDER UTS/UAS =================

  if (!selectedJenis) {
    return (
      <div style={{ padding: '5px' }}>

        <div style={{ marginBottom: '30px' }}>
          <h1 style={{
            color: '#1e293b',
            fontSize: '28px',
            fontWeight: '700',
            margin: '0 0 8px 0'
          }}>
            Nilai Akademik
          </h1>

          <p style={{
            color: '#64748b',
            fontSize: '14px',
            margin: 0
          }}>
            Pantau hasil belajar dan perkembangan akademik santri.
          </p>
        </div>

        {loading ? (
          <div style={loadingStyle}>
            Memuat data nilai...
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '22px'
          }}>

            {jenisUjian.map(jenis => {
              const count = nilaiList.filter(
                n => n.jenis === jenis
              ).length

              const isUTS = jenis === 'UTS'

              const warna = isUTS
                ? {
                    bg: '#eff6ff',
                    icon: '#2563eb',
                    accent: '#3b82f6',
                    text: '#1d4ed8'
                  }
                : {
                    bg: '#f5f3ff',
                    icon: '#7c3aed',
                    accent: '#8b5cf6',
                    text: '#6d28d9'
                  }

              return (
                <div
                  key={jenis}
                  onClick={() => setSelectedJenis(jenis)}
                  style={{
                    backgroundColor: '#ffffff',
                    padding: '25px',
                    borderRadius: '16px',
                    border: '1px solid #e2e8f0',
                    borderLeft: `5px solid ${warna.accent}`,
                    cursor: 'pointer',
                    boxShadow: '0 3px 10px rgba(15,23,42,0.04)',
                    transition: 'all 0.25s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-5px)'
                    e.currentTarget.style.boxShadow =
                      '0 12px 25px rgba(15,23,42,0.10)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow =
                      '0 3px 10px rgba(15,23,42,0.04)'
                  }}
                >

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '22px'
                  }}>
                    <div style={{
                      width: '52px',
                      height: '52px',
                      borderRadius: '14px',
                      backgroundColor: warna.bg,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <IkonBuku color={warna.icon} />
                    </div>

                    <span style={{
                      backgroundColor: warna.bg,
                      color: warna.text,
                      padding: '6px 12px',
                      borderRadius: '20px',
                      fontSize: '11px',
                      fontWeight: '700'
                    }}>
                      AKADEMIK
                    </span>
                  </div>

                  <h3 style={{
                    margin: '0 0 7px 0',
                    color: '#1e293b',
                    fontSize: '19px',
                    fontWeight: '700'
                  }}>
                    Nilai {jenis}
                  </h3>

                  <p style={{
                    margin: '0 0 20px 0',
                    color: '#64748b',
                    fontSize: '13px'
                  }}>
                    Rincian hasil ujian {jenis}
                  </p>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: '15px',
                    borderTop: '1px solid #f1f5f9'
                  }}>
                    <div>
                      <span style={{
                        fontSize: '25px',
                        fontWeight: '700',
                        color: warna.text
                      }}>
                        {count}
                      </span>

                      <span style={{
                        color: '#64748b',
                        fontSize: '12px',
                        marginLeft: '6px'
                      }}>
                        Data Nilai
                      </span>
                    </div>

                    <span style={{
                      color: warna.text,
                      fontSize: '13px',
                      fontWeight: '600'
                    }}>
                      Lihat Detail →
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  // ================= TAMPILAN TABEL NILAI =================

  return (
    <div style={{ padding: '5px' }}>

      <div style={{ marginBottom: '25px' }}>
        <h1 style={{
          color: '#1e293b',
          fontSize: '27px',
          fontWeight: '700',
          margin: '0 0 7px 0'
        }}>
          Nilai {selectedJenis}
        </h1>

        <p style={{
          color: '#64748b',
          fontSize: '14px',
          margin: 0
        }}>
          Rincian hasil belajar santri pada ujian {selectedJenis}.
        </p>
      </div>

      {/* TOOLBAR */}

      <div
        className="no-print"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '20px',
          paddingBottom: '15px',
          borderBottom: '1px solid #e2e8f0'
        }}
      >

        <button
          onClick={() => {
            setSelectedJenis(null)
            setShowForm(false)
            setEditingId(null)
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
            padding: '10px 16px',
            backgroundColor: '#f1f5f9',
            border: '1px solid #e2e8f0',
            borderRadius: '9px',
            cursor: 'pointer',
            fontWeight: '600',
            color: '#475569'
          }}
        >
          <IkonKembali />
          Kembali
        </button>

        <div style={{
          display: 'flex',
          gap: '10px',
          flexWrap: 'wrap'
        }}>

          <button
            onClick={() => window.print()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 17px',
              backgroundColor: '#0f766e',
              color: 'white',
              border: 'none',
              borderRadius: '9px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            <IkonPrint />
            Cetak / PDF
          </button>

          {isPengelola && (
            <button
              onClick={() => {
                if (showForm) {
                  setShowForm(false)
                  setEditingId(null)
                } else {
                  handleTambahBaru()
                }
              }}
              style={{
                padding: '10px 17px',
                backgroundColor: showForm ? '#ef4444' : '#2563eb',
                color: 'white',
                border: 'none',
                borderRadius: '9px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              {showForm ? 'Tutup Form' : '+ Input Nilai'}
            </button>
          )}
        </div>
      </div>

      {/* FORM INPUT NILAI */}

      {isPengelola && showForm && (
        <div
          className="no-print"
          style={{
            backgroundColor: 'white',
            padding: '24px',
            borderRadius: '14px',
            marginBottom: '22px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 3px 10px rgba(15,23,42,0.04)'
          }}
        >

          <h3 style={{
            marginTop: 0,
            color: '#1e293b',
            fontSize: '19px'
          }}>
            {editingId
              ? `Edit Nilai ${selectedJenis}`
              : `Form Input Nilai ${selectedJenis}`}
          </h3>

          {!isAdmin && (
            <p style={{
              color: '#d97706',
              fontSize: '13px',
              backgroundColor: '#fffbeb',
              padding: '10px',
              borderRadius: '8px'
            }}>
              *Data yang Anda input akan berstatus Pending
              dan harus disetujui Admin.
            </p>
          )}

          <form
            onSubmit={handleSubmit}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '17px'
            }}
          >

            {/* NAMA SANTRI */}

            <div>
              <label style={labelStyle}>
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

            {/* MATA PELAJARAN */}

            <div>
              <label style={labelStyle}>
                Mata Pelajaran
              </label>

              <select
                required
                value={formData.mata_pelajaran_id}
                onChange={(e) => setFormData({
                  ...formData,
                  mata_pelajaran_id: e.target.value
                })}
                style={inputStyle}
              >
                <option value="">-- Pilih Mapel --</option>

                {mapelList.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.nama_mapel}
                  </option>
                ))}
              </select>
            </div>

            {/* NILAI */}

            <div>
              <label style={labelStyle}>
                Nilai (Angka)
              </label>

              <input
                type="number"
                required
                min="0"
                max="100"
                step="any"
                value={formData.nilai}
                onChange={(e) => setFormData({
                  ...formData,
                  nilai: e.target.value
                })}
                style={inputStyle}
                placeholder="0-100"
              />
            </div>

            {/* SEMESTER */}

            <div>
              <label style={labelStyle}>
                Semester
              </label>

              <select
                required
                value={formData.semester}
                onChange={(e) => setFormData({
                  ...formData,
                  semester: e.target.value
                })}
                style={inputStyle}
              >
                <option value="Ganjil">Ganjil</option>
                <option value="Genap">Genap</option>
              </select>
            </div>

            {/* TAHUN AJARAN */}

            <div>
              <label style={labelStyle}>
                Tahun Ajaran
              </label>

              <input
                type="text"
                required
                value={formData.tahun_ajaran}
                onChange={(e) => setFormData({
                  ...formData,
                  tahun_ajaran: e.target.value
                })}
                style={inputStyle}
                placeholder="2025/2026"
              />
            </div>

            {/* TOMBOL SIMPAN */}

            <div style={{
              display: 'flex',
              alignItems: 'end'
            }}>
              <button
                type="submit"
                disabled={saving}
                style={{
                  padding: '11px 20px',
                  backgroundColor: saving ? '#94a3b8' : '#059669',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '600',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  width: '100%'
                }}
              >
                {saving
                  ? 'Menyimpan...'
                  : editingId
                    ? 'Simpan Perubahan'
                    : 'Simpan Nilai'}
              </button>
            </div>

          </form>
        </div>
      )}

      {/* AREA CETAK */}

      <div
        className="print-area"
        style={{
          backgroundColor: 'white',
          borderRadius: '14px',
          overflow: 'hidden',
          border: '1px solid #e2e8f0',
          boxShadow: '0 3px 10px rgba(15,23,42,0.04)',
          padding: '20px'
        }}
      >

        {/* JUDUL CETAK */}

        <div
          className="print-only"
          style={{
            display: 'none',
            textAlign: 'center',
            marginBottom: '20px'
          }}
        >
          <h2 style={{
            margin: 0,
            textTransform: 'uppercase'
          }}>
            Laporan Nilai {selectedJenis}
          </h2>

          <p style={{ margin: '5px 0' }}>
            Pondok Pesantren Darul Hikmah
          </p>

          <hr style={{ border: '1px solid black' }} />
        </div>

        {/* TABEL */}

        {loading ? (
          <div style={{
            padding: '30px',
            textAlign: 'center',
            color: '#64748b'
          }}>
            Memuat data...
          </div>
        ) : (
          <div style={{
            width: '100%',
            overflowX: 'auto'
          }}>

            <table style={{
              width: '100%',
              minWidth: '650px',
              borderCollapse: 'collapse',
              textAlign: 'left'
            }}>

              <thead style={{
                backgroundColor: '#f1f5f9',
                color: '#334155'
              }}>
                <tr>
                  <th style={thStyle}>No</th>
                  <th style={thStyle}>Nama Santri</th>
                  <th style={thStyle}>Mata Pelajaran</th>
                  <th style={thStyle}>Nilai</th>
                  <th style={thStyle}>Semester</th>

                  {isPengelola && (
                    <th className="no-print" style={thStyle}>
                      Status
                    </th>
                  )}

                  {isPengelola && (
                    <th className="no-print" style={thStyle}>
                      Aksi
                    </th>
                  )}
                </tr>
              </thead>

              <tbody>

                {currentNilai.length === 0 ? (
                  <tr>
                    <td
                      colSpan={isPengelola ? 7 : 5}
                      style={{
                        padding: '35px 15px',
                        textAlign: 'center',
                        color: '#64748b',
                        borderBottom: '1px solid #e2e8f0'
                      }}
                    >
                      Belum ada data nilai {selectedJenis}.
                    </td>
                  </tr>
                ) : (
                  currentNilai.map((item, index) => (
                    <tr
                      key={item.id}
                      style={{
                        borderBottom: '1px solid #e2e8f0'
                      }}
                    >

                      <td style={tdStyle}>
                        {index + 1}
                      </td>

                      <td style={{
                        ...tdStyle,
                        fontWeight: '600',
                        color: '#1e293b'
                      }}>
                        {item.santri?.nama_santri || 'Santri Terhapus'}
                      </td>

                      <td style={tdStyle}>
                        {item.mata_pelajaran?.nama_mapel || 'Mapel Terhapus'}
                      </td>

                      <td style={tdStyle}>
                        <span style={{
                          backgroundColor:
                            Number(item.nilai) >= 75
                              ? '#dcfce7'
                              : '#fee2e2',
                          color:
                            Number(item.nilai) >= 75
                              ? '#166534'
                              : '#991b1b',
                          padding: '6px 12px',
                          borderRadius: '20px',
                          fontWeight: '700',
                          fontSize: '13px'
                        }}>
                          {item.nilai}
                        </span>
                      </td>

                      <td style={tdStyle}>
                        {item.semester} ({item.tahun_ajaran})
                      </td>

                      {/* STATUS */}

                      {isPengelola && (
                        <td
                          className="no-print"
                          style={tdStyle}
                        >
                          <span style={{
                            padding: '6px 10px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: '600',
                            backgroundColor:
                              item.is_approved
                                ? '#dcfce7'
                                : '#fef3c7',
                            color:
                              item.is_approved
                                ? '#166534'
                                : '#92400e'
                          }}>
                            {item.is_approved
                              ? 'Disetujui'
                              : 'Pending'}
                          </span>
                        </td>
                      )}

                      {/* AKSI */}

                      {isPengelola && (
                        <td
                          className="no-print"
                          style={{
                            ...tdStyle,
                            minWidth: '150px'
                          }}
                        >

                          {/* SETUJUI DAN TOLAK KHUSUS ADMIN */}

                          {isAdmin && !item.is_approved && (
                            <>
                              <button
                                onClick={() => handleApprove(item.id)}
                                style={actionButton('#059669')}
                              >
                                ✓ Setujui
                              </button>

                              <button
                                onClick={() => handleDelete(item.id, true)}
                                style={actionButton('#ef4444')}
                              >
                                ✕ Tolak
                              </button>
                            </>
                          )}

                          {/* EDIT ADMIN DAN USTADZAH */}

                          <button
                            onClick={() => handleEdit(item)}
                            style={actionButton('#d97706')}
                          >
                            Edit
                          </button>

                          {/* HAPUS KHUSUS ADMIN */}

                          {isAdmin && item.is_approved && (
                            <button
                              onClick={() => handleDelete(item.id)}
                              style={actionButton('#ef4444')}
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
      </div>

      {/* CSS CETAK */}

      <style>{`
        @media print {
          body {
            background: white !important;
          }

          .no-print {
            display: none !important;
          }

          .print-only {
            display: block !important;
          }

          .print-area {
            box-shadow: none !important;
            border: none !important;
            padding: 0 !important;
          }

          table {
            width: 100% !important;
            font-size: 12px !important;
          }

          th, td {
            border: 1px solid #999 !important;
            padding: 8px !important;
          }
        }
      `}</style>

    </div>
  )
}

// ================= STYLE FORM DAN TABEL =================

const loadingStyle = {
  background: 'white',
  padding: '30px',
  borderRadius: '14px',
  textAlign: 'center',
  color: '#64748b'
}

const labelStyle = {
  display: 'block',
  fontSize: '13px',
  fontWeight: '600',
  color: '#475569',
  marginBottom: '7px'
}

const inputStyle = {
  width: '100%',
  padding: '11px 12px',
  borderRadius: '8px',
  border: '1px solid #cbd5e1',
  fontSize: '14px',
  color: '#334155',
  backgroundColor: 'white',
  boxSizing: 'border-box'
}

const thStyle = {
  padding: '14px',
  border: '1px solid #e2e8f0',
  fontSize: '13px',
  fontWeight: '700',
  whiteSpace: 'nowrap'
}

const tdStyle = {
  padding: '14px',
  border: '1px solid #e2e8f0',
  fontSize: '13px',
  color: '#475569'
}

const actionButton = (color) => ({
  padding: '6px 9px',
  backgroundColor: color,
  color: 'white',
  border: 'none',
  borderRadius: '5px',
  cursor: 'pointer',
  fontSize: '11px',
  fontWeight: '600',
  margin: '2px'
})
