import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, CheckCircle, XCircle, Award, TrendingUp, BookOpen, Calculator, FileText, Wifi, WifiOff } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { useData } from '../context/DataContext';
import { prosesSAW } from '../utils/sawCalculation';

const COLORS_PIE = ['#10b981', '#ef4444', '#f59e0b'];

export default function Dashboard() {
  const navigate = useNavigate();
  const { kriteria, calonSiswa, loading, apiOnline } = useData();

  const hasil = useMemo(() => {
    if (!calonSiswa.length || !kriteria.length) return [];
    return prosesSAW(calonSiswa, kriteria, 0.55, 25);
  }, [calonSiswa, kriteria]);

  const lulus = hasil.filter(s => s.lulus).length;
  const tidakLulus = hasil.length - lulus;

  // Data chart distribusi nilai
  const distribusiNilai = useMemo(() => {
    const buckets = [
      { range: '0.3-0.4', count: 0 },
      { range: '0.4-0.5', count: 0 },
      { range: '0.5-0.6', count: 0 },
      { range: '0.6-0.7', count: 0 },
      { range: '0.7-0.8', count: 0 },
      { range: '0.8-0.9', count: 0 },
      { range: '0.9-1.0', count: 0 },
    ];
    hasil.forEach(s => {
      const v = s.Vi;
      if (v < 0.4) buckets[0].count++;
      else if (v < 0.5) buckets[1].count++;
      else if (v < 0.6) buckets[2].count++;
      else if (v < 0.7) buckets[3].count++;
      else if (v < 0.8) buckets[4].count++;
      else if (v < 0.9) buckets[5].count++;
      else buckets[6].count++;
    });
    return buckets;
  }, [hasil]);

  // Data chart bobot kriteria
  const bobotKriteria = kriteria.map(k => ({
    name: k.kode,
    bobot: k.bobot,
    label: k.nama,
  }));

  // Top 5 siswa
  const top5 = hasil.slice(0, 5);

  const pieLulus = [
    { name: 'Lulus', value: lulus },
    { name: 'Tidak Lulus', value: tidakLulus },
  ];

  const stats = [
    {
      label: 'Total Pendaftar', value: calonSiswa.length,
      icon: Users, color: 'icon-blue', delta: '+30'
    },
    {
      label: 'Diterima', value: lulus,
      icon: CheckCircle, color: 'icon-green', delta: `${Math.round(lulus/hasil.length*100)}%`
    },
    {
      label: 'Tidak Diterima', value: tidakLulus,
      icon: XCircle, color: 'icon-pink', delta: `${Math.round(tidakLulus/hasil.length*100)}%`
    },
    {
      label: 'Nilai Tertinggi', value: hasil[0] ? (hasil[0].Vi * 100).toFixed(1) + '%' : '-',
      icon: Award, color: 'icon-orange', delta: hasil[0]?.nama?.split(' ')[0] || ''
    },
    {
      label: 'Total Kriteria', value: kriteria.length,
      icon: BookOpen, color: 'icon-purple', delta: 'SAW'
    },
    {
      label: 'Rata-rata Nilai', value: hasil.length
        ? (hasil.reduce((s, h) => s + h.Vi, 0) / hasil.length * 100).toFixed(1) + '%'
        : '-',
      icon: TrendingUp, color: 'icon-teal', delta: 'Vi'
    },
  ];

  const quickActions = [
    { label: 'Input Calon Siswa', icon: Users, to: '/calon-siswa', color: '#3b82f6' },
    { label: 'Lihat Matriks', icon: BookOpen, to: '/matriks', color: '#8b5cf6' },
    { label: 'Hitung SAW', icon: Calculator, to: '/perhitungan', color: '#10b981' },
    { label: 'Cetak Laporan', icon: FileText, to: '/laporan', color: '#f59e0b' },
  ];

  return (
    <div>
      {/* Status API */}
      {apiOnline === false && (
        <div className="alert alert-warning" style={{ marginBottom: '16px' }}>
          <WifiOff size={16} />
          <div>
            <strong>Mode Offline</strong> — API backend tidak terhubung.
            Data yang ditampilkan adalah data dummy lokal.
            Jalankan server API: <code style={{ background: '#fef3c7', padding: '1px 6px', borderRadius: '4px' }}>
              cd spk-api && npm start
            </code>
          </div>
        </div>
      )}
      {/* {apiOnline === true && (
        <div className="alert alert-success" style={{ marginBottom: '16px' }}>
          <Wifi size={16} />
          <div>Terhubung ke database <strong>SCHEMA_SPK</strong> — data real dari SQL Server.</div>
        </div>
      )} */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
          <div className="spinner" style={{ width: '32px', height: '32px', borderColor: '#e2e8f0', borderTopColor: '#3b82f6', margin: '0 auto 12px' }} />
          Memuat data dari database...
        </div>
      )}
      {!loading && (<>
      {/* Welcome Banner */}
      <div className="dashboard-banner">
        <div style={{
          position: 'absolute', top: '-40px', right: '-40px',
          width: '200px', height: '200px',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '50%',
        }} />
        <div style={{
          position: 'absolute', bottom: '-60px', right: '100px',
          width: '150px', height: '150px',
          background: 'rgba(255,255,255,0.04)',
          borderRadius: '50%',
        }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '0.1em', opacity: 0.7, textTransform: 'uppercase', marginBottom: '6px' }}>
            🏫 Sekolah Islam Al-Izhar Pondok Labu
          </div>
          <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '8px', lineHeight: '1.3' }}>
            Sistem Pendukung Keputusan<br/>
            Penerimaan Siswa Baru T.A. 2026/2027
          </h2>
          <p style={{ fontSize: '13.5px', opacity: 0.8, maxWidth: '500px', lineHeight: '1.6' }}>
            Menggunakan metode <strong>Simple Additive Weighting (SAW)</strong> dengan 9 kriteria penilaian untuk penentuan cut-off yang objektif dan terukur.
          </p>
          <div style={{ display: 'flex', gap: '10px', marginTop: '16px', flexWrap: 'wrap' }}>
            {quickActions.map(a => (
              <button
                key={a.label}
                onClick={() => navigate(a.to)}
                style={{
                  background: 'rgba(255,255,255,0.15)',
                  border: '1px solid rgba(255,255,255,0.25)',
                  color: 'white',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.2s',
                  backdropFilter: 'blur(4px)',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.25)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
              >
                <a.icon size={14} />
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {stats.map((s, i) => (
          <div key={i} className="stat-card">
            <div className={`stat-icon ${s.color}`}>
              <s.icon size={24} />
            </div>
            <div className="stat-info">
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
            <div style={{
              fontSize: '11.5px',
              fontWeight: '600',
              color: '#3b82f6',
              background: '#dbeafe',
              padding: '2px 8px',
              borderRadius: '12px',
              alignSelf: 'flex-start',
            }}>
              {s.delta}
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="charts-grid">
        {/* Distribusi nilai */}
        <div className="card">
          <div className="card-header">
            <h3><TrendingUp size={16} /> Distribusi Nilai Preferensi (Vi)</h3>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={distribusiNilai} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f4ff" />
                <XAxis dataKey="range" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(v) => [v, 'Jumlah Siswa']}
                  contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie chart lulus/tidak */}
        <div className="card">
          <div className="card-header">
            <h3><CheckCircle size={16} /> Status Kelulusan</h3>
            <span className="badge badge-info">Cut-off: 55%</span>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieLulus}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                  labelLine={false}
                >
                  {pieLulus.map((_, i) => (
                    <Cell key={i} fill={['#10b981', '#ef4444'][i]} />
                  ))}
                </Pie>
                <Legend iconType="circle" iconSize={10} />
                <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bobot kriteria */}
        <div className="card">
          <div className="card-header">
            <h3><BookOpen size={16} /> Bobot Kriteria (%)</h3>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={bobotKriteria} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f4ff" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={28} />
                <Tooltip
                  formatter={(v, n, p) => [v + '%', p.payload.label]}
                  contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="bobot" fill="#8b5cf6" radius={[0, 5, 5, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top 5 siswa */}
        <div className="card">
          <div className="card-header">
            <h3><Award size={16} /> Top 5 Calon Siswa</h3>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/laporan')}>
              Lihat Semua
            </button>
          </div>
          <div className="table-wrapper" style={{ padding: '0' }}>
            <table>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Nama</th>
                  <th>Nilai Vi</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {top5.map((s, i) => (
                  <tr key={s.id}>
                    <td>
                      <div className={`rank-number rank-${i < 3 ? i + 1 : 'other'}`}>
                        {i + 1}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: '600', fontSize: '13px' }}>{s.nama}</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>{s.no_pendaftaran}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: '700', color: '#1e40af' }}>
                        {(s.Vi * 100).toFixed(2)}%
                      </div>
                      <div style={{ marginTop: '4px' }}>
                        <div className="progress-bar">
                          <div
                            className="progress-fill"
                            style={{
                              width: `${s.Vi * 100}%`,
                              background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)'
                            }}
                          />
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${s.lulus ? 'badge-success' : 'badge-danger'}`}>
                        {s.lulus ? '✓ Lulus' : '✗ Tidak'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      </>)} {/* end !loading */}
    </div>
  );
}
