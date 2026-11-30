import { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { KRITERIA_DEFAULT } from '../data/dummyData';
import {
  Users, Plus, Pencil, Trash2, X, Save, Search,
  Eye, ChevronDown, ChevronUp, Download
} from 'lucide-react';
import toast from 'react-hot-toast';

const emptyForm = () => ({
  no_pendaftaran: `PSB-2024-${String(Date.now()).slice(-3)}`,
  nama: '', tanggal_lahir: '', jenis_kelamin: 'L',
  asal_sekolah: '', nama_ayah: '', nama_ibu: '',
  telepon: '', email: '',
  nilai: { C1: 0, C2: 0, C3: 0, C4: 0, C5: 0, C6: 0, C7: 0, C8: 0, C9: 0 },
  tanggal_daftar: new Date().toISOString().split('T')[0],
  status: 'Selesai'
});

export default function CalonSiswa() {
  const { calonSiswa: dbData, tambahSiswa, updateSiswa, hapusSiswa, kriteria } = useData();
  const kriteriaList = kriteria.length ? kriteria : kriteriaList;
  const [data, setData] = useState([]);

  // Sync dari context ke state lokal setiap kali dbData berubah
  useEffect(() => { setData(dbData); }, [dbData]);
  const [modal, setModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [search, setSearch] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [detailSiswa, setDetailSiswa] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'no_pendaftaran', dir: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 10;

  const filtered = data
    .filter(s =>
      s.nama.toLowerCase().includes(search.toLowerCase()) ||
      s.no_pendaftaran.toLowerCase().includes(search.toLowerCase()) ||
      s.asal_sekolah.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      const av = a[sortConfig.key] ?? '';
      const bv = b[sortConfig.key] ?? '';
      return sortConfig.dir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });

  const totalPages = Math.ceil(filtered.length / perPage);
  const paged = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  const handleSort = (key) => {
    setSortConfig(prev =>
      prev.key === key ? { ...prev, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }
    );
  };

  const SortIcon = ({ col }) => {
    if (sortConfig.key !== col) return null;
    return sortConfig.dir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />;
  };

  const openAdd = () => {
    setEditData(null);
    setForm(emptyForm());
    setModal(true);
  };

  const openEdit = (s) => {
    setEditData(s);
    setForm({ ...s });
    setModal(true);
  };

  const handleSave = async () => {
    if (!form.nama || !form.no_pendaftaran) {
      toast.error('Nama dan No. Pendaftaran wajib diisi!');
      return;
    }
    if (editData) {
      await updateSiswa(editData.id, form);
      toast.success('Data siswa berhasil diperbarui!');
    } else {
      await tambahSiswa(form);
      toast.success('Data siswa berhasil ditambahkan!');
    }
    setModal(false);
  };

  const handleDelete = async (id) => {
    await hapusSiswa(id);
    setDeleteConfirm(null);
    toast.success('Data siswa berhasil dihapus!');
  };

  const setNilai = (kode, val) => {
    setForm(prev => ({
      ...prev,
      nilai: { ...prev.nilai, [kode]: Number(val) }
    }));
  };

  return (
    <div>
      {/* Summary bar */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {[
          { label: 'Total Pendaftar', value: data.length, color: '#3b82f6' },
          { label: 'Laki-laki', value: data.filter(s => s.jenis_kelamin === 'L').length, color: '#8b5cf6' },
          { label: 'Perempuan', value: data.filter(s => s.jenis_kelamin === 'P').length, color: '#ec4899' },
          { label: 'Anak Alumni', value: data.filter(s => s.nilai.C2 === 100).length, color: '#10b981' },
        ].map(item => (
          <div key={item.label} style={{
            background: 'white',
            border: `2px solid ${item.color}20`,
            borderLeft: `4px solid ${item.color}`,
            borderRadius: '10px',
            padding: '12px 20px',
            flex: '1',
            minWidth: '140px',
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)'
          }}>
            <div style={{ fontSize: '22px', fontWeight: '800', color: item.color }}>{item.value}</div>
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{item.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <h3><Users size={16} /> Data Calon Siswa ({filtered.length})</h3>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                placeholder="Cari nama / no. pendaftaran..."
                value={search}
                onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                style={{ paddingLeft: '32px', width: '240px', padding: '8px 8px 8px 32px' }}
              />
            </div>
            <button className="btn btn-primary btn-sm" onClick={openAdd}>
              <Plus size={14} /> Tambah Siswa
            </button>
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th onClick={() => handleSort('no_pendaftaran')} style={{ cursor: 'pointer' }}>
                  No. Daftar <SortIcon col="no_pendaftaran" />
                </th>
                <th onClick={() => handleSort('nama')} style={{ cursor: 'pointer' }}>
                  Nama Siswa <SortIcon col="nama" />
                </th>
                <th>L/P</th>
                <th className="hide-mobile">Asal Sekolah</th>
                <th className="hide-mobile">Alumni</th>
                <th className="hide-mobile">Saudara</th>
                <th className="hide-mobile">Tgl. Daftar</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <div className="empty-state">
                      <div className="empty-icon">🔍</div>
                      <h3>Data tidak ditemukan</h3>
                      <p>Coba ubah kata kunci pencarian Anda</p>
                    </div>
                  </td>
                </tr>
              ) : paged.map((s, i) => (
                <tr key={s.id}>
                  <td style={{ color: '#94a3b8', fontWeight: '600' }}>
                    {(currentPage - 1) * perPage + i + 1}
                  </td>
                  <td>
                    <span style={{ fontFamily: 'monospace', fontSize: '12px', color: '#1e40af', fontWeight: '600' }}>
                      {s.no_pendaftaran}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontWeight: '600', fontSize: '13.5px' }}>{s.nama}</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>{s.email}</div>
                  </td>
                  <td>
                    <span className={`badge ${s.jenis_kelamin === 'L' ? 'badge-info' : 'badge-purple'}`}>
                      {s.jenis_kelamin === 'L' ? '♂ L' : '♀ P'}
                    </span>
                  </td>
                  <td className="hide-mobile" style={{ fontSize: '12.5px', maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {s.asal_sekolah}
                  </td>
                  <td className="hide-mobile">
                    <span className={`badge ${s.nilai.C2 === 100 ? 'badge-success' : 'badge-gray'}`}>
                      {s.nilai.C2 === 100 ? '✓ Ya' : '✗ Tidak'}
                    </span>
                  </td>
                  <td className="hide-mobile">
                    <span className={`badge ${s.nilai.C3 === 100 ? 'badge-success' : 'badge-gray'}`}>
                      {s.nilai.C3 === 100 ? '✓ Ada' : '✗ Tidak'}
                    </span>
                  </td>
                  <td className="hide-mobile" style={{ fontSize: '12.5px' }}>{s.tanggal_daftar}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button
                        className="btn btn-secondary btn-icon btn-sm"
                        onClick={() => setDetailSiswa(s)}
                        title="Detail"
                      >
                        <Eye size={13} />
                      </button>
                      <button
                        className="btn btn-secondary btn-icon btn-sm"
                        onClick={() => openEdit(s)}
                        title="Edit"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        className="btn btn-danger btn-icon btn-sm"
                        onClick={() => setDeleteConfirm(s)}
                        title="Hapus"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #e2e8f0' }}>
            <span style={{ fontSize: '12.5px', color: '#64748b' }}>
              Menampilkan {(currentPage - 1) * perPage + 1}–{Math.min(currentPage * perPage, filtered.length)} dari {filtered.length}
            </span>
            <div style={{ display: 'flex', gap: '4px' }}>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  onClick={() => setCurrentPage(p)}
                  className={`btn btn-sm ${p === currentPage ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ minWidth: '34px', padding: '5px 8px' }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal Form */}
      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal" style={{ maxWidth: 'min(720px, 100%)' }}>
            <div className="modal-header">
              <h3><Users size={18} /> {editData ? 'Edit Data Siswa' : 'Tambah Calon Siswa'}</h3>
              <button className="btn btn-secondary btn-icon" onClick={() => setModal(false)}>
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              {/* Data Pribadi */}
              <div style={{ fontWeight: '700', fontSize: '13px', color: '#1e40af', marginBottom: '12px', paddingBottom: '6px', borderBottom: '2px solid #dbeafe' }}>
                📋 Data Pribadi
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>No. Pendaftaran *</label>
                  <input type="text" value={form.no_pendaftaran}
                    onChange={e => setForm({ ...form, no_pendaftaran: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Tanggal Daftar</label>
                  <input type="date" value={form.tanggal_daftar}
                    onChange={e => setForm({ ...form, tanggal_daftar: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Nama Lengkap *</label>
                <input type="text" value={form.nama} placeholder="Nama lengkap calon siswa"
                  onChange={e => setForm({ ...form, nama: e.target.value })} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Tanggal Lahir</label>
                  <input type="date" value={form.tanggal_lahir}
                    onChange={e => setForm({ ...form, tanggal_lahir: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Jenis Kelamin</label>
                  <select value={form.jenis_kelamin} onChange={e => setForm({ ...form, jenis_kelamin: e.target.value })}>
                    <option value="L">Laki-laki</option>
                    <option value="P">Perempuan</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Asal Sekolah</label>
                <input type="text" value={form.asal_sekolah} placeholder="Nama SD asal"
                  onChange={e => setForm({ ...form, asal_sekolah: e.target.value })} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Nama Ayah</label>
                  <input type="text" value={form.nama_ayah}
                    onChange={e => setForm({ ...form, nama_ayah: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Nama Ibu</label>
                  <input type="text" value={form.nama_ibu}
                    onChange={e => setForm({ ...form, nama_ibu: e.target.value })} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>No. Telepon</label>
                  <input type="text" value={form.telepon}
                    onChange={e => setForm({ ...form, telepon: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })} />
                </div>
              </div>

              {/* Nilai */}
              <div style={{ fontWeight: '700', fontSize: '13px', color: '#1e40af', margin: '16px 0 12px', paddingBottom: '6px', borderBottom: '2px solid #dbeafe' }}>
                📊 Nilai Penilaian (0-100)
              </div>
              <div className="form-row">
                {kriteriaList.map(k => (
                  <div className="form-group" key={k.kode}>
                    <label>{k.kode}: {k.nama}</label>
                    <input
                      type="number" min="0" max="100"
                      value={form.nilai[k.kode] ?? 0}
                      onChange={e => setNilai(k.kode, e.target.value)}
                    />
                    {k.skala && (
                      <div style={{ fontSize: '10.5px', color: '#94a3b8', marginTop: '3px', lineHeight: '1.5' }}>
                        {k.skala.map((s, i) => (
                          <span key={i} style={{ display: 'block' }}>
                            • {s.nilai}: {s.keterangan}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModal(false)}>Batal</button>
              <button className="btn btn-primary" onClick={handleSave}>
                <Save size={14} /> Simpan Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailSiswa && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDetailSiswa(null)}>
          <div className="modal" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h3><Eye size={18} /> Detail Calon Siswa</h3>
              <button className="btn btn-secondary btn-icon" onClick={() => setDetailSiswa(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{
                background: 'linear-gradient(135deg, #1e40af, #0f766e)',
                borderRadius: '12px', padding: '20px', color: 'white', marginBottom: '20px',
                display: 'flex', alignItems: 'center', gap: '16px'
              }}>
                <div style={{
                  width: '56px', height: '56px', borderRadius: '50%',
                  background: 'rgba(255,255,255,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '22px', fontWeight: '800', flexShrink: 0
                }}>
                  {detailSiswa.nama.split(' ').map(w => w[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <div style={{ fontSize: '17px', fontWeight: '700' }}>{detailSiswa.nama}</div>
                  <div style={{ fontSize: '12.5px', opacity: 0.8 }}>{detailSiswa.no_pendaftaran}</div>
                  <div style={{ fontSize: '12px', opacity: 0.7 }}>{detailSiswa.asal_sekolah}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                {[
                  ['Tanggal Lahir', detailSiswa.tanggal_lahir],
                  ['Jenis Kelamin', detailSiswa.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'],
                  ['Nama Ayah', detailSiswa.nama_ayah],
                  ['Nama Ibu', detailSiswa.nama_ibu],
                  ['Telepon', detailSiswa.telepon],
                  ['Email', detailSiswa.email],
                  ['Tgl. Daftar', detailSiswa.tanggal_daftar],
                  ['Status', detailSiswa.status],
                ].map(([label, value]) => (
                  <div key={label} style={{ padding: '10px', background: '#f8fafc', borderRadius: '8px' }}>
                    <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase' }}>{label}</div>
                    <div style={{ fontSize: '13.5px', fontWeight: '600', marginTop: '2px' }}>{value || '-'}</div>
                  </div>
                ))}
              </div>
              <div style={{ fontWeight: '700', fontSize: '13px', color: '#1e40af', marginBottom: '12px' }}>
                Nilai Penilaian
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '8px' }}>
                {kriteriaList.map(k => (
                  <div key={k.kode} style={{
                    padding: '10px', background: '#f8fafc', borderRadius: '8px',
                    borderLeft: `3px solid ${detailSiswa.nilai[k.kode] >= 80 ? '#10b981' : detailSiswa.nilai[k.kode] >= 50 ? '#f59e0b' : '#ef4444'}`
                  }}>
                    <div style={{ fontSize: '10.5px', color: '#94a3b8', fontWeight: '600' }}>{k.kode}: {k.nama}</div>
                    <div style={{ fontSize: '18px', fontWeight: '800', color: '#1e293b', marginTop: '2px' }}>
                      {detailSiswa.nilai[k.kode] ?? 0}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3 style={{ color: '#ef4444' }}><Trash2 size={18} /> Hapus Data Siswa</h3>
              <button className="btn btn-secondary btn-icon" onClick={() => setDeleteConfirm(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <p>Hapus data <strong>{deleteConfirm.nama}</strong>?</p>
              <p style={{ color: '#ef4444', fontSize: '13px', marginTop: '8px' }}>⚠️ Data tidak dapat dipulihkan.</p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Batal</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm.id)}>
                <Trash2 size={14} /> Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
