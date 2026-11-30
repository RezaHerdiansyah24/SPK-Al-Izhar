# SPK Penerimaan Siswa Baru Al-Izhar Pondok Labu
### Sistem Pendukung Keputusan Metode Simple Additive Weighting (SAW)

---

## 🚀 Cara Menjalankan

### 1. Install Dependencies (hanya pertama kali)
```bash
npm install
```

### 2. Jalankan Development Server
```bash
npm run dev
```
Buka browser: **http://localhost:5173**

---

## 🔐 Akun Login Demo

| Username | Password     | Role    |
|----------|-------------|---------|
| admin    | admin123    | Admin   |
| panitia  | panitia123  | Panitia |
| kepsek   | kepsek123   | Viewer  |

---

## 📁 Struktur Folder

```
spk-alzhar/
├── src/
│   ├── components/
│   │   ├── Layout.jsx       # Layout utama dengan sidebar
│   │   └── Sidebar.jsx      # Navigasi sidebar
│   ├── context/
│   │   └── AuthContext.jsx  # State management autentikasi
│   ├── data/
│   │   └── dummyData.js     # Data dummy (30 calon siswa)
│   ├── pages/
│   │   ├── Login.jsx        # Halaman login
│   │   ├── Dashboard.jsx    # Dashboard dengan chart
│   │   ├── Kriteria.jsx     # Manajemen kriteria & bobot
│   │   ├── CalonSiswa.jsx   # Data calon siswa & input nilai
│   │   ├── Matriks.jsx      # Matriks keputusan & normalisasi
│   │   ├── Perhitungan.jsx  # Langkah perhitungan SAW
│   │   └── Laporan.jsx      # Laporan & penentuan cut-off
│   ├── utils/
│   │   └── sawCalculation.js # Logika perhitungan SAW
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css            # Global styles
├── database/
│   └── schema_and_data.sql  # Script SQL Server lengkap
└── README.md
```

---

## 🗄️ Database SQL Server

File: `database/database.sql`

**Server:** `DESKTOP-HC6VSF5`  
**Database:** `SCHEMA_SPK`

### Tabel yang dibuat:
- `tb_users` — Akun pengguna sistem
- `tb_tahun_ajaran` — Data tahun ajaran
- `tb_kriteria` — Kriteria & bobot SAW
- `tb_skala_nilai` — Rubrik penilaian per kriteria
- `tb_calon_siswa` — Data pendaftar (**100 data dummy**)
- `tb_nilai` — Nilai calon siswa per kriteria (900 baris)
- `tb_hasil_saw` — Hasil perhitungan SAW
- `tb_log_aktivitas` — Audit trail

### Cara eksekusi di SSMS:
1. Buka SQL Server Management Studio
2. Connect ke server `DESKTOP-HC6VSF5`
3. Buka file `database/database.sql`
4. Jalankan (F5) — database `SCHEMA_SPK` dibuat otomatis

---

## 📊 Kriteria Penilaian (9 Kriteria)

| Kode | Nama Kriteria         | Bobot | Jenis   |
|------|-----------------------|-------|---------|
| C1   | Tes Akademik          | 30%   | Benefit |
| C2   | Orang Tua Alumni      | 10%   | Benefit |
| C3   | Faktor Saudara        | 8%    | Benefit |
| C4   | Kontribusi Pendidikan | 12%   | Benefit |
| C5   | Prestasi              | 10%   | Benefit |
| C6   | Nilai Rapor           | 15%   | Benefit |
| C7   | Wawancara             | 8%    | Benefit |
| C8   | Observer              | 4%    | Benefit |
| C9   | Beasiswa              | 3%    | Benefit |
| **Total** |               | **100%** |      |

---

## 🧮 Metode SAW — Rumus

1. **Matriks Keputusan (X):** Nilai asli setiap calon siswa
2. **Normalisasi (R):**
   - Benefit: `r_ij = x_ij / max(x_j)`
   - Cost: `r_ij = min(x_j) / x_ij`
3. **Nilai Preferensi (Vi):** `V_i = Σ(w_j × r_ij)`
4. **Ranking:** Sort berdasarkan Vi tertinggi
5. **Cut-Off:** Tentukan batas nilai minimum penerimaan

---

## 🛠️ Tech Stack

- **React 18** + **Vite**
- **React Router v6** (routing)
- **Recharts** (chart & visualisasi)
- **Lucide React** (icons)
- **React Hot Toast** (notifikasi)

---

> © 2024 Sekolah Islam Al-Izhar Pondok Labu
