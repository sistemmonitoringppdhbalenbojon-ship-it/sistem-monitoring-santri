import { Link } from 'react-router-dom'

export default function PageHeader({ title }) {
  return (
    <div style={{ 
      backgroundColor: '#059669', 
      padding: '15px 20px', 
      display: 'flex', 
      alignItems: 'center', 
      color: 'white', 
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)' 
    }}>
      {/* Tombol Kembali */}
      <Link to="/" style={{ 
        color: 'white', 
        textDecoration: 'none', 
        backgroundColor: 'rgba(255,255,255,0.2)', 
        padding: '8px 15px', 
        borderRadius: '5px', 
        fontWeight: 'bold' 
      }}>
        ← Kembali
      </Link>
      
      {/* Judul Halaman dengan Kotak dan Teks Putih */}
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', marginRight: '80px' }}>
        <h2 style={{ 
          margin: 0, 
          fontSize: '1.2rem', 
          color: 'white', // Font jadi putih
          backgroundColor: 'rgba(255, 255, 255, 0.2)', // Background kotak transparan
          padding: '8px 25px', // Jarak di dalam kotak
          borderRadius: '5px', // Sudut melengkung
          fontWeight: '800', // Ketebalan huruf
          letterSpacing: '1px' // Jarak antar huruf agar lebih elegan
        }}>
          {title}
        </h2>
      </div>
    </div>
  )
}