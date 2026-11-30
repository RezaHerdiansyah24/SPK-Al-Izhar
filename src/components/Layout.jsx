import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Menu } from 'lucide-react';

const pageTitles = {
  '/dashboard':   { title: 'Dashboard',                  sub: 'Ringkasan sistem pendukung keputusan' },
  '/kriteria':    { title: 'Manajemen Kriteria & Bobot',  sub: 'Kelola kriteria dan bobot penilaian SAW' },
  '/calon-siswa': { title: 'Data Calon Siswa',            sub: 'Manajemen data pendaftar dan input nilai' },
  '/matriks':     { title: 'Matriks Nilai',               sub: 'Tampilan matriks keputusan calon siswa' },
  '/perhitungan': { title: 'Perhitungan SAW',             sub: 'Proses normalisasi dan nilai preferensi' },
  '/laporan':     { title: 'Laporan & Penentuan Cut-Off', sub: 'Hasil akhir dan penentuan kelulusan' },
};

export default function Layout() {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const page = pageTitles[location.pathname] || { title: 'SPK Al-Izhar', sub: '' };

  // Tutup sidebar otomatis saat pindah halaman (mobile)
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Tutup sidebar kalau resize ke desktop
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 769) setSidebarOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <div className="app-layout">
      {/* Overlay gelap di belakang sidebar (mobile only) */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 99,
            backdropFilter: 'blur(2px)',
          }}
        />
      )}

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-content">
        <header className="topbar">
          <div className="topbar-left" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Tombol hamburger — hanya muncul di mobile */}
            <button
              className="hamburger-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <h1>{page.title}</h1>
              {page.sub && <p>{page.sub}</p>}
            </div>
          </div>

          <div className="topbar-right">
            <div style={{
              background: 'linear-gradient(135deg, #dbeafe, #e0f2fe)',
              padding: '6px 14px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: '600',
              color: '#1e40af',
              border: '1px solid #bfdbfe',
              whiteSpace: 'nowrap',
            }}>
              📅 T.A. 2026/2027
            </div>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
