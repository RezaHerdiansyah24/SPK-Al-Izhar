import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { kriteriaAPI, calonSiswaAPI, hasilAPI } from '../services/api';
import { KRITERIA_DEFAULT, CALON_SISWA_DEFAULT } from '../data/dummyData';
import toast from 'react-hot-toast';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [kriteria,   setKriteria]   = useState([]);
  const [calonSiswa, setCalonSiswa] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [apiOnline,  setApiOnline]  = useState(null);

  // ─── Load data dari Supabase, fallback ke dummy ───
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [krRes, csRes] = await Promise.all([
        kriteriaAPI.getAll(),
        calonSiswaAPI.getAll(),
      ]);
      setKriteria(krRes.data);
      setCalonSiswa(csRes.data);
      setApiOnline(true);
    } catch (err) {
      console.warn('Supabase error, fallback ke dummy:', err.message);
      setKriteria(KRITERIA_DEFAULT);
      setCalonSiswa(CALON_SISWA_DEFAULT);
      setApiOnline(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // ─── CRUD Calon Siswa ───
  const tambahSiswa = async (data) => {
    const res = await calonSiswaAPI.create(data);
    await loadData();
    return res;
  };

  const updateSiswa = async (id, data) => {
    const res = await calonSiswaAPI.update(id, data);
    await loadData();
    return res;
  };

  const hapusSiswa = async (id) => {
    const res = await calonSiswaAPI.delete(id);
    await loadData();
    return res;
  };

  // ─── Update kriteria ───
  const updateKriteria = async (id, data) => {
    const res = await kriteriaAPI.update(id, data);
    await loadData();
    return res;
  };

  // ─── Simpan hasil SAW ───
  const simpanHasil = async (hasilSAW, cutoff, kuota) => {
    try {
      const payload = {
        hasil: hasilSAW.map(s => ({
          id_calon_siswa: s.id,
          nilai_vi:       s.Vi,
          ranking:        s.ranking,
          lulus:          s.lulus,
        })),
        cutoff,
        kuota,
      };
      await hasilAPI.save(payload);
      toast.success('Hasil SAW berhasil disimpan ke database!');
    } catch (err) {
      toast.error('Gagal simpan hasil: ' + err.message);
    }
  };

  return (
    <DataContext.Provider value={{
      kriteria, setKriteria,
      calonSiswa, setCalonSiswa,
      loading, apiOnline,
      loadData,
      tambahSiswa, updateSiswa, hapusSiswa,
      updateKriteria, simpanHasil,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
};
