
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function ManajemenTargetHafalan() {
  const [list, setList] = useState([])
  const [kelasList, setKelasList] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)

  const initialForm = {
    kelas_diniyah_id: '',
    nama_hafalan: '',
    urutan: 1,
    total_bagan: '',
    is_active: true
  }

  const [formData, setFormData] = useState(initialForm)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)

    const { data: kelas, error: kelasError } = await supabase
      .from('kelas_diniyah')
      .select('id, nama_kelas')
      .order('nama_kelas')

    if (kelasError) {
      alert('Gagal mengambil data kelas: ' + kelasError.message)
    } else {
      setKelasList(kelas || [])
    }

    const { data, error } = await supabase
      .from('target_hafalan')
      .select('*, kelas_diniyah(nama_kelas)')
      .order('kelas_diniyah_id')
      .order('urutan')

    if (error) {
      alert('Gagal mengambil target hafalan: ' + error.message)
    } else {
      setList(data || [])
    }

    setLoading(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const dataSimpan = {
      kelas_diniyah_id: formData.kelas_diniyah_id,
      nama_hafalan: formData.nama_hafalan.trim(),
      urutan: Number(formData.urutan),
      total_bagan:
        formData.total_bagan === '' ||
        formData.total_bagan === null
          ? null
          : Number(formData.total_bagan),
      is_active: formData.is_active
    }

    let error

    if (editingId) {
      const { error: err } = await supabase
        .from('target_hafalan')
        .update(dataSimpan)
        .eq('id', editingId)

      error = err
    } else {
      const { error: err } = await supabase
        .from('target_hafalan')
        .insert([dataSimpan])

      error = err
    }

    if (error) {
      alert('Gagal menyimpan: ' + error.message)
    } else {
      alert('Target hafalan berhasil disimpan!')
      setShowForm(false)
      setEditingId(null)
      setFormData(initialForm)
      fetchData()
    }
  }

  const handleEdit = (item) => {
    setEditingId(item.id)

    setFormData({
      kelas_diniyah_id: item.kelas_diniyah_id || '',
      nama_hafalan: item.nama_hafalan || '',
      urutan: item.urutan || 1,
      total_bagan: item.total_bagan ?? '',
      is_active: item.is_active ?? true
    })

    setShowForm(true)
    window.scrollTo(0, 0)
  }

  const handleDelete = async (id) => {
    const yakin = window.confirm(
      'Yakin ingin menghapus target hafalan ini? Data progres santri yang terhubung mungkin akan terpengaruh.'
    )

    if (!yakin) return

    const { error } = await supabase
      .from('target_hafalan')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Gagal menghapus: ' + error.message)
    } else {
      alert('Target hafalan berhasil dihapus.')
      fetchData()
    }
  }

  const handleBatal = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData(initialForm)
  }

  return (
    <div style={{ padding: '20px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '20px'
        }}
      >
        <h1 style={{ color: '#1e293b', margin: 0 }}>
          Kelola Target Hafalan
        </h1>

        <button
          onClick={() => {
            if (showForm) {
              handleBatal()
            } else {
              setEditingId(null)
              setFormData(initialForm)
              setShowForm(true)
            }
          }}
          style={{
            padding: '10px 20px',
            backgroundColor: showForm ? '#ef4444' : '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          {showForm ? 'Tutup Form' : '+ Tambah Target'}
        </button>
      </div>

      {showForm && (
        <div
          style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '10px',
            marginBottom: '20px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}
        >
          <h3 style={{ marginTop: 0 }}>
            {editingId ? 'Edit Target Hafalan' : 'Tambah Target Hafalan'}
          </h3>

          <form
            onSubmit={handleSubmit}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '15px'
            }}
          >
            <div>
              <label style={{ fontWeight: 'bold' }}>
                Kelas Diniyah
              </label>

              <select
                required
                value={formData.kelas_diniyah_id}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    kelas_diniyah_id: e.target.value
                  })
                }
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '5px',
                  border: '1px solid #cbd5e1',
                  marginTop: '5px'
                }}
              >
                <option value="">-- Pilih Kelas --</option>

                {kelasList.map((kelas) => (
                  <option key={kelas.id} value={kelas.id}>
                    {kelas.nama_kelas}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontWeight: 'bold' }}>
                Nama Target Hafalan
              </label>

              <input
                type="text"
                required
                value={formData.nama_hafalan}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    nama_hafalan: e.target.value
                  })
                }
                placeholder="Contoh: Tasrif Istilahi"
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '5px',
                  border: '1px solid #cbd5e1',
                  marginTop: '5px'
                }}
              />
            </div>

            <div>
              <label style={{ fontWeight: 'bold' }}>
                Urutan Hafalan
              </label>

              <input
                type="number"
                required
                min="1"
                value={formData.urutan}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    urutan: e.target.value
                  })
                }
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '5px',
                  border: '1px solid #cbd5e1',
                  marginTop: '5px'
                }}
              />
            </div>

            <div>
              <label style={{ fontWeight: 'bold' }}>
                Total Bagian / Nadhom
              </label>

              <input
                type="number"
                min="1"
                value={formData.total_bagan}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    total_bagan: e.target.value
                  })
                }
                placeholder="Kosongkan jika fleksibel"
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '5px',
                  border: '1px solid #cbd5e1',
                  marginTop: '5px'
                }}
              />
            </div>

            <div>
              <label style={{ fontWeight: 'bold' }}>
                Status Target
              </label>

              <select
                value={formData.is_active ? 'true' : 'false'}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    is_active: e.target.value === 'true'
                  })
                }
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '5px',
                  border: '1px solid #cbd5e1',
                  marginTop: '5px'
                }}
              >
                <option value="true">Aktif</option>
                <option value="false">Tidak Aktif</option>
              </select>
            </div>

            <div
              style={{
                gridColumn: '1 / -1',
                display: 'flex',
                gap: '10px',
                marginTop: '10px'
              }}
            >
              <button
                type="submit"
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                {editingId ? 'Simpan Perubahan' : 'Simpan Target'}
              </button>

              <button
                type="button"
                onClick={handleBatal}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#64748b',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer'
                }}
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '10px',
          overflowX: 'auto',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}
      >
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            textAlign: 'left'
          }}
        >
          <thead style={{ backgroundColor: '#f1f5f9' }}>
            <tr>
              <th style={{ padding: '15px' }}>No</th>
              <th style={{ padding: '15px' }}>Kelas Diniyah</th>
              <th style={{ padding: '15px' }}>Nama Hafalan</th>
              <th style={{ padding: '15px' }}>Urutan</th>
              <th style={{ padding: '15px' }}>Total Bagian</th>
              <th style={{ padding: '15px' }}>Status</th>
              <th style={{ padding: '15px', textAlign: 'center' }}>
                Aksi
              </th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" style={{ padding: '20px', textAlign: 'center' }}>
                  Memuat data...
                </td>
              </tr>
            ) : list.map((item, index) => (
              <tr
                key={item.id}
                style={{ borderBottom: '1px solid #e2e8f0' }}
              >
                <td style={{ padding: '15px' }}>{index + 1}</td>

                <td style={{ padding: '15px' }}>
                  {item.kelas_diniyah?.nama_kelas || '-'}
                </td>

                <td
                  style={{
                    padding: '15px',
                    fontWeight: 'bold',
                    color: '#2563eb'
                  }}
                >
                  {item.nama_hafalan}
                </td>

                <td style={{ padding: '15px' }}>{item.urutan}</td>

                <td style={{ padding: '15px' }}>
                  {item.total_bagan ?? 'Fleksibel'}
                </td>

                <td style={{ padding: '15px' }}>
                  {item.is_active ? 'Aktif' : 'Tidak Aktif'}
                </td>

                <td style={{ padding: '15px', textAlign: 'center' }}>
                  <button
                    onClick={() => handleEdit(item)}
                    style={{
                      padding: '5px 10px',
                      backgroundColor: '#f59e0b',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      marginRight: '5px',
                      cursor: 'pointer'
                    }}
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(item.id)}
                    style={{
                      padding: '5px 10px',
                      backgroundColor: '#ef4444',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}

            {!loading && list.length === 0 && (
              <tr>
                <td
                  colSpan="7"
                  style={{
                    padding: '20px',
                    textAlign: 'center',
                    color: '#64748b'
                  }}
                >
                  Belum ada data target hafalan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
