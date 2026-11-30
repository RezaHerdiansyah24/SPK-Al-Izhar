import { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Wifi, WifiOff, Save, RotateCcw, ExternalLink } from 'lucide-react';
import { getBaseUrl } from '../services/api';
import toast from 'react-hot-toast';

export default function Settings() {
  const [apiUrl, setApiUrl]       = useState('');
  const [status, setStatus]       = useState(null); // null | 'checking' | 'ok' | 'error'
  const [savedUrl, setSavedUrl]   = useState('');

  useEffect(() => {
    const current = getBaseUrl();
    setApiUrl(current);
    setSavedUrl(current);
  }, []);

  const checkConnection = async (urlToCheck) => {
    setStatus('checking');
    try {
      const res = await fetch(`${urlToCheck}/health`, { signal: AbortSignal.timeout(5000) });
      const data = await res.json();
      if (data.success) {
        setStatus('ok');
        return true;
      }
      setStatus('error');
      return false;
    } catch {
      setStatus('error');
      return false;
    }
  };

  const handleSave = async () => {
    const trimmed = apiUrl.trim().replace(/\/$/, ''); // hapus trailing slash
    if (!trimmed) {
      toast.error('URL tidak boleh kosong');
      return;
    }
    const ok = await checkConnection(trimmed);
    if (ok) {
      localStorage.setItem('spk_api_url', trimmed);
      setSavedUrl(trimmed);
      toast.success('URL API berhasil disimpan! Halaman akan dimuat ulang...');
      setTimeout(() => window.location.reload(), 1200);
    } else {
      toast.error('Tidak bisa terhubung ke URL tersebut. Periksa kembali URL ngrok kamu.');
    }
  };

  const handleReset = () => {
    localStorage.removeItem('spk_api_url');
    const def = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    setApiUrl(def);
    setSavedUrl(def);
    setStatus(null);
    toast.success('URL API direset ke default');
  };

  const statusInfo = {
    checking: { color: '#f59e0b', icon: <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2, display: 'inline-block' }} />, text: 'Memeriksa koneksi...' },
    ok:       { color: '#10b981', icon: <Wifi size={14} />,    text: 'Terhubung' },
    error:    { color: '#ef4444', icon: <WifiOff size={14} />, text: 'Tidak bisa terhubung' },
  };

  return (
    <div style={{ maxWidth: '640px' }}>
      <div className="card">
        <div className="card-header">
          <h3><SettingsIcon size={16} /> Pengaturan Koneksi API</h3>
        </div>
        <div className="card-body" style={{ padding: '24px' }}>

          {/* Info box */}
          <div style={{
            background: '#eff6ff', border: '1px solid #bfdbfe',
            borderRadius: '8px', padding: '12px 16px',
            fontSize: '13px', color: '#1e40af', marginBottom: '24px', lineHeight: '1.6'
          }}>
            <strong>Cara pakai dengan ngrok:</strong><br />
            Setiap kali ngrok dijalankan ulang, URL backend berubah. Paste URL ngrok backend
            (contoh: <code style={{ background: '#dbeafe', padding: '1px 5px', borderRadius: '4px' }}>https://xxxx.ngrok-free.app/api</code>) ke kolom di bawah lalu klik Simpan.
          </div>

          <div className="form-group">
            <label style={{ fontWeight: '600', fontSize: '13px' }}>URL Backend API</label>
            <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
              <input
                type="text"
                value={apiUrl}
                onChange={e => { setApiUrl(e.target.value); setStatus(null); }}
                placeholder="https://xxxx.ngrok-free.app/api"
                style={{ flex: 1, fontFamily: 'monospace', fontSize: '13px' }}
              />
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => checkConnection(apiUrl.trim())}
                title="Test koneksi"
                style={{ whiteSpace: 'nowrap' }}
              >
                Test
              </button>
            </div>

            {/* Status indikator */}
            {status && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                marginTop: '8px', fontSize: '12px',
                color: statusInfo[status].color
              }}>
                {statusInfo[status].icon}
                {statusInfo[status].text}
              </div>
            )}

            <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '6px' }}>
              URL aktif saat ini: <code style={{ color: '#475569' }}>{savedUrl}</code>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', marginTop: '20px' }}>
            <button className="btn btn-primary" onClick={handleSave}>
              <Save size={14} /> Simpan & Muat Ulang
            </button>
            <button className="btn btn-secondary" onClick={handleReset}>
              <RotateCcw size={14} /> Reset ke Default
            </button>
          </div>
        </div>
      </div>

      {/* Panduan ngrok */}
      <div className="card" style={{ marginTop: '20px' }}>
        <div className="card-header">
          <h3><ExternalLink size={16} /> Panduan Mendapatkan URL ngrok</h3>
        </div>
        <div className="card-body" style={{ padding: '20px 24px' }}>
          <ol style={{ fontSize: '13px', color: '#475569', lineHeight: '2', paddingLeft: '20px', margin: 0 }}>
            <li>Jalankan backend: <code style={{ background: '#f1f5f9', padding: '1px 6px', borderRadius: '4px' }}>node index.js</code> di folder <code style={{ background: '#f1f5f9', padding: '1px 6px', borderRadius: '4px' }}>spk-api</code></li>
            <li>Buka terminal baru, jalankan: <code style={{ background: '#f1f5f9', padding: '1px 6px', borderRadius: '4px' }}>ngrok http 5000</code></li>
            <li>Lihat baris <strong>Forwarding</strong> di output ngrok, contoh:<br />
              <code style={{ background: '#f1f5f9', padding: '2px 8px', borderRadius: '4px', display: 'inline-block', marginTop: '4px' }}>
                https://abc123.ngrok-free.app → http://localhost:5000
              </code>
            </li>
            <li>Copy URL tersebut, tambahkan <strong>/api</strong> di akhir:<br />
              <code style={{ background: '#dbeafe', padding: '2px 8px', borderRadius: '4px', display: 'inline-block', marginTop: '4px', color: '#1e40af' }}>
                https://abc123.ngrok-free.app/api
              </code>
            </li>
            <li>Paste ke kolom di atas → klik <strong>Test</strong> → klik <strong>Simpan</strong></li>
          </ol>
        </div>
      </div>
    </div>
  );
}
