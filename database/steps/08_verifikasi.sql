-- =============================================================
-- STEP 8 of 8 : VERIFIKASI DATA
-- Nama tabel: Users, TahunAjaran, Kriteria, SkalaNilai,
--             CalonSiswa, Nilai, Hasil_SAW, Log_Aktivitas
-- =============================================================

USE SCHEMA_SPK;
GO

-- ---------------------------------------------------------------
-- 1. Jumlah baris per tabel
-- ---------------------------------------------------------------
PRINT '=== JUMLAH DATA PER TABEL ===';
SELECT 'Users'         AS [Tabel], COUNT(*) AS [Jumlah], '3 expected'   AS [Keterangan] FROM Users
UNION ALL
SELECT 'TahunAjaran',   COUNT(*),  '3 expected'   FROM TahunAjaran
UNION ALL
SELECT 'Kriteria',      COUNT(*),  '9 expected'   FROM Kriteria
UNION ALL
SELECT 'SkalaNilai',    COUNT(*),  '27 expected'  FROM SkalaNilai
UNION ALL
SELECT 'CalonSiswa',    COUNT(*),  '100 expected' FROM CalonSiswa
UNION ALL
SELECT 'Nilai',         COUNT(*),  '900 expected' FROM Nilai
UNION ALL
SELECT 'Hasil_SAW',     COUNT(*),  '0 (dari app)' FROM Hasil_SAW;
GO

-- ---------------------------------------------------------------
-- 2. Total bobot kriteria (harus 100)
-- ---------------------------------------------------------------
PRINT '=== TOTAL BOBOT KRITERIA ===';
SELECT
    COUNT(*)   AS jumlah_kriteria,
    SUM(bobot) AS total_bobot,
    CASE WHEN SUM(bobot) = 100
         THEN 'OK - Total bobot tepat 100%'
         ELSE 'PERHATIAN - Total bobot bukan 100%'
    END AS status
FROM Kriteria WHERE aktif = 1;
GO

-- ---------------------------------------------------------------
-- 3. Siswa dengan nilai tidak lengkap (harusnya 0 baris)
-- ---------------------------------------------------------------
PRINT '=== CEK KELENGKAPAN NILAI (harusnya 0 baris) ===';
SELECT cs.no_pendaftaran, cs.nama, COUNT(n.id) AS jumlah_nilai
FROM CalonSiswa cs
LEFT JOIN Nilai n ON n.id_calon_siswa = cs.id
GROUP BY cs.no_pendaftaran, cs.nama
HAVING COUNT(n.id) <> 9
ORDER BY cs.no_pendaftaran;
GO

-- ---------------------------------------------------------------
-- 4. Preview via view
-- ---------------------------------------------------------------
PRINT '=== PREVIEW 10 SISWA (VIA VIEW Rekapitulasi_Nilai) ===';
SELECT TOP 10 * FROM Rekapitulasi_Nilai ORDER BY no_pendaftaran;
GO

-- ---------------------------------------------------------------
-- 5. Preview hasil SAW (jika sudah dihitung dari aplikasi)
-- ---------------------------------------------------------------
PRINT '=== PREVIEW HASIL SAW (VIA VIEW VW_Hasil_SAW) ===';
SELECT TOP 10 * FROM VW_Hasil_SAW;
GO

-- ---------------------------------------------------------------
-- 5. Distribusi jenis kelamin
-- ---------------------------------------------------------------
PRINT '=== DISTRIBUSI JENIS KELAMIN ===';
SELECT
    jenis_kelamin,
    COUNT(*) AS jumlah,
    CAST(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER() AS DECIMAL(5,1)) AS persen
FROM CalonSiswa
GROUP BY jenis_kelamin;
GO

-- ---------------------------------------------------------------
-- 6. Cek UUID tidak NULL
-- ---------------------------------------------------------------
PRINT '=== CEK UUID NULL (harusnya semua 0) ===';
SELECT 'Users id NULL'      AS cek, COUNT(*) AS jumlah FROM Users      WHERE id IS NULL
UNION ALL
SELECT 'Kriteria id NULL',   COUNT(*) FROM Kriteria    WHERE id IS NULL
UNION ALL
SELECT 'CalonSiswa id NULL', COUNT(*) FROM CalonSiswa  WHERE id IS NULL
UNION ALL
SELECT 'Nilai id NULL',      COUNT(*) FROM Nilai        WHERE id IS NULL;
GO

PRINT '=== STEP 8 SELESAI: Verifikasi database selesai. ===';
GO
