import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Settings, Users, Calculator,
  FileText, LogOut, GraduationCap, BarChart3, X,
} from 'lucide-react';
import toast from 'react-hot-toast';

const navItems = [
  {
    section: 'Utama',
    items: [
      { to: '/dashboard',   icon: LayoutDashboard, label: 'Dashboard' },
    ],
  },
  {
    section: 'Manajemen',
    items: [
      { to: '/kriteria',    icon: Settings,  label: 'Kriteria & Bobot' },
      { to: '/calon-siswa', icon: Users,     label: 'Data Calon Siswa' },
    ],
  },
  {
    section: 'Proses SPK',
    items: [
      { to: '/matriks',     icon: BarChart3,  label: 'Matriks Nilai' },
      { to: '/perhitungan', icon: Calculator, label: 'Perhitungan SAW' },
    ],
  },
  {
    section: 'Output',
    items: [
      { to: '/laporan', icon: FileText, label: 'Laporan & Cut-Off' },
    ],
  },
  {
    section: 'Sistem',
    items: [
      { to: '/settings', icon: Settings, label: 'Pengaturan' },
    ],
  },
];

// isOpen & onClose hanya dipakai di mobile
export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Berhasil keluar');
    navigate('/login');
  };

  const initials = user?.nama
    ? user.nama.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : 'AD';

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      {/* Logo + tombol close (mobile) */}
      <div className="sidebar-logo">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div className="logo-icon">
            <GraduationCap size={22} color="white" />
          </div>
          {/* Tombol X hanya tampil di mobile */}
          <button
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Tutup menu"
          >
            <X size={18} />
          </button>
        </div>
        <h2>SPK Al-Izhar</h2>
        <p>Penerimaan Siswa Baru</p>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        {navItems.map((section) => (
          <div key={section.section} className="nav-section">
            <div className="nav-section-title">{section.section}</div>
            {section.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <item.icon size={18} className="nav-icon" />
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="avatar">{initials}</div>
          <div className="user-info">
            <div className="user-name">{user?.nama || 'Administrator'}</div>
            <div className="user-role">{user?.role || 'Admin'}</div>
          </div>
          <button
            onClick={handleLogout}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'rgba(203,213,225,0.6)',
              padding: '4px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              transition: 'color 0.2s',
            }}
            title="Keluar"
            onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(203,213,225,0.6)'}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
