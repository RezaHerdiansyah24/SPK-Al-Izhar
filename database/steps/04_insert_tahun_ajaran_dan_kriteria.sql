-- =============================================================
-- STEP 4 of 8 : INSERT TAHUN AJARAN, KRITERIA & SKALA NILAI
-- Jalankan setelah STEP 3
-- =============================================================

USE SCHEMA_SPK;
GO

-- -------------------------------------------------------------
-- Tahun Ajaran
-- -------------------------------------------------------------
INSERT INTO tb_tahun_ajaran (id, tahun, status, kuota) VALUES
(NEWID(), '2024/2025', 'Aktif',   160),
(NEWID(), '2023/2024', 'Selesai', 160),
(NEWID(), '2022/2023', 'Selesai', 150);

PRINT '>> Tahun ajaran: ' + CAST(@@ROWCOUNT AS NVARCHAR) + ' baris.';
GO

-- -------------------------------------------------------------
-- Kriteria (9 kriteria, total bobot = 100%)
-- UUID disimpan ke variabel agar bisa dipakai di tb_skala_nilai
-- -------------------------------------------------------------
DECLARE @kC1 UNIQUEIDENTIFIER = NEWID();
DECLARE @kC2 UNIQUEIDENTIFIER = NEWID();
DECLARE @kC3 UNIQUEIDENTIFIER = NEWID();
DECLARE @kC4 UNIQUEIDENTIFIER = NEWID();
DECLARE @kC5 UNIQUEIDENTIFIER = NEWID();
DECLARE @kC6 UNIQUEIDENTIFIER = NEWID();
DECLARE @kC7 UNIQUEIDENTIFIER = NEWID();
DECLARE @kC8 UNIQUEIDENTIFIER = NEWID();
DECLARE @kC9 UNIQUEIDENTIFIER = NEWID();

INSERT INTO tb_kriteria (id, kode, nama, bobot, jenis, deskripsi, urutan) VALUES
(@kC1, 'C1', 'Tes Akademik',          30, 'benefit', 'Nilai hasil tes akademik (Matematika, IPA, IPS, Bahasa Indonesia)', 1),
(@kC2, 'C2', 'Orang Tua Alumni',      10, 'benefit', 'Status orang tua merupakan alumni Al-Izhar Pondok Labu', 2),
(@kC3, 'C3', 'Faktor Saudara',         8, 'benefit', 'Memiliki saudara kandung yang sedang bersekolah di Al-Izhar', 3),
(@kC4, 'C4', 'Kontribusi Pendidikan', 12, 'benefit', 'Kemampuan dan komitmen kontribusi pendidikan (SPP & biaya lainnya)', 4),
(@kC5, 'C5', 'Prestasi',              10, 'benefit', 'Prestasi akademik/non-akademik tingkat kota/nasional/internasional', 5),
(@kC6, 'C6', 'Nilai Rapor',           15, 'benefit', 'Rata-rata nilai rapor semester terakhir dari sekolah asal', 6),
(@kC7, 'C7', 'Wawancara',              8, 'benefit', 'Hasil wawancara: motivasi, komunikasi, kepribadian', 7),
(@kC8, 'C8', 'Observer',               4, 'benefit', 'Hasil observasi perilaku dan sikap selama proses seleksi', 8),
(@kC9, 'C9', 'Beasiswa',               3, 'benefit', 'Kebutuhan beasiswa (calon penerima beasiswa mendapat poin tambahan)', 9);

PRINT '>> Kriteria: ' + CAST(@@ROWCOUNT AS NVARCHAR) + ' baris.';

-- -------------------------------------------------------------
-- Skala Nilai per Kriteria
-- -------------------------------------------------------------

-- C1: Tes Akademik
INSERT INTO tb_skala_nilai (id_kriteria, nilai, keterangan) VALUES
(@kC1, 100, 'Skor >= 85 : Sangat Baik'),
(@kC1,  80, 'Skor 75-84 : Baik'),
(@kC1,  60, 'Skor 60-74 : Cukup'),
(@kC1,  40, 'Skor 40-59 : Kurang'),
(@kC1,  20, 'Skor < 40  : Sangat Kurang');

-- C2: Orang Tua Alumni
INSERT INTO tb_skala_nilai (id_kriteria, nilai, keterangan) VALUES
(@kC2, 100, 'Ya   : Orang tua alumni Al-Izhar'),
(@kC2,   0, 'Tidak: Bukan alumni');

-- C3: Faktor Saudara
INSERT INTO tb_skala_nilai (id_kriteria, nilai, keterangan) VALUES
(@kC3, 100, 'Ya   : Ada saudara kandung di Al-Izhar'),
(@kC3,   0, 'Tidak: Tidak ada saudara kandung');

-- C4: Kontribusi Pendidikan
INSERT INTO tb_skala_nilai (id_kriteria, nilai, keterangan) VALUES
(@kC4, 100, 'Sangat Mampu'),
(@kC4,  75, 'Mampu'),
(@kC4,  50, 'Cukup Mampu'),
(@kC4,  25, 'Kurang Mampu');

-- C5: Prestasi
INSERT INTO tb_skala_nilai (id_kriteria, nilai, keterangan) VALUES
(@kC5, 100, 'Tingkat Internasional'),
(@kC5,  80, 'Tingkat Nasional'),
(@kC5,  60, 'Tingkat Provinsi'),
(@kC5,  40, 'Tingkat Kota/Kabupaten'),
(@kC5,   0, 'Tidak Ada Prestasi');

-- C6: Nilai Rapor
INSERT INTO tb_skala_nilai (id_kriteria, nilai, keterangan) VALUES
(@kC6, 100, 'Rata-rata >= 90 : Sangat Baik'),
(@kC6,  80, 'Rata-rata 80-89 : Baik'),
(@kC6,  65, 'Rata-rata 70-79 : Cukup Baik'),
(@kC6,  50, 'Rata-rata 60-69 : Cukup'),
(@kC6,  30, 'Rata-rata < 60  : Kurang');

-- C7: Wawancara
INSERT INTO tb_skala_nilai (id_kriteria, nilai, keterangan) VALUES
(@kC7, 100, 'Sangat Baik (86-100)'),
(@kC7,  75, 'Baik (71-85)'),
(@kC7,  55, 'Cukup (56-70)'),
(@kC7,  35, 'Kurang (<= 55)');

-- C8: Observer
INSERT INTO tb_skala_nilai (id_kriteria, nilai, keterangan) VALUES
(@kC8, 100, 'Sangat Baik'),
(@kC8,  75, 'Baik'),
(@kC8,  50, 'Cukup'),
(@kC8,  25, 'Kurang');

-- C9: Beasiswa
INSERT INTO tb_skala_nilai (id_kriteria, nilai, keterangan) VALUES
(@kC9, 100, 'Sangat Membutuhkan'),
(@kC9,  60, 'Membutuhkan'),
(@kC9,   0, 'Tidak Membutuhkan');

PRINT '>> STEP 4 SELESAI: Kriteria dan skala nilai berhasil dimasukkan.';
GO
