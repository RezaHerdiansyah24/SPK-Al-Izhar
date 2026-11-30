import { useMemo, useState } from 'react';
import { useData } from '../context/DataContext';
import { prosesSAW, hitungStatistik, formatNilai } from '../utils/sawCalculation';
import { Calculator, Info, ChevronDown, ChevronUp, BookOpen } from 'lucide-react';

const COLORS = ['#3b82f6','#10b981','#f59e0b','#8b5cf6','#ef4444','#ec4899','#14b8a6','#f97316','#6366f1'];

export default function Perhitungan() {
  const { kriteria, calonSiswa, simpanHasil, apiOnline } = useData();
  const [cutOff, setCutOff] = useState(0.55);
  const [kuota, setKuota] = useState(25);
  const [expandedRow, setExpandedRow] = useState(null);
  const [activeStep, setActiveStep] = useState('langkah1');
  const [saving, setSaving] = useState(false);

  const hasil = useMemo(() =>
    kriteria.length && calonSiswa.length
      ? prosesSAW(calonSiswa, kriteria, cutOff, kuota)
      : [],
    [calonSiswa, kriteria, cutOff, kuota]
  );

  const statistik = useMemo(() => hitungStatistik(hasil), [hasil]);
  const totalBobot = kriteria.reduce((s, k) => s + k.bobot, 0);

  const handleSimpanHasil = async () => {
    if (!apiOnline) { return; }
    setSaving(true);
    await simpanHasil(hasil, cutOff, kuota);
    setSaving(false);
  };

  const steps = [
    { key: 'langkah1', label: '1. Matriks Keputusan', icon: '📋' },
    { key: 'langkah2', label: '2. Normalisasi (R)', icon: '📐' },
    { key: 'langkah3', label: '3. Nilai Preferensi (Vi)', icon: '🧮' },
    { key: 'langkah4', label: '4. Ranking & Cut-Off', icon: '🏆' },
  ];

  return (
    <div>
      {/* Parameter Panel */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="card-header">
          <h3><Calculator size={16} /> Parameter Perhitungan SAW</h3>
        </div>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '600' }}>
                Nilai Cut-Off (0.00 - 1.00)
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <input
                  type="range" min="0" max="1" step="0.01"
                  value={cutOff}
                  onChange={e => setCutOff(Number(e.target.value))}
                  style={{ flex: 1, accentColor: '#3b82f6' }}
                />
                <input
                  type="number" min="0" max="1" step="0.01"
                  value={cutOff}
                  onChange={e => setCutOff(Number(e.target.value))}
                  style={{ width: '80px' }}
                />
              </div>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                = {(cutOff * 100).toFixed(0)}% nilai minimum untuk lulus
              </div>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '600' }}>
                Kuota Penerimaan (siswa)
              </label>
              <input
                type="number" min="1"
                value={kuota}
                onChange={e => setKuota(Number(e.target.value))}
              />
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                Maksimal siswa yang diterima
              </div>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '600' }}>
                Total Pendaftar
              </label>
              <div style={{ fontSize: '26px', fontWeight: '800', color: '#3b82f6' }}>{calonSiswa.length}</div>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '600' }}>
                Hasil: Lulus / Tidak Lulus
              </label>
              <div className="badge-pair">
                <div style={{
                  background: '#d1fae5', color: '#065f46', padding: '8px 16px',
                  borderRadius: '8px', fontWeight: '800', fontSize: '18px'
                }}>
                  ✓ {statistik?.totalLulus}
                </div>
                <div style={{
                  background: '#fee2e2', color: '#991b1b', padding: '8px 16px',
                  borderRadius: '8px', fontWeight: '800', fontSize: '18px'
                }}>
                  ✗ {statistik?.totalTidakLulus}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Step Tabs */}
      <div className="tab-bar">
        {steps.map(s => (
          <button
            key={s.key}
            onClick={() => setActiveStep(s.key)}
            className={`btn ${activeStep === s.key ? 'btn-primary' : 'btn-secondary'}`}
          >
            {s.icon} {s.label}
          </button>
        ))}
      </div>

      {/* Langkah 1: Bobot & Kriteria */}
      {activeStep === 'langkah1' && (
        <div className="card">
          <div className="card-header">
            <h3><BookOpen size={16} /> Langkah 1: Bobot Kriteria & Matriks Awal</h3>
          </div>
          <div className="card-body">
            <div className="alert alert-info" style={{ marginBottom: '16px' }}>
              <Info size={16} />
              <div>
                <strong>SAW Step 1:</strong> Tentukan bobot setiap kriteria (W) dan normalisasi bobot agar totalnya = 1.
                <br/>
                Bobot ternormalisasi: <code>w_j = W_j / ΣW</code>
              </div>
            </div>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Nama Kriteria</th>
                    <th>Jenis</th>
                    <th>Bobot (W)</th>
                    <th>Bobot Normal (w_j)</th>
                    <th>Porsi</th>
                  </tr>
                </thead>
                <tbody>
                  {kriteria.map((k, i) => {
                    const wNormal = k.bobot / totalBobot;
                    return (
                      <tr key={k.id}>
                        <td>
                          <span style={{
                            background: COLORS[i % COLORS.length] + '20',
                            color: COLORS[i % COLORS.length],
                            fontWeight: '700', padding: '3px 10px',
                            borderRadius: '6px', fontSize: '12px'
                          }}>
                            {k.kode}
                          </span>
                        </td>
                        <td style={{ fontWeight: '600' }}>{k.nama}</td>
                        <td>
                          <span className={k.jenis === 'benefit' ? 'badge badge-success' : 'badge badge-warning'}>
                            {k.jenis}
                          </span>
                        </td>
                        <td><strong>{k.bobot}%</strong></td>
                        <td style={{ fontFamily: 'monospace', color: '#1e40af', fontWeight: '700' }}>
                          {k.bobot}/{totalBobot} = <strong>{wNormal.toFixed(4)}</strong>
                        </td>
                        <td style={{ minWidth: '120px' }}>
                          <div className="progress-bar">
                            <div
                              className="progress-fill"
                              style={{ width: `${k.bobot}%`, background: COLORS[i % COLORS.length] }}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  <tr style={{ background: '#eff6ff', fontWeight: '700' }}>
                    <td colSpan={3} style={{ textAlign: 'right', color: '#1e40af' }}>Total</td>
                    <td style={{ color: '#1e40af' }}>{totalBobot}%</td>
                    <td style={{ color: '#10b981', fontFamily: 'monospace' }}>
                      {(kriteria.reduce((s, k) => s + k.bobot / totalBobot, 0)).toFixed(4)} ≈ 1.0
                    </td>
                    <td />
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Langkah 2: Normalisasi */}
      {activeStep === 'langkah2' && (
        <div className="card">
          <div className="card-header">
            <h3><Calculator size={16} /> Langkah 2: Normalisasi Matriks (r_ij)</h3>
          </div>
          <div className="card-body">
            <div className="alert alert-info" style={{ marginBottom: '16px' }}>
              <Info size={16} />
              <div>
                <strong>Rumus:</strong> Benefit: <code>r_ij = x_ij / max(x_j)</code> &nbsp;|&nbsp;
                Cost: <code>r_ij = min(x_j) / x_ij</code>
                <br/>
                Nilai normalisasi berkisar antara <strong>0.000 – 1.000</strong>
              </div>
            </div>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th style={{ minWidth: '180px' }}>Nama</th>
                    {kriteria.map((k, i) => (
                      <th key={k.kode} style={{ textAlign: 'center', minWidth: '72px' }}>
                        <div style={{ color: COLORS[i % COLORS.length], fontWeight: '700' }}>{k.kode}</div>
                        <div style={{ fontSize: '9px', color: '#94a3b8' }}>{k.jenis[0].toUpperCase()}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {hasil.map((s, i) => (
                    <tr key={s.id}>
                      <td style={{ color: '#94a3b8', fontSize: '12px' }}>{i + 1}</td>
                      <td style={{ fontWeight: '600', fontSize: '13px' }}>{s.nama}</td>
                      {kriteria.map(k => {
                        const val = s.normalisasi[k.kode] ?? 0;
                        const bg = val >= 0.9 ? '#d1fae5' : val >= 0.7 ? '#dbeafe' : val >= 0.4 ? '#fef3c7' : '#fee2e2';
                        const color = val >= 0.9 ? '#065f46' : val >= 0.7 ? '#1e40af' : val >= 0.4 ? '#92400e' : '#991b1b';
                        return (
                          <td key={k.kode} style={{ textAlign: 'center' }}>
                            <span style={{
                              background: bg, color: color,
                              padding: '2px 6px', borderRadius: '5px',
                              fontWeight: '600', fontSize: '11.5px',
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
          </div>
        </div>
      )}

      {/* Langkah 3: Nilai Preferensi */}
      {activeStep === 'langkah3' && (
        <div className="card">
          <div className="card-header">
            <h3><Calculator size={16} /> Langkah 3: Nilai Preferensi (Vi = Σ w_j × r_ij)</h3>
          </div>
          <div className="card-body">
            <div className="alert alert-info" style={{ marginBottom: '16px' }}>
              <Info size={16} />
              <div>
                <strong>Rumus:</strong> <code>V_i = Σ(w_j × r_ij)</code> &nbsp;—&nbsp;
                Klik baris untuk melihat detail kontribusi tiap kriteria.
              </div>
            </div>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Nama Siswa</th>
                    {kriteria.map((k, i) => (
                      <th key={k.kode} style={{ textAlign: 'center', minWidth: '72px' }}>
                        <div style={{ color: COLORS[i % COLORS.length] }}>{k.kode}</div>
                        <div style={{ fontSize: '9px', color: '#94a3b8' }}>w×r</div>
                      </th>
                    ))}
                    <th style={{ textAlign: 'center' }}>Vi</th>
                    <th>Detail</th>
                  </tr>
                </thead>
                <tbody>
                  {hasil.map((s, i) => (
                    <>
                      <tr key={s.id} style={{ background: expandedRow === s.id ? '#f8faff' : undefined }}>
                        <td style={{ color: '#94a3b8', fontSize: '12px' }}>{i + 1}</td>
                        <td style={{ fontWeight: '600', fontSize: '13px' }}>{s.nama}</td>
                        {kriteria.map(k => {
                          const kontribusi = s.detailKontribusi[k.kode]?.kontribusi ?? 0;
                          return (
                            <td key={k.kode} style={{ textAlign: 'center', fontFamily: 'monospace', fontSize: '11.5px', color: '#475569' }}>
                              {kontribusi.toFixed(4)}
                            </td>
                          );
                        })}
                        <td style={{ textAlign: 'center' }}>
                          <span style={{
                            background: s.lulus ? '#d1fae5' : '#fee2e2',
                            color: s.lulus ? '#065f46' : '#991b1b',
                            fontWeight: '800', fontSize: '14px',
                            padding: '4px 10px', borderRadius: '8px',
                            fontFamily: 'monospace'
                          }}>
                            {(s.Vi * 100).toFixed(3)}%
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn btn-secondary btn-icon btn-sm"
                            onClick={() => setExpandedRow(expandedRow === s.id ? null : s.id)}
                          >
                            {expandedRow === s.id ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                          </button>
                        </td>
                      </tr>
                      {expandedRow === s.id && (
                        <tr key={`detail-${s.id}`} style={{ background: '#f0f6ff' }}>
                          <td colSpan={kriteria.length + 4} style={{ padding: '0' }}>
                            <div style={{ padding: '16px 20px' }}>
                              <div style={{ fontWeight: '700', fontSize: '13px', marginBottom: '10px', color: '#1e40af' }}>
                                Detail Kontribusi: {s.nama}
                              </div>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                {kriteria.map((k, ki) => {
                                  const detail = s.detailKontribusi[k.kode];
                                  return (
                                    <div key={k.kode} style={{
                                      background: 'white', borderRadius: '10px', padding: '12px',
                                      minWidth: '160px', border: `2px solid ${COLORS[ki % COLORS.length]}20`,
                                      borderTop: `3px solid ${COLORS[ki % COLORS.length]}`
                                    }}>
                                      <div style={{ fontWeight: '700', color: COLORS[ki % COLORS.length], fontSize: '13px' }}>{k.kode}: {k.nama}</div>
                                      <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                                        Nilai asli: <strong>{s.nilai[k.kode] ?? 0}</strong>
                                      </div>
                                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                                        r_ij: <strong style={{ fontFamily: 'monospace' }}>{detail?.nilaiNormal?.toFixed(4)}</strong>
                                      </div>
                                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                                        w_j: <strong>{detail?.bobot}%</strong> = {detail?.bobotNormal?.toFixed(4)}
                                      </div>
                                      <div style={{
                                        marginTop: '6px', fontSize: '12px', fontWeight: '700',
                                        color: '#1e40af', fontFamily: 'monospace',
                                        background: '#eff6ff', padding: '4px 8px', borderRadius: '6px'
                                      }}>
                                        {detail?.bobotNormal?.toFixed(4)} × {detail?.nilaiNormal?.toFixed(4)} = {detail?.kontribusi?.toFixed(4)}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                              <div style={{
                                marginTop: '12px', padding: '10px 16px',
                                background: s.lulus ? '#d1fae5' : '#fee2e2',
                                borderRadius: '8px', display: 'inline-flex', alignItems: 'center', gap: '8px'
                              }}>
                                <span style={{ fontWeight: '700', fontSize: '14px', color: s.lulus ? '#065f46' : '#991b1b' }}>
                                  Vi = {(s.Vi * 100).toFixed(4)}%
                                </span>
                                <span style={{ fontSize: '12px', color: s.lulus ? '#065f46' : '#991b1b' }}>
                                  {s.lulus ? '≥' : '<'} Cut-off {(cutOff * 100).toFixed(0)}% → {s.lulus ? '✓ LULUS' : '✗ TIDAK LULUS'}
                                </span>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Langkah 4: Ranking */}
      {activeStep === 'langkah4' && (
        <div className="card">
          <div className="card-header">
            <h3>🏆 Langkah 4: Hasil Ranking & Penentuan Cut-Off</h3>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span className="badge badge-info">Cut-off: {(cutOff * 100).toFixed(0)}%</span>
              <span className="badge badge-gray">Kuota: {kuota}</span>
              {apiOnline && (
                <button
                  className="btn btn-success btn-sm"
                  onClick={handleSimpanHasil}
                  disabled={saving || !hasil.length}
                >
                  {saving ? <span className="spinner" /> : '💾'} Simpan ke DB
                </button>
              )}
            </div>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th style={{ textAlign: 'center' }}>Rank</th>
                  <th>No. Daftar</th>
                  <th>Nama Siswa</th>
                  <th style={{ textAlign: 'center' }}>Vi (Nilai)</th>
                  <th style={{ textAlign: 'center' }}>Vi (%)</th>
                  <th>Progress</th>
                  <th style={{ textAlign: 'center' }}>Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {hasil.map((s, i) => {
                  const isCutoffRow = i > 0 && !s.lulus && hasil[i - 1]?.lulus;
                  return (
                    <>
                      {isCutoffRow && (
                        <tr key={`cutoff-${i}`}>
                          <td colSpan={7} style={{ padding: '0' }}>
                            <div style={{
                              background: 'linear-gradient(90deg, #ef444420, #ef444410)',
                              border: '2px dashed #ef4444',
                              textAlign: 'center', padding: '8px',
                              fontSize: '12.5px', fontWeight: '700', color: '#991b1b'
                            }}>
                              ── ─ ─ ─ ─ ─ ─ BATAS CUT-OFF: {(cutOff * 100).toFixed(0)}% ─ ─ ─ ─ ─ ─ ──
                            </div>
                          </td>
                        </tr>
                      )}
                      <tr key={s.id} style={{ background: s.lulus ? '#f0fdf4' : '#fff8f8' }}>
                        <td style={{ textAlign: 'center' }}>
                          <div className={`rank-number rank-${i < 3 ? i + 1 : 'other'}`} style={{ margin: '0 auto' }}>
                            {s.ranking}
                          </div>
                        </td>
                        <td style={{ fontFamily: 'monospace', fontSize: '12px', color: '#1e40af' }}>
                          {s.no_pendaftaran}
                        </td>
                        <td style={{ fontWeight: '600' }}>{s.nama}</td>
                        <td style={{ textAlign: 'center', fontFamily: 'monospace', fontWeight: '700', fontSize: '14px' }}>
                          {s.Vi.toFixed(6)}
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: '800', color: s.lulus ? '#065f46' : '#991b1b', fontSize: '15px' }}>
                          {(s.Vi * 100).toFixed(2)}%
                        </td>
                        <td style={{ minWidth: '140px' }}>
                          <div className="progress-bar">
                            <div
                              className="progress-fill"
                              style={{
                                width: `${s.Vi * 100}%`,
                                background: s.lulus
                                  ? 'linear-gradient(90deg, #10b981, #059669)'
                                  : 'linear-gradient(90deg, #ef4444, #dc2626)'
                              }}
                            />
                          </div>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <span className={`badge ${s.lulus ? 'badge-success' : 'badge-danger'}`}>
                            {s.lulus ? '✓ DITERIMA' : '✗ TIDAK DITERIMA'}
                          </span>
                        </td>
                      </tr>
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Statistik */}
          {statistik && (
            <div style={{ padding: '20px', borderTop: '1px solid #e2e8f0' }}>
              <div style={{ fontWeight: '700', fontSize: '13px', marginBottom: '12px', color: '#1e40af' }}>
                📊 Statistik Hasil SAW
              </div>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {[
                  { label: 'Total', value: statistik.total, bg: '#dbeafe', color: '#1e40af' },
                  { label: 'Diterima', value: statistik.totalLulus, bg: '#d1fae5', color: '#065f46' },
                  { label: 'Tidak', value: statistik.totalTidakLulus, bg: '#fee2e2', color: '#991b1b' },
                  { label: 'Nilai Max', value: (statistik.nilaiTertinggi * 100).toFixed(2) + '%', bg: '#ede9fe', color: '#5b21b6' },
                  { label: 'Nilai Min', value: (statistik.nilaiTerendah * 100).toFixed(2) + '%', bg: '#fef3c7', color: '#92400e' },
                  { label: 'Rata-rata', value: (statistik.nilaiRataRata * 100).toFixed(2) + '%', bg: '#ecfdf5', color: '#065f46' },
                ].map(item => (
                  <div key={item.label} style={{
                    background: item.bg, padding: '12px 18px',
                    borderRadius: '10px', textAlign: 'center', minWidth: '100px'
                  }}>
                    <div style={{ fontSize: '20px', fontWeight: '800', color: item.color }}>{item.value}</div>
                    <div style={{ fontSize: '11px', color: item.color, opacity: 0.8 }}>{item.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
