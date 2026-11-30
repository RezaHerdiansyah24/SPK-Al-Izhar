import { useState } from 'react';
import { useData } from '../context/DataContext';
import { Settings, Plus, Pencil, Trash2, X, Save, Info, PieChart } from 'lucide-react';
import { PieChart as RePieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

const COLORS = ['#3b82f6','#10b981','#f59e0b','#8b5cf6','#ef4444','#ec4899','#14b8a6','#f97316','#6366f1'];

export default function Kriteria() {
  const { kriteria: kriteriaDB, updateKriteria, loadData, apiOnline } = useData();
  const [kriteria, setKriteria] = useState(null); // null = belum override lokal
  const [modal, setModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState({
    kode: '', nama: '', bobot: '', jenis: 'benefit', deskripsi: ''
  });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Gunakan data dari context, atau override lokal jika ada edit offline
  const activeKriteria = kriteria ?? kriteriaDB;
  const totalBobot = activeKriteria.reduce((s, k) => s + Number(k.bobot), 0);

  const openAdd = () => {
    setEditData(null);
    setForm({ kode: `C${activeKriteria.length + 1}`, nama: '', bobot: '', jenis: 'benefit', deskripsi: '' });
    setModal(true);
  };

  const openEdit = (k) => {
    setEditData(k);
    setForm({ kode: k.kode, nama: k.nama, bobot: k.bobot, jenis: k.jenis, deskripsi: k.deskripsi || '' });
    setModal(true);
  };

  // Hitung sisa bobot yang tersedia (tidak termasuk kriteria yang sedang diedit)
  const bobotTerpakai = activeKriteria
    .filter(k => !editData || k.id !== editData.id)
    .reduce((s, k) => s + Number(k.bobot), 0);
  const sisaBobot = 100 - bobotTerpakai;

  const handleSave = async () => {
    if (!form.nama || !form.bobot || !form.kode) {
      toast.error('Lengkapi semua field yang wajib!');
      return;
    }
    if (Number(form.bobot) <= 0) {
      toast.error('Bobot harus lebih dari 0!');
      return;
    }
    if (Number(form.bobot) > sisaBobot) {
      toast.error(`Bobot melebihi batas! Sisa bobot yang tersedia: ${sisaBobot}%`);
      return;
    }

    if (editData) {
      if (apiOnline) {
        await updateKriteria(editData.id, { ...form, bobot: Number(form.bobot) });
      } else {
        setKriteria(prev => (prev ?? kriteriaDB).map(k =>
          k.id === editData.id ? { ...k, ...form, bobot: Number(form.bobot) } : k
        ));
      }
      toast.success('Kriteria berhasil diperbarui!');
    } else {
      const newK = { id: Date.now().toString(), ...form, bobot: Number(form.bobot), skala: [] };
      setKriteria(prev => [...(prev ?? kriteriaDB), newK]);
      toast.success('Kriteria berhasil ditambahkan!');
    }
    setModal(false);
  };

  const handleDelete = (id) => {
    setKriteria(prev => (prev ?? kriteriaDB).filter(k => k.id !== id));
    setDeleteConfirm(null);
    toast.success('Kriteria berhasil dihapus!');
  };

  const resetDefault = () => {
    setKriteria(null); // reset ke data dari context/DB
    toast.success('Kriteria direset ke data database!');
  };

  const pieData = activeKriteria.map((k, i) => ({
    name: k.kode,
    value: k.bobot,
    label: k.nama,
    color: COLORS[i % COLORS.length]
  }));

  return (
    <div>
      {/* Warning bobot */}
      {totalBobot !== 100 && (
        <div className="alert alert-warning">
          <Info size={16} />
          <div>
            Total bobot saat ini <strong>{totalBobot}%</strong>.
            Untuk hasil SAW yang akurat, total bobot sebaiknya <strong>100%</strong>.
            Sistem akan melakukan normalisasi bobot secara otomatis.
          </div>
        </div>
      )}

      <div className="two-col-layout">
        {/* Tabel Kriteria */}
        <div className="card">
          <div className="card-header">
            <h3><Settings size={16} /> Daftar Kriteria Penilaian</h3>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn btn-secondary btn-sm" onClick={resetDefault}>Reset Default</button>
              <button className="btn btn-primary btn-sm" onClick={openAdd}>
                <Plus size={14} /> Tambah Kriteria
              </button>
            </div>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Kode</th>
                  <th>Nama Kriteria</th>
                  <th>Bobot (%)</th>
                  <th>Porsi</th>
                  <th>Jenis</th>
                  <th>Deskripsi</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {activeKriteria.map((k, i) => (
                  <tr key={k.id}>
                    <td>
                      <span style={{
                        background: COLORS[i % COLORS.length] + '20',
                        color: COLORS[i % COLORS.length],
                        fontWeight: '700',
                        padding: '3px 10px',
                        borderRadius: '6px',
                        fontSize: '12px'
                      }}>
                        {k.kode}
                      </span>
                    </td>
                    <td style={{ fontWeight: '600' }}>{k.nama}</td>
                    <td>
                      <span style={{ fontWeight: '700', fontSize: '15px', color: '#1e40af' }}>
                        {k.bobot}%
                      </span>
                    </td>
                    <td style={{ minWidth: '120px' }}>
                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${k.bobot}%`,
                            background: COLORS[i % COLORS.length]
                          }}
                        />
                      </div>
                      <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '3px' }}>
                        {((k.bobot / totalBobot) * 100).toFixed(1)}% dari total
                      </div>
                    </td>
                    <td>
                      <span className={k.jenis === 'benefit' ? 'badge badge-success' : 'badge badge-warning'}>
                        {k.jenis === 'benefit' ? '↑ Benefit' : '↓ Cost'}
                      </span>
                    </td>
                    <td style={{ maxWidth: '200px', fontSize: '12px', color: '#64748b' }}>
                      {k.deskripsi || '-'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button
                          className="btn btn-secondary btn-icon btn-sm"
                          onClick={() => openEdit(k)}
                          title="Edit"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          className="btn btn-danger btn-icon btn-sm"
                          onClick={() => setDeleteConfirm(k)}
                          title="Hapus"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: '#f8fafc' }}>
                  <td colSpan={2} style={{ fontWeight: '700', textAlign: 'right', color: '#1e293b' }}>
                    Total Bobot
                  </td>
                  <td style={{ fontWeight: '800', color: totalBobot === 100 ? '#10b981' : '#ef4444', fontSize: '16px' }}>
                    {totalBobot}%
                  </td>
                  <td colSpan={4} />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Pie chart */}
        <div className="card">
          <div className="card-header">
            <h3><PieChart size={16} /> Distribusi Bobot</h3>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={250}>
              <RePieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                  labelLine={true}
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v, n, p) => [v + '%', p.payload.label]}
                  contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                />
              </RePieChart>
            </ResponsiveContainer>

            {/* Legend */}
            <div style={{ marginTop: '12px' }}>
              {activeKriteria.map((k, i) => (
                <div key={k.id} style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '5px 0', borderBottom: '1px solid #f0f4ff'
                }}>
                  <div style={{
                    width: '10px', height: '10px', borderRadius: '50%',
                    background: COLORS[i % COLORS.length], flexShrink: 0
                  }} />
                  <span style={{ fontSize: '12px', flex: 1, color: '#475569' }}>{k.nama}</span>
                  <span style={{ fontSize: '12px', fontWeight: '700', color: '#1e40af' }}>{k.bobot}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Form */}
      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3><Settings size={18} /> {editData ? 'Edit Kriteria' : 'Tambah Kriteria'}</h3>
              <button className="btn btn-secondary btn-icon" onClick={() => setModal(false)}>
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label>Kode Kriteria *</label>
                  <input
                    type="text"
                    value={form.kode}
                    onChange={e => setForm({ ...form, kode: e.target.value })}
                    placeholder="C1, C2, ..."
                  />
                </div>
                <div className="form-group">
                  <label>Bobot (%) *</label>
                  <input
                    type="number"
                    min="1"
                    max={sisaBobot}
                    value={form.bobot}
                    onChange={e => setForm({ ...form, bobot: e.target.value })}
                    placeholder={`1 - ${sisaBobot}`}
                  />
                  <div style={{
                    marginTop: '5px',
                    fontSize: '12px',
                    color: Number(form.bobot) > sisaBobot ? '#ef4444' : '#64748b'
                  }}>
                    Terpakai: <strong>{bobotTerpakai}%</strong> &nbsp;|&nbsp;
                    Sisa tersedia: <strong style={{ color: sisaBobot > 0 ? '#10b981' : '#ef4444' }}>{sisaBobot}%</strong>
                    {Number(form.bobot) > sisaBobot && (
                      <span style={{ color: '#ef4444', marginLeft: '8px' }}>
                        ⚠️ Melebihi sisa bobot!
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="form-group">
                <label>Nama Kriteria *</label>
                <input
                  type="text"
                  value={form.nama}
                  onChange={e => setForm({ ...form, nama: e.target.value })}
                  placeholder="Masukkan nama kriteria"
                />
              </div>
              <div className="form-group">
                <label>Jenis Kriteria *</label>
                <select value={form.jenis} onChange={e => setForm({ ...form, jenis: e.target.value })}>
                  <option value="benefit">Benefit (semakin besar semakin baik)</option>
                  <option value="cost">Cost (semakin kecil semakin baik)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Deskripsi</label>
                <textarea
                  rows={3}
                  value={form.deskripsi}
                  onChange={e => setForm({ ...form, deskripsi: e.target.value })}
                  placeholder="Deskripsi kriteria ini..."
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModal(false)}>Batal</button>
              <button className="btn btn-primary" onClick={handleSave}>
                <Save size={14} /> Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3 style={{ color: '#ef4444' }}><Trash2 size={18} /> Hapus Kriteria</h3>
              <button className="btn btn-secondary btn-icon" onClick={() => setDeleteConfirm(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <p>Apakah Anda yakin ingin menghapus kriteria <strong>{deleteConfirm.nama}</strong>?</p>
              <p style={{ color: '#ef4444', fontSize: '13px', marginTop: '8px' }}>
                ⚠️ Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Batal</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm.id)}>
                <Trash2 size={14} /> Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
