import { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Wifi, WifiOff, Database } from 'lucide-react';
import { supabase } from '../services/supabase';
import { useData } from '../context/DataContext';

export default function Settings() {
  const { apiOnline, kriteria, calonSiswa } = useData();
  const [dbStatus, setDbStatus] = useState(null); // null | 'checking' | 'ok' | 'error'

  useEffect(() => {
    checkDb();
  }, []);

  const checkDb = async () => {
    setDbStatus('checking');
    try {
      const { error } = await supabase.from('tb_kriteria').select('id').limit(1);
      setDbStatus(error ? 'error' : 'ok');
    } catch {
      setDbStatus('error');
    }
  };

  const statusInfo = {
    checking: { color: '#f59e0b', text: 'Memeriksa...' },
    ok:       { color: '#10b981', text: 'Terhubung ke Supabase' },
    error:    { color: '#ef4444', text: 'Tidak bisa terhubung' },
  };

  return (
    <div style={{ maxWidth: '640px' }}>
      <div className="card">
        <div className="card-header">
          <h3><SettingsIcon size={16} /> Informasi Sistem</h3>
        </div>
        <div className="card-body" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Status koneksi */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '12px',
            padding: '14px 16px', borderRadius: '10px',
            background: dbStatus === 'ok' ? '#d1fae5' : dbStatus === 'error' ? '#fee2e2' : '#fef3c7',
            border: `1px solid ${dbStatus === 'ok' ? '#6ee7b7' : dbStatus === 'error' ? '#fca5a5' : '#fcd34d'}`,
          }}>
            <Database size={20} color={dbStatus ? statusInfo[dbStatus].color : '#94a3b8'} />
            <div>
              <div style={{ fontWeight: '700', fontSize: '13.5px' }}>
                {dbStatus ? statusInfo[dbStatus].text : 'Belum dicek'}
              </div>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                Database: Supabase PostgreSQL
              </div>
            </div>
            <button
              className="btn btn-secondary btn-sm"
              onClick={checkDb}
              style={{ marginLeft: 'auto' }}
            >
              Cek Ulang
            </button>
          </div>

          {/* Statistik data */}
          {[
            { label: 'Total Kriteria',    value: kriteria.length },
            { label: 'Total Calon Siswa', value: calonSiswa.length },
            { label: 'Status API',        value: apiOnline ? 'Online' : 'Offline (data dummy)' },
          ].map(item => (
            <div key={item.label} style={{
              display: 'flex', justifyContent: 'space-between',
              padding: '12px 16px', background: '#f8fafc',
              borderRadius: '8px', fontSize: '13.5px'
            }}>
              <span style={{ color: '#64748b' }}>{item.label}</span>
              <span style={{ fontWeight: '700' }}>{item.value}</span>
            </div>
          ))}

        </div>
      </div>
    </div>
  );
}
