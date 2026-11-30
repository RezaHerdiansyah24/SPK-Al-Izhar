-- =============================================================
-- STEP 7 of 8 : CREATE VIEWS
-- Menggunakan nama tabel: CalonSiswa, Nilai, Kriteria,
--                         Hasil_SAW, TahunAjaran, Users
-- =============================================================

USE SCHEMA_SPK;
GO

-- Drop view lama jika ada
IF OBJECT_ID('Rekapitulasi_Nilai', 'V') IS NOT NULL DROP VIEW Rekapitulasi_Nilai;
IF OBJECT_ID('VW_Hasil_SAW',      'V') IS NOT NULL DROP VIEW VW_Hasil_SAW;
GO

-- -------------------------------------------------------------
-- VIEW 1: Rekapitulasi_Nilai
-- Pivot nilai semua kriteria per calon siswa
-- -------------------------------------------------------------
CREATE VIEW Rekapitulasi_Nilai AS
SELECT
    cs.id,
    cs.no_pendaftaran,
    cs.nama,
    cs.jenis_kelamin,
    cs.asal_sekolah,
    cs.tanggal_daftar,
    MAX(CASE WHEN k.kode = 'C1' THEN n.nilai ELSE 0 END) AS C1_TesAkademik,
    MAX(CASE WHEN k.kode = 'C2' THEN n.nilai ELSE 0 END) AS C2_OrangTuaAlumni,
    MAX(CASE WHEN k.kode = 'C3' THEN n.nilai ELSE 0 END) AS C3_FaktorSaudara,
    MAX(CASE WHEN k.kode = 'C4' THEN n.nilai ELSE 0 END) AS C4_KontribusiPendidikan,
    MAX(CASE WHEN k.kode = 'C5' THEN n.nilai ELSE 0 END) AS C5_Prestasi,
    MAX(CASE WHEN k.kode = 'C6' THEN n.nilai ELSE 0 END) AS C6_NilaiRapor,
    MAX(CASE WHEN k.kode = 'C7' THEN n.nilai ELSE 0 END) AS C7_Wawancara,
    MAX(CASE WHEN k.kode = 'C8' THEN n.nilai ELSE 0 END) AS C8_Observer,
    MAX(CASE WHEN k.kode = 'C9' THEN n.nilai ELSE 0 END) AS C9_Beasiswa
FROM CalonSiswa cs
JOIN Nilai    n ON n.id_calon_siswa = cs.id
JOIN Kriteria k ON k.id             = n.id_kriteria
GROUP BY cs.id, cs.no_pendaftaran, cs.nama,
         cs.jenis_kelamin, cs.asal_sekolah, cs.tanggal_daftar;
GO

-- -------------------------------------------------------------
-- VIEW 2: VW_Hasil_SAW
-- Hasil akhir SAW bergabung dengan data calon siswa
-- -------------------------------------------------------------
CREATE VIEW VW_Hasil_SAW AS
SELECT
    hs.ranking,
    cs.no_pendaftaran,
    cs.nama,
    cs.jenis_kelamin,
    cs.asal_sekolah,
    hs.nilai_vi,
    CAST(hs.nilai_vi * 100 AS DECIMAL(6,2)) AS nilai_persen,
    hs.cutoff,
    CAST(hs.cutoff  * 100 AS DECIMAL(6,2)) AS cutoff_persen,
    hs.kuota,
    hs.status_kelulusan,
    hs.tanggal_hitung
FROM Hasil_SAW  hs
JOIN CalonSiswa cs ON cs.id = hs.id_calon_siswa;
GO

PRINT '>> STEP 7 SELESAI: View Rekapitulasi_Nilai dan VW_Hasil_SAW berhasil dibuat.';
GO
