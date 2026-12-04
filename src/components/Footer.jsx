
export default function Footer() {
  return (
    <footer style={{ backgroundColor: '#0f172a', color: '#cbd5e1', padding: '50px 20px 20px', marginTop: '50px' }}>
      
      {/* Area Grid Utama (3 Kolom) */}
      <div style={{ 
        maxWidth: '1100px', 
        margin: '0 auto', 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
        gap: '20px' 
      }}>
        
        {/* Kotak 1: Nama & Motto */}
        <div className="footer-box">
          <h3 style={{ color: 'white', margin: 0, fontSize: '1.2rem', lineHeight: '1.4' }}>
            Pondok Pesantren Darul Hikmah Putri
          </h3>
          <p style={{ margin: 0, fontSize: '0.95rem', color: '#94a3b8', fontStyle: 'italic' }}>
            "Ikhlas, Amanah, Istiqomah, Insyaallah Berkah"
          </p>
        </div>

        {/* Kotak 2: Alamat */}
        <div className="footer-box">
          <h4 style={{ color: 'white', margin: 0, fontSize: '1.1rem' }}>Alamat</h4>
          <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: '1.6' }}>
            Jl. PUK Balen–Sugihwaras (Timur MINU Balen), RT 12 RW 02, Desa Balenrejo, Kecamatan Balen, Kabupaten Bojonegoro, Jawa Timur 62182
          </p>
        </div>

        {/* Kotak 3: Kontak */}
        <div className="footer-box">
          <h4 style={{ color: 'white', margin: 0, fontSize: '1.1rem' }}>Kontak</h4>
          <div style={{ fontSize: '0.95rem', lineHeight: '1.7' }}>
            <p style={{ margin: '0 0 5px 0' }}>WhatsApp:</p>
            <ul style={{ margin: '0 0 10px 0', paddingLeft: '20px' }}>
              <li>0857-0616-0615 (Ustadzah Mila)</li>
              <li>0858-5562-9427 (Ustadzah Iqli)</li>
            </ul>
            {/* Gunakan class email-text di sini */}
            <p className="email-text" style={{ margin: 0 }}>
              Email: sistemmonitoringppdhbalenbojonegoro@gmail.com
            </p>
          </div>
        </div>

      </div>

      {/* Garis Pemisah & Copyright */}
      <div style={{ 
        textAlign: 'center', 
        marginTop: '40px', 
        paddingTop: '20px', 
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        maxWidth: '1100px',
        margin: '40px auto 0'
      }}>
        <p style={{ margin: 0, fontSize: '0.9rem', color: '#94a3b8' }}>
          &copy; 2026 Sistem Monitoring Santri Putri. All Rights Reserved.
        </p>
      </div>
      
    </footer>
  )
}