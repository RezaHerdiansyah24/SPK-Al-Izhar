export function normalisasiMatriks(calonSiswa, kriteria) {
  // Hitung max dan min tiap kriteria
  const stats = {};
  kriteria.forEach(k => {
    const values = calonSiswa.map(s => s.nilai[k.kode] ?? 0);
    stats[k.kode] = {
      max: Math.max(...values),
      min: Math.min(...values),
    };
  });

  // Normalisasi
  const normalized = calonSiswa.map(siswa => {
    const rij = {};
    kriteria.forEach(k => {
      const xij = siswa.nilai[k.kode] ?? 0;
      const { max, min } = stats[k.kode];
      if (k.jenis === 'benefit') {
        rij[k.kode] = max === 0 ? 0 : parseFloat((xij / max).toFixed(6));
      } else {
        // cost
        rij[k.kode] = xij === 0 ? 0 : parseFloat((min / xij).toFixed(6));
      }
    });
    return {
      ...siswa,
      normalisasi: rij,
    };
  });

  return { normalized, stats };
}

export function hitungPreferensi(normalizedData, kriteria) {
  // Hitung total bobot
  const totalBobot = kriteria.reduce((sum, k) => sum + k.bobot, 0);

  return normalizedData.map(siswa => {
    let Vi = 0;
    const detail = {};

    kriteria.forEach(k => {
      const w = k.bobot / totalBobot; // normalisasi bobot agar total = 1
      const r = siswa.normalisasi[k.kode] ?? 0;
      const kontribusi = w * r;
      Vi += kontribusi;
      detail[k.kode] = {
        bobot: k.bobot,
        bobotNormal: parseFloat(w.toFixed(6)),
        nilaiNormal: r,
        kontribusi: parseFloat(kontribusi.toFixed(6)),
      };
    });

    return {
      ...siswa,
      Vi: parseFloat(Vi.toFixed(6)),
      detailKontribusi: detail,
    };
  });
}

export function rankingDanCutOff(hasilSAW, cutOff, kuota) {
  // Sort berdasarkan Vi descending
  const ranked = [...hasilSAW]
    .sort((a, b) => b.Vi - a.Vi)
    .map((siswa, idx) => ({
      ...siswa,
      ranking: idx + 1,
      lulus: kuota
        ? idx < kuota && siswa.Vi >= cutOff
        : siswa.Vi >= cutOff,
    }));

  return ranked;
}

export function prosesSAW(calonSiswa, kriteria, cutOff = 0.5, kuota = null) {
  if (!calonSiswa.length || !kriteria.length) return [];

  const { normalized, stats } = normalisasiMatriks(calonSiswa, kriteria);
  const withPreferensi = hitungPreferensi(normalized, kriteria);
  const result = rankingDanCutOff(withPreferensi, cutOff, kuota);

  return result;
}

export function hitungStatistik(hasilSAW) {
  if (!hasilSAW.length) return null;

  const values = hasilSAW.map(s => s.Vi);
  const lulus = hasilSAW.filter(s => s.lulus);
  const tidakLulus = hasilSAW.filter(s => !s.lulus);

  return {
    total: hasilSAW.length,
    totalLulus: lulus.length,
    totalTidakLulus: tidakLulus.length,
    nilaiTertinggi: Math.max(...values),
    nilaiTerendah: Math.min(...values),
    nilaiRataRata: values.reduce((a, b) => a + b, 0) / values.length,
  };
}

export function formatNilai(nilai) {
  return `${(nilai * 100).toFixed(2)}%`;
}

export function getColorByNilai(nilai) {
  if (nilai >= 0.8) return '#10b981';
  if (nilai >= 0.6) return '#3b82f6';
  if (nilai >= 0.4) return '#f59e0b';
  return '#ef4444';
}
