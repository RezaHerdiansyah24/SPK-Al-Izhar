import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { USERS } from '../data/dummyData';
import { GraduationCap, Lock, User, Eye, EyeOff, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      const found = USERS.find(
        u => u.username === form.username && u.password === form.password
      );
      if (found) {
        login(found);
        toast.success(`Selamat datang, ${found.nama}! 👋`);
        navigate('/dashboard');
      } else {
        toast.error('Username atau password salah!');
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        {/* Logo */}
        <div className="login-logo">
          <div className="logo-circle">
            <GraduationCap size={34} color="white" />
          </div>
          <h1>SPK Penerimaan Siswa Baru</h1>
          <p>Sekolah Islam Al-Izhar Pondok Labu</p>
          {/* <p style={{ marginTop: '2px', fontSize: '11px', color: '#94a3b8' }}>
            Metode Simple Additive Weighting (SAW)
          </p> */}
        </div>

        {/* Demo info
        <div className="alert alert-info" style={{ marginBottom: '20px' }}>
          <Shield size={16} />
          <div>
            <div style={{ fontWeight: '700', marginBottom: '4px' }}>Akun Demo:</div>
            <div style={{ lineHeight: '1.8', fontSize: '12.5px' }}>
              <code style={{ background: '#dbeafe', padding: '1px 6px', borderRadius: '4px' }}>admin</code> / <code style={{ background: '#dbeafe', padding: '1px 6px', borderRadius: '4px' }}>admin123</code><br/>
              <code style={{ background: '#dbeafe', padding: '1px 6px', borderRadius: '4px' }}>panitia</code> / <code style={{ background: '#dbeafe', padding: '1px 6px', borderRadius: '4px' }}>panitia123</code>
            </div>
          </div>
        </div> */}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <div style={{ position: 'relative' }}>
              <div style={{
                position: 'absolute', left: '12px', top: '50%',
                transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none'
              }}>
                <User size={16} />
              </div>
              <input
                type="text"
                placeholder="Masukkan username"
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                style={{ paddingLeft: '38px' }}
                required
                autoFocus
              />
            </div>
          </div>

          <div className="form-group">
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <div style={{
                position: 'absolute', left: '12px', top: '50%',
                transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none'
              }}>
                <Lock size={16} />
              </div>
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="Masukkan password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                style={{ paddingLeft: '38px', paddingRight: '40px' }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                style={{
                  position: 'absolute', right: '12px', top: '50%',
                  transform: 'translateY(-50%)', background: 'none',
                  border: 'none', cursor: 'pointer', color: '#94a3b8'
                }}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="login-btn"
            disabled={loading}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <span className="spinner"></span> Memverifikasi...
              </span>
            ) : 'Masuk ke Sistem'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '12px', color: '#94a3b8' }}>
          © {new Date().getFullYear()} Al-Izhar Pondok Labu · Sistem Pendukung Keputusan
        </p>
      </div>
    </div>
  );
}
