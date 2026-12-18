import { supabase } from './supabase';

// ─── Helper: ambil tahun ajaran aktif ───────────────────────
async function getTahunAjaranAktif() {
  const { data, error } = await supabase
    .from('tb_tahun_ajaran')
    .select('id, tahun, kuota')
    .eq('status', 'Aktif')
    .limit(1)
    .single();
  if (error) throw new Error(error.message);
  return data;
}

// ─── KRITERIA ────────────────────────────────────────────────
export const kriteriaAPI = {
  getAll: async () => {
    const { data, error } = await supabase
      .from('tb_kriteria')
      .select('id, kode, nama, bobot, jenis, deskripsi, urutan')
      .eq('aktif', true)
      .order('urutan');
    if (error) throw new Error(error.message);
    return { data };
  },

  update: async (id, payload) => {
    const { error } = await supabase
      .from('tb_kriteria')
      .update({
        nama:      payload.nama,
        bobot:     payload.bobot,
        jenis:     payload.jenis,
        deskripsi: payload.deskripsi,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);
    if (error) throw new Error(error.message);
    return { success: true };
  },
};

// ─── CALON SISWA ─────────────────────────────────────────────
export const calonSiswaAPI = {
  getAll: async () => {
    const ta = await getTahunAjaranAktif();

    // Ambil calon siswa
    const { data: siswa, error: errSiswa } = await supabase
      .from('tb_calon_siswa')
      .select('id, id_tahun_ajaran, no_pendaftaran, nama, tanggal_lahir, jenis_kelamin, asal_sekolah, nama_ayah, nama_ibu, telepon, email, tanggal_daftar, status')
      .eq('id_tahun_ajaran', ta.id)
      .order('no_pendaftaran');
    if (errSiswa) throw new Error(errSiswa.message);
    if (!siswa.length) return { data: [] };

    // Ambil semua nilai sekaligus
    const idList = siswa.map(s => s.id);
    const { data: nilaiRows, error: errNilai } = await supabase
      .from('tb_nilai')
      .select('id_calon_siswa, nilai, tb_kriteria(kode)')
      .in('id_calon_siswa', idList);
    if (errNilai) throw new Error(errNilai.message);

    // Kelompokkan nilai per siswa
    const nilaiMap = {};
    nilaiRows.forEach(row => {
      if (!nilaiMap[row.id_calon_siswa]) nilaiMap[row.id_calon_siswa] = {};
      nilaiMap[row.id_calon_siswa][row.tb_kriteria.kode] = Number(row.nilai);
    });

    const data = siswa.map(s => ({
      ...s,
      nilai: nilaiMap[s.id] || {},
    }));

    return { data };
  },

  create: async (payload) => {
    const ta = await getTahunAjaranAktif();
    const { nilai, ...siswaData } = payload;

    // Insert calon siswa
    const { data: inserted, error } = await supabase
      .from('tb_calon_siswa')
      .insert({ ...siswaData, id_tahun_ajaran: ta.id, status: 'Selesai' })
      .select('id')
      .single();
    if (error) throw new Error(error.message);

    // Insert nilai per kriteria
    if (nilai && Object.keys(nilai).length) {
      const { data: kriteria } = await supabase
        .from('tb_kriteria')
        .select('id, kode')
        .eq('aktif', true);

      const nilaiRows = kriteria.map(k => ({
        id_calon_siswa: inserted.id,
        id_kriteria:    k.id,
        nilai:          nilai[k.kode] ?? 0,
      }));

      const { error: errNilai } = await supabase
        .from('tb_nilai')
        .insert(nilaiRows);
      if (errNilai) throw new Error(errNilai.message);
    }

    return { success: true, id: inserted.id };
  },

  update: async (id, payload) => {
    const { nilai, ...siswaData } = payload;

    // Update data siswa
    const { error } = await supabase
      .from('tb_calon_siswa')
      .update({ ...siswaData, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw new Error(error.message);

    // Upsert nilai
    if (nilai && Object.keys(nilai).length) {
      const { data: kriteria } = await supabase
        .from('tb_kriteria')
        .select('id, kode')
        .eq('aktif', true);

      const nilaiRows = kriteria.map(k => ({
        id_calon_siswa: id,
        id_kriteria:    k.id,
        nilai:          nilai[k.kode] ?? 0,
        updated_at:     new Date().toISOString(),
      }));

      const { error: errNilai } = await supabase
        .from('tb_nilai')
        .upsert(nilaiRows, { onConflict: 'id_calon_siswa,id_kriteria' });
      if (errNilai) throw new Error(errNilai.message);
    }

    return { success: true };
  },

  delete: async (id) => {
    const { error } = await supabase
      .from('tb_calon_siswa')
      .delete()
      .eq('id', id);
    if (error) throw new Error(error.message);
    return { success: true };
  },
};

// ─── HASIL SAW ───────────────────────────────────────────────
export const hasilAPI = {
  save: async (payload) => {
    const ta = await getTahunAjaranAktif();

    // Hapus hasil lama
    await supabase
      .from('tb_hasil_saw')
      .delete()
      .eq('id_tahun_ajaran', ta.id);

    // Insert hasil baru
    const rows = payload.hasil.map(h => ({
      id_tahun_ajaran:  ta.id,
      id_calon_siswa:   h.id_calon_siswa,
      nilai_vi:         h.nilai_vi,
      ranking:          h.ranking,
      cutoff:           payload.cutoff,
      kuota:            payload.kuota,
      status_kelulusan: h.lulus ? 'Lulus' : 'Tidak Lulus',
    }));

    const { error } = await supabase.from('tb_hasil_saw').insert(rows);
    if (error) throw new Error(error.message);
    return { success: true };
  },

  getAll: async () => {
    const { data, error } = await supabase
      .from('tb_hasil_saw')
      .select(`
        ranking, nilai_vi, cutoff, kuota, status_kelulusan, tanggal_hitung,
        tb_calon_siswa(no_pendaftaran, nama, jenis_kelamin, asal_sekolah)
      `)
      .order('ranking');
    if (error) throw new Error(error.message);
    return { data };
  },
};

// ─── TAHUN AJARAN ─────────────────────────────────────────────
export const tahunAjaranAPI = {
  getAll: async () => {
    const { data, error } = await supabase
      .from('tb_tahun_ajaran')
      .select('id, tahun, status, kuota')
      .order('tahun', { ascending: false });
    if (error) throw new Error(error.message);
    return { data };
  },
};

// ─── AUTH ────────────────────────────────────────────────────
export const authAPI = {
  login: async (username, password) => {
    const { data, error } = await supabase
      .from('tb_users')
      .select('id, username, nama, role, email')
      .eq('username', username)
      .eq('password', password)
      .eq('aktif', true)
      .single();
    if (error || !data) throw new Error('Username atau password salah');
    return { data };
  },
};

// ─── Health check (tidak relevan lagi, tapi dipertahankan) ───
export const healthCheck = async () => {
  const { error } = await supabase.from('tb_kriteria').select('id').limit(1);
  return { success: !error };
};
