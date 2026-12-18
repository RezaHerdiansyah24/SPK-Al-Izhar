import { useMemo, useState, useRef } from 'react';
import { useData } from '../context/DataContext';
import { prosesSAW, hitungStatistik } from '../utils/sawCalculation';
import {
  FileText, Download, Printer, CheckCircle, XCircle,
  TrendingUp, Settings, Search, Filter
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Cell
} from 'recharts';
import toast from 'react-hot-toast';

export default function Laporan() {
  const { kriteria, calonSiswa } = useData();
  const [cutOff, setCutOff] = useState(0.55);
  const [kuota, setKuota] = useState(25);
  const [filterStatus, setFilterStatus] = useState('semua');
  const [search, setSearch] = useState('');
  const printRef = useRef();

  const hasil = useMemo(() =>
    kriteria.length && calonSiswa.length
      ? prosesSAW(calonSiswa, kriteria, cutOff, kuota)
      : [],
    [calonSiswa, kriteria, cutOff, kuota]
  );

  const statistik = useMemo(() => hitungStatistik(hasil), [hasil]);

  // Filter & search
  const filtered = hasil.filter(s => {
    const matchStatus =
      filterStatus === 'semua' ? true :
      filterStatus === 'lulus' ? s.lulus :
      !s.lulus;
    const matchSearch =
      s.nama.toLowerCase().includes(search.toLowerCase()) ||
      s.no_pendaftaran.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  // Chart data
  const chartData = hasil.map(s => ({
    name: s.nama.split(' ')[0],
    vi: parseFloat((s.Vi * 100).toFixed(2)),
    lulus: s.lulus,
    ranking: s.ranking,
    fullName: s.nama,
  }));

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const header = ['Ranking', 'No. Pendaftaran', 'Nama Siswa', 'Jenis Kelamin', 'Asal Sekolah',
      ...kriteria.map(k => `${k.kode} (${k.nama})`),
      'Vi (Nilai)', 'Vi (%)', 'Status'];

    const rows = hasil.map(s => [
      s.ranking,
      s.no_pendaftaran,
      s.nama,
      s.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan',
      s.asal_sekolah,
      ...kriteria.map(k => s.nilai[k.kode] ?? 0),
      s.Vi.toFixed(6),
      (s.Vi * 100).toFixed(2) + '%',
      s.lulus ? 'DITERIMA' : 'TIDAK DITERIMA'
    ]);

    const csv = [header, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Hasil_SPK_AlIzhar_TA2024_2025.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Data berhasil diexport ke CSV!');
  };

  return (
    <div>
      {/* Print Style */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .sidebar, .topbar { display: none !important; }
          .main-content { margin-left: 0 !important; }
          .page-content { padding: 0 !important; }
          body { background: white !important; }
          .card { box-shadow: none !important; border: 1px solid #ccc !important; }
        }
      `}</style>

      {/* Control Panel */}
      <div className="card no-print" style={{ marginBottom: '20px' }}>
        <div className="card-header">
          <h3><Settings size={16} /> Konfigurasi Laporan</h3>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn btn-secondary" onClick={handleExportCSV}>
              <Download size={14} /> Export CSV
            </button>
            <button className="btn btn-primary" onClick={handlePrint}>
              <Printer size={14} /> Cetak Laporan
            </button>
          </div>
        </div>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px', alignItems: 'end' }}>
            <div>
              <label>Cut-Off Nilai</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="range" min="0" max="1" step="0.01"
                  value={cutOff}
                  onChange={e => setCutOff(Number(e.target.value))}
                  style={{ flex: 1, accentColor: '#3b82f6' }}
                />
                <span style={{ fontWeight: '700', color: '#1e40af', minWidth: '40px' }}>
                  {(cutOff * 100).toFixed(0)}%
                </span>
              </div>
            </div>
            <div>
              <label>Kuota Penerimaan</label>
              <input
                type="number" min="1"
                value={kuota}
                onChange={e => setKuota(Number(e.target.value))}
              />
            </div>
            <div>
              <label>Filter Status</label>
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                <option value="semua">Semua ({hasil.length})</option>
                <option value="lulus">Diterima ({statistik?.totalLulus})</option>
                <option value="tidak">Tidak Diterima ({statistik?.totalTidakLulus})</option>
              </select>
            </div>
            <div>
              <label>Cari Siswa</label>
              <div style={{ position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                <input
                  type="text"
                  placeholder="Cari nama..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{ paddingLeft: '30px' }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Print Header */}
      <div ref={printRef} style={{ background: 'white' }}>
        {/* Header cetak */}
        <div style={{
          background: 'linear-gradient(135deg, #1e3a8a, #0f766e)',
          color: 'white',
          padding: '28px 32px',
          borderRadius: '16px',
          marginBottom: '20px',
        }}>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '11px', opacity: 0.7, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '6px' }}>
                🏫 Laporan Resmi
              </div>
              <h2 style={{ fontSize: '20px', fontWeight: '800', marginBottom: '6px', lineHeight: '1.3' }}>
                Hasil Seleksi Penerimaan Siswa Baru
              </h2>
              <p style={{ fontSize: '14px', opacity: 0.85 }}>
                Sekolah Islam Al-Izhar Pondok Labu — T.A. 2024/2025
              </p>
              <p style={{ fontSize: '12px', opacity: 0.7, marginTop: '4px' }}>
                Metode: Simple Additive Weighting (SAW) | Dihasilkan: {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              {[
                { label: 'Total Pendaftar', value: hasil.length },
                { label: 'Diterima', value: statistik?.totalLulus, bg: '#10b981' },
                { label: 'Tidak Diterima', value: statistik?.totalTidakLulus, bg: '#ef4444' },
              ].map(item => (
                <div key={item.label} style={{
                  background: 'rgba(255,255,255,0.15)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255,255,255,0.25)',
                  borderRadius: '12px',
                  padding: '14px 20px',
                  textAlign: 'center',
                  minWidth: '100px'
                }}>
                  <div style={{ fontSize: '28px', fontWeight: '900' }}>{item.value}</div>
                  <div style={{ fontSize: '11px', opacity: 0.8, marginTop: '2px' }}>{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cut-off Info */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '12px',
          marginBottom: '20px'
        }}>
          {[
            { label: 'Nilai Cut-Off', value: `${(cutOff * 100).toFixed(0)}%`, icon: '🎯', color: '#1e40af', bg: '#dbeafe' },
            { label: 'Kuota Penerimaan', value: `${kuota} Siswa`, icon: '📊', color: '#065f46', bg: '#d1fae5' },
            { label: 'Nilai Tertinggi', value: statistik ? (statistik.nilaiTertinggi * 100).toFixed(2) + '%' : '-', icon: '🏆', color: '#92400e', bg: '#fef3c7' },
            { label: 'Nilai Terendah', value: statistik ? (statistik.nilaiTerendah * 100).toFixed(2) + '%' : '-', icon: '📉', color: '#991b1b', bg: '#fee2e2' },
            { label: 'Rata-rata Vi', value: statistik ? (statistik.nilaiRataRata * 100).toFixed(2) + '%' : '-', icon: '📈', color: '#5b21b6', bg: '#ede9fe' },
          ].map(item => (
            <div key={item.label} style={{
              background: item.bg, padding: '14px 18px',
              borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '12px'
            }}>
              <div style={{ fontSize: '22px' }}>{item.icon}</div>
              <div>
                <div style={{ fontWeight: '800', fontSize: '18px', color: item.color }}>{item.value}</div>
                <div style={{ fontSize: '11.5px', color: item.color, opacity: 0.8 }}>{item.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Chart Vi */}
        <div className="card no-print" style={{ marginBottom: '20px' }}>
          <div className="card-header">
            <h3><TrendingUp size={16} /> Grafik Nilai Preferensi (Vi) Per Siswa</h3>
          </div>
          <div className="card-body" style={{ padding: '16px' }}>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData} margin={{ bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f4ff" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, angle: -45, textAnchor: 'end' }}
                  interval={0}
                  height={70}
                />
                <YAxis tick={{ fontSize: 11 }} domain={[0, 100]} unit="%" />
                <Tooltip
                  formatter={(v) => [v + '%', 'Nilai Vi']}
                  labelFormatter={(label, payload) => payload?.[0]?.payload?.fullName || label}
                  contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                />
                <ReferenceLine
                  y={cutOff * 100}
                  stroke="#ef4444"
                  strokeDasharray="4 4"
                  strokeWidth={2}
                  label={{ value: `Cut-off ${(cutOff * 100).toFixed(0)}%`, fill: '#ef4444', fontSize: 11, position: 'right' }}
                />
                <Bar dataKey="vi" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={entry.lulus ? '#10b981' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tabel Hasil */}
        <div className="card">
          <div className="card-header">
            <h3><FileText size={16} /> Daftar Hasil Seleksi ({filtered.length} siswa)</h3>
            <div style={{ display: 'flex', gap: '8px' }}>
              <span className="badge badge-success">Diterima: {statistik?.totalLulus}</span>
              <span className="badge badge-danger">Tidak: {statistik?.totalTidakLulus}</span>
            </div>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th style={{ textAlign: 'center', width: '48px' }}>Rank</th>
                  <th>No. Daftar</th>
                  <th>Nama Siswa</th>
                  <th>L/P</th>
                  <th className="hide-mobile">Asal Sekolah</th>
                  {kriteria.map(k => (
                    <th key={k.kode} className="hide-mobile" style={{ textAlign: 'center', fontSize: '11px' }}>
                      {k.kode}
                    </th>
                  ))}
                  <th style={{ textAlign: 'center' }}>Vi (%)</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => {
                  const prevIdx = hasil.findIndex(x => x.id === (i > 0 ? filtered[i - 1]?.id : null));
                  const isCutoffRow = i > 0 && !s.lulus && filtered[i - 1]?.lulus;

                  return (
                    <>
                      {isCutoffRow && (
                        <tr key={`cut-${i}`}>
                          <td colSpan={6} style={{ padding: '0' }}>
                            <div style={{
                              background: '#fef2f2',
                              borderTop: '2px dashed #ef4444',
                              borderBottom: '2px dashed #ef4444',
                              textAlign: 'center',
                              padding: '6px',
                              fontSize: '12px',
                              fontWeight: '700',
                              color: '#991b1b'
                            }}>
                              ───── BATAS CUT-OFF: {(cutOff * 100).toFixed(0)}% ─────
                            </div>
                          </td>
                        </tr>
                      )}
                      <tr key={s.id} style={{ background: s.lulus ? '#f0fdf4' : '#fff8f8' }}>
                        <td style={{ textAlign: 'center' }}>
                          <div
                            className={`rank-number rank-${s.ranking <= 3 ? s.ranking : 'other'}`}
                            style={{ margin: '0 auto' }}
                          >
                            {s.ranking}
                          </div>
                        </td>
                        <td style={{ fontFamily: 'monospace', fontSize: '11.5px', color: '#1e40af' }}>
                          {s.no_pendaftaran}
                        </td>
                        <td>
                          <div style={{ fontWeight: '600', fontSize: '13px' }}>{s.nama}</div>
                          <div style={{ fontSize: '11px', color: '#94a3b8' }}>{s.email}</div>
                        </td>
                        <td>
                          <span className={`badge ${s.jenis_kelamin === 'L' ? 'badge-info' : 'badge-purple'}`}>
                            {s.jenis_kelamin}
                          </span>
                        </td>
                        <td className="hide-mobile" style={{ fontSize: '12px', maxWidth: '130px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {s.asal_sekolah}
                        </td>
                        {kriteria.map(k => (
                          <td key={k.kode} className="hide-mobile" style={{ textAlign: 'center', fontSize: '12px' }}>
                            {s.nilai[k.kode] ?? 0}
                          </td>
                        ))}
                        <td style={{ textAlign: 'center' }}>
                          <div style={{
                            fontWeight: '800',
                            fontSize: '14px',
                            color: s.lulus ? '#065f46' : '#991b1b',
                          }}>
                            {(s.Vi * 100).toFixed(2)}%
                          </div>
                          <div className="progress-bar" style={{ marginTop: '4px', width: '60px', margin: '4px auto 0' }}>
                            <div
                              className="progress-fill"
                              style={{
                                width: `${s.Vi * 100}%`,
                                background: s.lulus ? '#10b981' : '#ef4444'
                              }}
                            />
                          </div>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <span className={`badge ${s.lulus ? 'badge-success' : 'badge-danger'}`}
                            style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>
                            {s.lulus ? <CheckCircle size={11} /> : <XCircle size={11} />}
                            {s.lulus ? 'DITERIMA' : 'TIDAK'}
                          </span>
                        </td>
                      </tr>
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div style={{
            padding: '20px 24px',
            borderTop: '1px solid #e2e8f0',
            background: '#f8fafc',
            borderRadius: '0 0 12px 12px'
          }}>
            <div className="ttd-grid">
              {/* Kiri */}
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '110px' }}>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8' }}>MENGETAHUI</div>
                <div style={{ borderTop: '1.5px solid #1e293b', paddingTop: '6px', fontSize: '12px', fontWeight: '700' }}>
                  Kepala Sekolah
                </div>
              </div>
              {/* Tengah */}
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '110px', textAlign: 'center' }}>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8' }}>
                  Jakarta, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                </div>
                <div style={{ borderTop: '1.5px solid #1e293b', paddingTop: '6px', fontSize: '12px', fontWeight: '700', display: 'inline-block', width: '160px', margin: '0 auto' }}>
                  Ketua Panitia PSB
                </div>
              </div>
              {/* Kanan */}
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '110px', textAlign: 'right' }}>
                <div style={{ fontSize: '11px', fontWeight: '700', color: '#94a3b8' }}>DIVERIFIKASI</div>
                <div style={{ borderTop: '1.5px solid #1e293b', paddingTop: '6px', fontSize: '12px', fontWeight: '700', display: 'inline-block', width: '160px', marginLeft: 'auto' }}>
                  Wakil Kepala Sekolah
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
