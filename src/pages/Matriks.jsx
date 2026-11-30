import { useMemo, useState } from 'react';
import { useData } from '../context/DataContext';
import { normalisasiMatriks } from '../utils/sawCalculation';
import { BarChart3, Info, Search } from 'lucide-react';

const COLORS = ['#3b82f6','#10b981','#f59e0b','#8b5cf6','#ef4444','#ec4899','#14b8a6','#f97316','#6366f1'];

export default function Matriks() {
  const { kriteria, calonSiswa } = useData();
  const [activeTab, setActiveTab] = useState('keputusan');
  const [search, setSearch] = useState('');

  const { normalized, stats } = useMemo(() =>
    kriteria.length && calonSiswa.length
      ? normalisasiMatriks(calonSiswa, kriteria)
      : { normalized: [], stats: {} },
    [calonSiswa, kriteria]
  );

  const totalBobot = kriteria.reduce((s, k) => s + k.bobot, 0);

  const filtered = normalized.filter(s =>
    s.nama.toLowerCase().includes(search.toLowerCase()) ||
    s.no_pendaftaran.toLowerCase().includes(search.toLowerCase())
  );

  const cellColor = (val, max) => {
    const ratio = max > 0 ? val / max : 0;
    if (ratio >= 0.9) return { bg: '#d1fae5', color: '#065f46' };
    if (ratio >= 0.7) return { bg: '#dbeafe', color: '#1e40af' };
    if (ratio >= 0.4) return { bg: '#fef3c7', color: '#92400e' };
    return { bg: '#fee2e2', color: '#991b1b' };
  };

  const normCellColor = (val) => {
    if (val >= 0.9) return { bg: '#d1fae5', color: '#065f46' };
    if (val >= 0.7) return { bg: '#dbeafe', color: '#1e40af' };
    if (val >= 0.4) return { bg: '#fef3c7', color: '#92400e' };
    return { bg: '#fee2e2', color: '#991b1b' };
  };

  return (
    <div>
      {/* Info Banner */}
      <div className="alert alert-info" style={{ marginBottom: '20px' }}>
        <Info size={16} />
        <div>
          <strong>Matriks Keputusan SAW</strong> — Menampilkan dua matriks:
          (1) Matriks X (nilai asli calon siswa per kriteria),
          (2) Matriks R (nilai ternormalisasi: x_ij / max_j untuk benefit, atau min_j / x_ij untuk cost).
        </div>
      </div>

      {/* Tabs */}
      <div className="tab-bar">
        {[
          { key: 'keputusan', label: '📋 Matriks Keputusan (X)' },
          { key: 'normalisasi', label: '📐 Matriks Ternormalisasi (R)' },
          { key: 'stats', label: '📊 Statistik Per Kriteria' },
        ].map(tab => (
          <button
            key={tab.key}
            className={`btn ${activeTab === tab.key ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div style={{ marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="Cari siswa..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: '32px', width: 'min(240px, 100%)' }}
          />
        </div>
        <span style={{ fontSize: '12.5px', color: '#64748b' }}>
          {filtered.length} siswa
        </span>
      </div>

      {/* Tab: Matriks Keputusan */}
      {activeTab === 'keputusan' && (
        <div className="card">
          <div className="card-header">
            <h3><BarChart3 size={16} /> Matriks Keputusan (X) — Nilai Asli</h3>
            <span style={{ fontSize: '12px', color: '#64748b' }}>
              Skala: 0 - 100
            </span>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th style={{ position: 'sticky', left: 0, background: '#f8fafc', zIndex: 2, minWidth: '40px' }}>#</th>
                  <th style={{ position: 'sticky', left: '40px', background: '#f8fafc', zIndex: 2, minWidth: '200px' }}>Nama Siswa</th>
                  {kriteria.map((k, i) => (
                    <th key={k.kode} style={{ textAlign: 'center', minWidth: '80px' }}>
                      <div style={{ color: COLORS[i % COLORS.length], fontWeight: '700' }}>{k.kode}</div>
                      <div style={{ fontSize: '10px', fontWeight: '500', color: '#94a3b8', whiteSpace: 'nowrap' }}>
                        {k.nama.length > 12 ? k.nama.slice(0, 12) + '…' : k.nama}
                      </div>
                    </th>
                  ))}
                </tr>
                {/* Bobot row */}
                <tr style={{ background: '#eff6ff' }}>
                  <td colSpan={2} style={{ fontWeight: '700', fontSize: '12px', color: '#1e40af', paddingLeft: '12px' }}>
                    Bobot (W)
                  </td>
                  {kriteria.map(k => (
                    <td key={k.kode} style={{ textAlign: 'center', fontWeight: '700', color: '#1e40af', fontSize: '12px' }}>
                      {k.bobot}%
                    </td>
                  ))}
                </tr>
                {/* Max row */}
                <tr style={{ background: '#f0fdf4' }}>
                  <td colSpan={2} style={{ fontWeight: '700', fontSize: '12px', color: '#065f46', paddingLeft: '12px' }}>
                    Nilai MAX
                  </td>
                  {kriteria.map(k => (
                    <td key={k.kode} style={{ textAlign: 'center', fontWeight: '700', color: '#065f46', fontSize: '12px' }}>
                      {stats[k.kode]?.max}
                    </td>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => (
                  <tr key={s.id}>
                    <td style={{ color: '#94a3b8', fontSize: '12px', position: 'sticky', left: 0, background: 'white' }}>{i + 1}</td>
                    <td style={{ position: 'sticky', left: '40px', background: 'white', zIndex: 1 }}>
                      <div style={{ fontWeight: '600', fontSize: '13px', whiteSpace: 'nowrap' }}>{s.nama}</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>{s.no_pendaftaran}</div>
                    </td>
                    {kriteria.map(k => {
                      const val = s.nilai[k.kode] ?? 0;
                      const { bg, color } = cellColor(val, stats[k.kode]?.max || 100);
                      return (
                        <td key={k.kode} style={{ textAlign: 'center' }}>
                          <span style={{
                            background: bg, color: color,
                            padding: '3px 10px', borderRadius: '6px',
                            fontWeight: '700', fontSize: '13px',
                            display: 'inline-block', minWidth: '40px'
                          }}>
                            {val}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Matriks Normalisasi */}
      {activeTab === 'normalisasi' && (
        <div className="card">
          <div className="card-header">
            <h3><BarChart3 size={16} /> Matriks Ternormalisasi (R)</h3>
            <span style={{ fontSize: '12px', color: '#64748b' }}>
              Skala: 0.00 – 1.00
            </span>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th style={{ position: 'sticky', left: 0, background: '#f8fafc', zIndex: 2 }}>#</th>
                  <th style={{ position: 'sticky', left: '40px', background: '#f8fafc', zIndex: 2, minWidth: '200px' }}>Nama Siswa</th>
                  {kriteria.map((k, i) => (
                    <th key={k.kode} style={{ textAlign: 'center', minWidth: '80px' }}>
                      <div style={{ color: COLORS[i % COLORS.length], fontWeight: '700' }}>{k.kode}</div>
                      <div style={{ fontSize: '10px', color: '#94a3b8' }}>
                        {k.jenis === 'benefit' ? '↑ B' : '↓ C'}
                      </div>
                    </th>
                  ))}
                </tr>
                <tr style={{ background: '#eff6ff' }}>
                  <td colSpan={2} style={{ fontWeight: '700', fontSize: '12px', color: '#1e40af', paddingLeft: '12px' }}>
                    Rumus Normalisasi
                  </td>
                  {kriteria.map(k => (
                    <td key={k.kode} style={{ textAlign: 'center', fontSize: '10px', color: '#64748b', fontFamily: 'monospace' }}>
                      {k.jenis === 'benefit' ? 'x/max' : 'min/x'}
                    </td>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => (
                  <tr key={s.id}>
                    <td style={{ color: '#94a3b8', fontSize: '12px', position: 'sticky', left: 0, background: 'white' }}>{i + 1}</td>
                    <td style={{ position: 'sticky', left: '40px', background: 'white', zIndex: 1 }}>
                      <div style={{ fontWeight: '600', fontSize: '13px', whiteSpace: 'nowrap' }}>{s.nama}</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>{s.no_pendaftaran}</div>
                    </td>
                    {kriteria.map(k => {
                      const val = s.normalisasi[k.kode] ?? 0;
                      const { bg, color } = normCellColor(val);
                      return (
                        <td key={k.kode} style={{ textAlign: 'center' }}>
                          <span style={{
                            background: bg, color: color,
                            padding: '3px 8px', borderRadius: '6px',
                            fontWeight: '600', fontSize: '12px',
                            display: 'inline-block', minWidth: '48px',
                            fontFamily: 'monospace'
                          }}>
                            {val.toFixed(3)}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ padding: '12px 20px', borderTop: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', fontSize: '12px' }}>
              {[
                { color: '#d1fae5', text: '#065f46', label: '≥ 0.9 — Sangat Baik' },
                { color: '#dbeafe', text: '#1e40af', label: '0.7–0.9 — Baik' },
                { color: '#fef3c7', text: '#92400e', label: '0.4–0.7 — Cukup' },
                { color: '#fee2e2', text: '#991b1b', label: '< 0.4 — Kurang' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '14px', height: '14px', borderRadius: '4px', background: item.color, border: `1px solid ${item.text}30` }} />
                  <span style={{ color: '#64748b' }}>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Statistik */}
      {activeTab === 'stats' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {kriteria.map((k, i) => {
              const values = calonSiswa.map(s => s.nilai[k.kode] ?? 0);
              const avg = values.reduce((a, b) => a + b, 0) / values.length;
              const max = Math.max(...values);
              const min = Math.min(...values);
              const color = COLORS[i % COLORS.length];

              return (
                <div key={k.id} className="card">
                  <div className="card-body">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                      <div style={{
                        width: '40px', height: '40px', borderRadius: '10px',
                        background: color + '20', color: color,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: '800', fontSize: '14px'
                      }}>
                        {k.kode}
                      </div>
                      <div>
                        <div style={{ fontWeight: '700', fontSize: '13.5px' }}>{k.nama}</div>
                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                          Bobot: {k.bobot}% ({k.jenis})
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                      {[
                        { label: 'Max', value: max, bg: '#d1fae5', color: '#065f46' },
                        { label: 'Min', value: min, bg: '#fee2e2', color: '#991b1b' },
                        { label: 'Rata', value: avg.toFixed(1), bg: '#dbeafe', color: '#1e40af' },
                      ].map(stat => (
                        <div key={stat.label} style={{
                          background: stat.bg, padding: '8px',
                          borderRadius: '8px', textAlign: 'center'
                        }}>
                          <div style={{ fontWeight: '800', fontSize: '16px', color: stat.color }}>{stat.value}</div>
                          <div style={{ fontSize: '10.5px', color: stat.color, opacity: 0.8 }}>{stat.label}</div>
                        </div>
                      ))}
                    </div>
                    {/* Distribusi mini */}
                    <div style={{ marginTop: '12px' }}>
                      <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '6px', fontWeight: '600' }}>
                        DISTRIBUSI NILAI
                      </div>
                      <div style={{ display: 'flex', gap: '2px', height: '30px', alignItems: 'flex-end' }}>
                        {[0, 20, 40, 60, 80].map(threshold => {
                          const count = values.filter(v => v >= threshold && v < threshold + 20).length;
                          const h = values.length > 0 ? (count / values.length) * 100 : 0;
                          return (
                            <div key={threshold} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                              <div style={{
                                width: '100%', height: `${h}%`,
                                background: color, borderRadius: '3px 3px 0 0',
                                minHeight: count > 0 ? '4px' : '0'
                              }} title={`${threshold}-${threshold + 20}: ${count} siswa`} />
                            </div>
                          );
                        })}
                      </div>
                      <div style={{ display: 'flex', gap: '2px', marginTop: '2px' }}>
                        {['0', '20', '40', '60', '80'].map(t => (
                          <div key={t} style={{ flex: 1, fontSize: '9px', color: '#94a3b8', textAlign: 'center' }}>{t}</div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
