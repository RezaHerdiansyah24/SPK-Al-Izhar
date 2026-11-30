-- =============================================================
-- SERVER  : DESKTOP-HC6VSF5
-- DATABASE: SCHEMA_SPK
-- APLIKASI: SPK Penentuan Cut-Off Penerimaan Siswa Baru
--           Sekolah Islam Al-Izhar Pondok Labu
-- METODE  : Simple Additive Weighting (SAW)
-- PRIMARY KEY: UNIQUEIDENTIFIER (UUID)
-- =============================================================

USE master;
GO

IF DB_ID('SCHEMA_SPK') IS NOT NULL
BEGIN
    ALTER DATABASE SCHEMA_SPK SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE SCHEMA_SPK;
END
GO

CREATE DATABASE SCHEMA_SPK;
GO

USE SCHEMA_SPK;
GO

-- =============================================================
-- TABEL: tb_users
-- =============================================================
CREATE TABLE tb_users (
    id         UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
    username   NVARCHAR(50)     NOT NULL UNIQUE,
    password   NVARCHAR(255)    NOT NULL,
    nama       NVARCHAR(100)    NOT NULL,
    role       NVARCHAR(20)     NOT NULL DEFAULT 'Panitia',
    email      NVARCHAR(100),
    aktif      BIT              DEFAULT 1,
    created_at DATETIME         DEFAULT GETDATE(),
    updated_at DATETIME         DEFAULT GETDATE()
);
GO

-- =============================================================
-- TABEL: tb_tahun_ajaran
-- =============================================================
CREATE TABLE tb_tahun_ajaran (
    id         UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
    tahun      NVARCHAR(10)     NOT NULL,
    status     NVARCHAR(10)     NOT NULL DEFAULT 'Draft',
    kuota      INT              NOT NULL DEFAULT 160,
    created_at DATETIME         DEFAULT GETDATE()
);
GO

-- =============================================================
-- TABEL: tb_kriteria
-- =============================================================
CREATE TABLE tb_kriteria (
    id         UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
    kode       NVARCHAR(5)      NOT NULL UNIQUE,
    nama       NVARCHAR(100)    NOT NULL,
    bobot      DECIMAL(5,2)     NOT NULL DEFAULT 10,
    jenis      NVARCHAR(10)     NOT NULL DEFAULT 'benefit',
    deskripsi  NVARCHAR(500),
    urutan     INT              DEFAULT 0,
    aktif      BIT              DEFAULT 1,
    created_at DATETIME         DEFAULT GETDATE(),
    updated_at DATETIME         DEFAULT GETDATE()
);
GO

-- =============================================================
-- TABEL: tb_skala_nilai
-- =============================================================
CREATE TABLE tb_skala_nilai (
    id          UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
    id_kriteria UNIQUEIDENTIFIER NOT NULL,
    nilai       DECIMAL(6,2)     NOT NULL,
    keterangan  NVARCHAR(200)    NOT NULL,
    FOREIGN KEY (id_kriteria) REFERENCES tb_kriteria(id) ON DELETE CASCADE
);
GO

-- =============================================================
-- TABEL: tb_calon_siswa
-- =============================================================
CREATE TABLE tb_calon_siswa (
    id              UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
    id_tahun_ajaran UNIQUEIDENTIFIER NOT NULL,
    no_pendaftaran  NVARCHAR(20)     NOT NULL UNIQUE,
    nama            NVARCHAR(150)    NOT NULL,
    tanggal_lahir   DATE,
    jenis_kelamin   CHAR(1)          NOT NULL DEFAULT 'L',
    asal_sekolah    NVARCHAR(150),
    nama_ayah       NVARCHAR(100),
    nama_ibu        NVARCHAR(100),
    telepon         NVARCHAR(15),
    email           NVARCHAR(100),
    tanggal_daftar  DATE             DEFAULT CAST(GETDATE() AS DATE),
    status          NVARCHAR(20)     NOT NULL DEFAULT 'Selesai',
    created_at      DATETIME         DEFAULT GETDATE(),
    updated_at      DATETIME         DEFAULT GETDATE(),
    FOREIGN KEY (id_tahun_ajaran) REFERENCES tb_tahun_ajaran(id)
);
GO

-- =============================================================
-- TABEL: tb_nilai
-- =============================================================
CREATE TABLE tb_nilai (
    id             UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
    id_calon_siswa UNIQUEIDENTIFIER NOT NULL,
    id_kriteria    UNIQUEIDENTIFIER NOT NULL,
    nilai          DECIMAL(6,2)     NOT NULL DEFAULT 0,
    keterangan     NVARCHAR(200),
    created_at     DATETIME         DEFAULT GETDATE(),
    updated_at     DATETIME         DEFAULT GETDATE(),
    CONSTRAINT uq_nilai UNIQUE (id_calon_siswa, id_kriteria),
    FOREIGN KEY (id_calon_siswa) REFERENCES tb_calon_siswa(id) ON DELETE CASCADE,
    FOREIGN KEY (id_kriteria)    REFERENCES tb_kriteria(id)
);
GO

-- =============================================================
-- TABEL: tb_hasil_saw
-- =============================================================
CREATE TABLE tb_hasil_saw (
    id               UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
    id_tahun_ajaran  UNIQUEIDENTIFIER NOT NULL,
    id_calon_siswa   UNIQUEIDENTIFIER NOT NULL,
    nilai_vi         DECIMAL(10,6)    NOT NULL DEFAULT 0,
    ranking          INT,
    cutoff           DECIMAL(6,4)     NOT NULL DEFAULT 0.55,
    kuota            INT              DEFAULT 25,
    status_kelulusan NVARCHAR(20)     DEFAULT 'Tidak Lulus',
    tanggal_hitung   DATETIME         DEFAULT GETDATE(),
    FOREIGN KEY (id_tahun_ajaran) REFERENCES tb_tahun_ajaran(id),
    FOREIGN KEY (id_calon_siswa)  REFERENCES tb_calon_siswa(id) ON DELETE CASCADE
);
GO

-- =============================================================
-- TABEL: tb_log_aktivitas
-- =============================================================
CREATE TABLE tb_log_aktivitas (
    id         UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
    id_user    UNIQUEIDENTIFIER,
    aksi       NVARCHAR(50),
    keterangan NVARCHAR(500),
    ip_address NVARCHAR(45),
    created_at DATETIME         DEFAULT GETDATE()
);
GO


-- =============================================================
-- INSERT: USERS
-- UUID dideklarasikan sebagai variabel agar bisa dirujuk di
-- tabel lain yang membutuhkan id_user sebagai foreign key
-- =============================================================
DECLARE @uid_admin   UNIQUEIDENTIFIER = NEWID();
DECLARE @uid_panitia UNIQUEIDENTIFIER = NEWID();
DECLARE @uid_kepsek  UNIQUEIDENTIFIER = NEWID();

INSERT INTO tb_users (id, username, password, nama, role, email) VALUES
(@uid_admin,   'admin',   'admin123',   'Administrator',  'Admin',   'admin@al-izhar.sch.id'),
(@uid_panitia, 'panitia', 'panitia123', 'Panitia PSB',    'Panitia', 'panitia@al-izhar.sch.id'),
(@uid_kepsek,  'kepsek',  'kepsek123',  'Kepala Sekolah', 'Viewer',  'kepsek@al-izhar.sch.id');
GO

-- =============================================================
-- INSERT: TAHUN AJARAN
-- =============================================================
DECLARE @ta_2425 UNIQUEIDENTIFIER = NEWID();
DECLARE @ta_2324 UNIQUEIDENTIFIER = NEWID();
DECLARE @ta_2223 UNIQUEIDENTIFIER = NEWID();

INSERT INTO tb_tahun_ajaran (id, tahun, status, kuota) VALUES
(@ta_2425, '2024/2025', 'Aktif',   160),
(@ta_2324, '2023/2024', 'Selesai', 160),
(@ta_2223, '2022/2023', 'Selesai', 150);
GO

-- =============================================================
-- INSERT: KRITERIA
-- =============================================================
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
(@kC1,'C1','Tes Akademik',          30,'benefit','Nilai hasil tes akademik (Matematika, IPA, IPS, Bahasa Indonesia)',1),
(@kC2,'C2','Orang Tua Alumni',      10,'benefit','Status orang tua merupakan alumni Al-Izhar Pondok Labu',2),
(@kC3,'C3','Faktor Saudara',         8,'benefit','Memiliki saudara kandung yang sedang bersekolah di Al-Izhar',3),
(@kC4,'C4','Kontribusi Pendidikan', 12,'benefit','Kemampuan dan komitmen kontribusi pendidikan (SPP & biaya lainnya)',4),
(@kC5,'C5','Prestasi',              10,'benefit','Prestasi akademik/non-akademik tingkat kota/nasional/internasional',5),
(@kC6,'C6','Nilai Rapor',           15,'benefit','Rata-rata nilai rapor semester terakhir dari sekolah asal',6),
(@kC7,'C7','Wawancara',              8,'benefit','Hasil wawancara: motivasi, komunikasi, kepribadian',7),
(@kC8,'C8','Observer',               4,'benefit','Hasil observasi perilaku dan sikap selama proses seleksi',8),
(@kC9,'C9','Beasiswa',               3,'benefit','Kebutuhan beasiswa (calon penerima beasiswa mendapat poin tambahan)',9);

-- Skala Nilai C1
INSERT INTO tb_skala_nilai (id_kriteria, nilai, keterangan) VALUES
(@kC1,100,'Skor >= 85 : Sangat Baik'),
(@kC1, 80,'Skor 75-84 : Baik'),
(@kC1, 60,'Skor 60-74 : Cukup'),
(@kC1, 40,'Skor 40-59 : Kurang'),
(@kC1, 20,'Skor < 40  : Sangat Kurang');
-- Skala Nilai C2
INSERT INTO tb_skala_nilai (id_kriteria, nilai, keterangan) VALUES
(@kC2,100,'Ya   : Orang tua alumni Al-Izhar'),
(@kC2,  0,'Tidak: Bukan alumni');
-- Skala Nilai C3
INSERT INTO tb_skala_nilai (id_kriteria, nilai, keterangan) VALUES
(@kC3,100,'Ya   : Ada saudara kandung di Al-Izhar'),
(@kC3,  0,'Tidak: Tidak ada saudara kandung');
-- Skala Nilai C4
INSERT INTO tb_skala_nilai (id_kriteria, nilai, keterangan) VALUES
(@kC4,100,'Sangat Mampu'),
(@kC4, 75,'Mampu'),
(@kC4, 50,'Cukup Mampu'),
(@kC4, 25,'Kurang Mampu');
-- Skala Nilai C5
INSERT INTO tb_skala_nilai (id_kriteria, nilai, keterangan) VALUES
(@kC5,100,'Tingkat Internasional'),
(@kC5, 80,'Tingkat Nasional'),
(@kC5, 60,'Tingkat Provinsi'),
(@kC5, 40,'Tingkat Kota/Kabupaten'),
(@kC5,  0,'Tidak Ada Prestasi');
-- Skala Nilai C6
INSERT INTO tb_skala_nilai (id_kriteria, nilai, keterangan) VALUES
(@kC6,100,'Rata-rata >= 90 : Sangat Baik'),
(@kC6, 80,'Rata-rata 80-89 : Baik'),
(@kC6, 65,'Rata-rata 70-79 : Cukup Baik'),
(@kC6, 50,'Rata-rata 60-69 : Cukup'),
(@kC6, 30,'Rata-rata < 60  : Kurang');
-- Skala Nilai C7
INSERT INTO tb_skala_nilai (id_kriteria, nilai, keterangan) VALUES
(@kC7,100,'Sangat Baik (86-100)'),
(@kC7, 75,'Baik (71-85)'),
(@kC7, 55,'Cukup (56-70)'),
(@kC7, 35,'Kurang (<= 55)');
-- Skala Nilai C8
INSERT INTO tb_skala_nilai (id_kriteria, nilai, keterangan) VALUES
(@kC8,100,'Sangat Baik'),
(@kC8, 75,'Baik'),
(@kC8, 50,'Cukup'),
(@kC8, 25,'Kurang');
-- Skala Nilai C9
INSERT INTO tb_skala_nilai (id_kriteria, nilai, keterangan) VALUES
(@kC9,100,'Sangat Membutuhkan'),
(@kC9, 60,'Membutuhkan'),
(@kC9,  0,'Tidak Membutuhkan');
GO


-- =============================================================
-- INSERT: 100 CALON SISWA
-- Semua UUID didefinisikan sebagai variabel agar bisa dirujuk
-- pada INSERT tb_nilai di blok berikutnya
-- CATATAN: SQL Server membatasi variabel per batch, maka kita
--          simpan UUID ke tabel staging sementara.
-- =============================================================

-- Tabel staging UUID calon siswa (drop setelah selesai)
CREATE TABLE #uuid_siswa (
    seq  INT PRIMARY KEY,
    uid  UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID()
);

-- Generate 100 UUID sekaligus
DECLARE @i INT = 1;
WHILE @i <= 100
BEGIN
    INSERT INTO #uuid_siswa (seq) VALUES (@i);
    SET @i = @i + 1;
END;
GO

-- Ambil UUID tahun ajaran 2024/2025 untuk FK
DECLARE @ta UNIQUEIDENTIFIER = (SELECT id FROM tb_tahun_ajaran WHERE tahun = '2024/2025');

-- ============================================================
-- INSERT tb_calon_siswa menggunakan UUID dari #uuid_siswa
-- ============================================================
INSERT INTO tb_calon_siswa (id, id_tahun_ajaran, no_pendaftaran, nama, tanggal_lahir, jenis_kelamin, asal_sekolah, nama_ayah, nama_ibu, telepon, email, tanggal_daftar, status)
SELECT u.uid, @ta, d.no_pendaftaran, d.nama, d.tanggal_lahir, d.jenis_kelamin,
       d.asal_sekolah, d.nama_ayah, d.nama_ibu, d.telepon, d.email, d.tanggal_daftar, d.status
FROM #uuid_siswa u
JOIN (VALUES
  (1,'PSB-2024-001','Ahmad Farhan Maulana',    '2012-03-15','L','SDN Pondok Labu 01',            'Rizky Maulana',      'Siti Rahayu',      '081234567890','farhan@email.com',  '2024-01-10','Selesai'),
  (2,'PSB-2024-002','Bunga Maharani Putri',    '2012-07-22','P','SD Al-Azhar Kebayoran',          'Dodi Maharani',      'Niken Sari',       '082345678901','bunga@email.com',   '2024-01-11','Selesai'),
  (3,'PSB-2024-003','Dimas Ari Wibowo',        '2012-11-05','L','SD Islam Terpadu Harapan',       'Hendra Wibowo',      'Dewi Kartika',     '083456789012','dimas@email.com',   '2024-01-12','Selesai'),
  (4,'PSB-2024-004','Elisa Amelia Zahwa',      '2012-05-18','P','SDN Fatmawati 02',               'Bambang Santoso',    'Rina Amelia',      '084567890123','elisa@email.com',   '2024-01-13','Selesai'),
  (5,'PSB-2024-005','Fariz Ramadhan Akbar',    '2012-09-30','L','SDN Lebak Bulus 03',             'Akbar Ramadhan',     'Yunita Sari',      '085678901234','fariz@email.com',   '2024-01-14','Selesai'),
  (6,'PSB-2024-006','Ghina Salsabila Nur',     '2012-01-25','P','SD Plus Ar-Rohman',              'Nur Hidayat',        'Salsabila Putri',  '086789012345','ghina@email.com',   '2024-01-15','Selesai'),
  (7,'PSB-2024-007','Haikal Zafran Ibrahim',   '2012-06-10','L','SDN Cilandak 04',                'Ibrahim Zafran',     'Miranti Dewi',     '087890123456','haikal@email.com',  '2024-01-16','Selesai'),
  (8,'PSB-2024-008','Indira Keisha Azzahra',   '2012-12-03','P','SD Islam Al-Khairat',            'Azzahra Putra',      'Keisha Mardiani',  '088901234567','indira@email.com',  '2024-01-17','Selesai'),
  (9,'PSB-2024-009','Jundi Alfarizi Hakim',    '2012-04-08','L','SD Harapan Bangsa',              'Hakim Alfarizi',     'Suci Rahayu',      '089012345678','jundi@email.com',   '2024-01-18','Selesai'),
 (10,'PSB-2024-010','Kania Putri Soleha',      '2012-08-19','P','SDN Gandul 01',                  'Soleha Permana',     'Yanti Putri',      '081109876543','kania@email.com',   '2024-01-19','Selesai'),
 (11,'PSB-2024-011','Luthfi Hamdani Saputra',  '2012-02-14','L','SD Al-Amanah',                   'Saputra Hamdani',    'Lilis Suryani',    '082109876543','luthfi@email.com',  '2024-01-20','Selesai'),
 (12,'PSB-2024-012','Mira Zahratul Jannah',    '2012-10-27','P','SDN Jagakarsa 02',               'Jannah Permana',     'Zahratul Hidayah', '083209876543','mira@email.com',    '2024-01-21','Selesai'),
 (13,'PSB-2024-013','Nabhan Atsari Fauzi',     '2012-07-02','L','SDN Cipete Utara 01',            'Fauzi Atsari',       'Nurul Hasanah',    '084309876543','nabhan@email.com',  '2024-01-22','Selesai'),
 (14,'PSB-2024-014','Oriza Sativa Purnama',    '2012-03-20','P','SD Islam Terpadu Bina Ilmu',     'Purnama Sativa',     'Widi Astuti',      '085409876543','oriza@email.com',   '2024-01-23','Selesai'),
 (15,'PSB-2024-015','Pasha Naufal Ardian',     '2012-11-14','L','SDN Pesanggrahan 03',            'Ardian Naufal',      'Rini Puspita',     '086509876543','pasha@email.com',   '2024-01-24','Selesai'),
 (16,'PSB-2024-016','Qisthi Maulida Rachman',  '2012-06-28','P','SD Al-Khairiyah',                'Rachman Maulid',     'Qisthi Amalia',    '087609876543','qisthi@email.com',  '2024-01-25','Selesai'),
 (17,'PSB-2024-017','Rafif Dzikri Pranata',    '2012-01-09','L','SDN Pesanggrahan 01',            'Pranata Dzikri',     'Siti Aminah',      '088709876543','rafif@email.com',   '2024-01-26','Selesai'),
 (18,'PSB-2024-018','Salwa Nadhira Kamila',    '2012-09-12','P','SD Islam Al-Bayyinah',           'Kamila Nadhira',     'Fitri Salwa',      '089809876543','salwa@email.com',   '2024-01-27','Selesai'),
 (19,'PSB-2024-019','Taufiq Hidayatullah',     '2012-04-23','L','SDN Pondok Pinang 02',           'Hidayatullah Hakim', 'Tuti Wulandari',   '081309876543','taufiq@email.com',  '2024-01-28','Selesai'),
 (20,'PSB-2024-020','Ulfah Khairiatul Amini',  '2012-12-18','P','SD Islam Al-Firdaus',            'Amini Khairi',       'Ulfah Nuraini',    '082409876543','ulfah@email.com',   '2024-01-29','Selesai'),
 (21,'PSB-2024-021','Wahyu Prasetya Aji',      '2012-05-07','L','SDN Cilandak Barat 02',          'Aji Prasetya',       'Wahyuni Dewi',     '083509876543','wahyu@email.com',   '2024-01-30','Selesai'),
 (22,'PSB-2024-022','Yasmin Azizah Putri',     '2012-08-31','P','SD Plus Al-Aqsha',               'Azizah Hasan',       'Yasmin Fadilah',   '084609876543','yasmin@email.com',  '2024-02-01','Selesai'),
 (23,'PSB-2024-023','Zaky Muharram Lazuardi',  '2012-02-26','L','SD Islam Nurul Fikri',           'Lazuardi Muharram',  'Zaky Pratiwi',     '085709876543','zaky@email.com',    '2024-02-02','Selesai'),
 (24,'PSB-2024-024','Adila Rahma Pertiwi',     '2012-10-04','P','SDN Lebak Bulus 01',             'Pertiwi Rahma',      'Adila Sari',       '086809876543','adila@email.com',   '2024-02-03','Selesai'),
 (25,'PSB-2024-025','Bagas Putra Mahendra',    '2012-07-17','L','SD Islam Terpadu Al-Iman',       'Mahendra Putra',     'Bagas Dewi',       '087909876543','bagas@email.com',   '2024-02-04','Selesai'),
 (26,'PSB-2024-026','Cantika Nabilah Fauziah', '2012-03-08','P','SDN Fatmawati 01',               'Fauziah Irfan',      'Cantika Dewi',     '081019876543','cantika@email.com', '2024-02-05','Selesai'),
 (27,'PSB-2024-027','Daffa Rizky Kurniawan',   '2012-11-22','L','SDN Kebayoran Lama 03',          'Kurniawan Rizky',    'Daffa Sari',       '082119876543','daffa@email.com',   '2024-02-06','Selesai'),
 (28,'PSB-2024-028','Erisa Putri Handayani',   '2012-05-30','P','SD Integral Luqman Al-Hakim',    'Handayani Santoso',  'Erisa Wulan',      '083219876543','erisa@email.com',   '2024-02-07','Selesai'),
 (29,'PSB-2024-029','Fawwaz Al-Biruni Hakim',  '2012-09-05','L','SD Islam Al-Madinah',            'Hakim Al-Biruni',    'Fawwaz Rahmah',    '084319876543','fawwaz@email.com',  '2024-02-08','Selesai'),
 (30,'PSB-2024-030','Galuh Ayu Andini',        '2012-01-17','P','SDN Cipete Selatan 02',          'Andini Putra',       'Galuh Pertiwi',    '085419876543','galuh@email.com',   '2024-02-09','Selesai'),
 (31,'PSB-2024-031','Hamzah Faturrahman',      '2012-06-03','L','SD Islam Al-Hikmah',             'Faturrahman Halim',  'Nurhayati',        '086519876543','hamzah@email.com',  '2024-02-10','Selesai'),
 (32,'PSB-2024-032','Isna Mardiana Fitri',     '2012-10-19','P','SDN Lebak Bulus 02',             'Fitri Mardian',      'Isna Wulandari',   '087619876543','isna@email.com',    '2024-02-11','Selesai'),
 (33,'PSB-2024-033','Jafar Shiddiq Karim',     '2012-04-11','L','SD Plus Al-Birr',                'Karim Jafar',        'Rina Shiddiq',     '088719876543','jafar@email.com',   '2024-02-12','Selesai'),
 (34,'PSB-2024-034','Khansa Aulia Ramadhani',  '2012-08-25','P','SD Islam Terpadu Annida',        'Ramadhani Aulia',    'Khansa Putri',     '089819876543','khansa@email.com',  '2024-02-13','Selesai'),
 (35,'PSB-2024-035','Latif Baharrudin Salim',  '2012-12-01','L','SDN Pondok Labu 03',             'Salim Baharrudin',   'Latif Wati',       '081419876543','latif@email.com',   '2024-02-14','Selesai'),
 (36,'PSB-2024-036','Maulida Syifa Azzahra',   '2012-03-28','P','SD Al-Azhar 15 Pamulang',        'Azzahra Syifa',      'Maulida Hasanah',  '082519876543','maulida@email.com', '2024-02-15','Selesai'),
 (37,'PSB-2024-037','Nabil Firdaus Hakiki',    '2012-07-14','L','SD Islam Darul Hikmah',          'Hakiki Firdaus',     'Nabilah Rahayu',   '083619876543','nabil@email.com',   '2024-02-16','Selesai'),
 (38,'PSB-2024-038','Olivia Sari Dewanti',     '2012-11-30','P','SDN Cilandak 02',                'Dewanti Sari',       'Olivia Putri',     '084719876543','olivia@email.com',  '2024-02-17','Selesai'),
 (39,'PSB-2024-039','Prasetyo Iman Nugroho',   '2012-05-16','L','SD Islam Raudhatul Jannah',      'Nugroho Iman',       'Prasetyo Wati',    '085819876543','prasetyo@email.com','2024-02-18','Selesai'),
 (40,'PSB-2024-040','Raisa Kamila Husna',      '2012-09-02','P','SDN Gandul 02',                  'Husna Kamila',       'Raisa Sari',       '086919876543','raisa@email.com',   '2024-02-19','Selesai'),
 (41,'PSB-2024-041','Syahrul Ramzi Lubis',     '2012-01-21','L','SD Plus Al-Furqan',              'Lubis Ramzi',        'Syahrul Wati',     '087019876543','syahrul@email.com', '2024-02-20','Selesai'),
 (42,'PSB-2024-042','Tasya Amira Pradipta',    '2012-06-07','P','SDN Pesanggrahan 02',            'Pradipta Amira',     'Tasya Dewi',       '088119876543','tasya@email.com',   '2024-02-21','Selesai'),
 (43,'PSB-2024-043','Umar Farouq Habibi',      '2012-10-23','L','SD Islam Terpadu Baitussalam',   'Habibi Farouq',      'Ummi Kulsum',      '089219876543','umar@email.com',    '2024-02-22','Selesai'),
 (44,'PSB-2024-044','Vinka Aurellia Santika',  '2012-04-09','P','SDN Pondok Pinang 01',           'Santika Aurel',      'Vinka Pratiwi',    '081319876543','vinka@email.com',   '2024-02-23','Selesai'),
 (45,'PSB-2024-045','Wildan Syarif Hidayat',   '2012-08-15','L','SD Islam Al-Azhar Kebayoran',    'Hidayat Syarif',     'Wildan Wati',      '082419876543','wildan@email.com',  '2024-02-24','Selesai'),
 (46,'PSB-2024-046','Xenia Putri Anggraini',   '2012-12-31','P','SDN Lebak Bulus 04',             'Anggraini Putra',    'Xenia Sari',       '083519876543','xenia@email.com',   '2024-02-25','Selesai'),
 (47,'PSB-2024-047','Yusuf Abdillah Majid',    '2012-03-17','L','SD Islam Terpadu Al-Khairaat',   'Majid Abdillah',     'Siti Yusuf',       '084619876543','yusuf@email.com',   '2024-02-26','Selesai'),
 (48,'PSB-2024-048','Zahra Bintang Permata',   '2012-07-03','P','SDN Cilandak 01',                'Permata Bintang',    'Zahra Dewi',       '085719876543','zahra@email.com',   '2024-02-27','Selesai'),
 (49,'PSB-2024-049','Akmal Fadillah Putra',    '2012-11-19','L','SD Al-Amanah Cinere',            'Putra Fadillah',     'Akmal Wati',       '086819876543','akmal@email.com',   '2024-02-28','Selesai'),
 (50,'PSB-2024-050','Balqis Siti Maryam',      '2012-05-05','P','SDN Jagakarsa 01',               'Maryam Siti',        'Balqis Putri',     '087919876543','balqis@email.com',  '2024-03-01','Selesai'),
 (51,'PSB-2024-051','Chairil Anwar Saputra',   '2012-09-21','L','SD Islam Darul Ulum',            'Saputra Anwar',      'Nuraini Chairil',  '088019876543','chairil@email.com', '2024-03-02','Selesai'),
 (52,'PSB-2024-052','Dinda Amaliya Kusuma',    '2012-01-07','P','SDN Fatmawati 03',               'Kusuma Dinda',       'Amaliya Putri',    '089119876543','dinda@email.com',   '2024-03-03','Selesai'),
 (53,'PSB-2024-053','Egi Pratama Hidayat',     '2012-05-23','L','SD Islam Al-Ikhlas',             'Hidayat Pratama',    'Sri Egi',          '081219876543','egi@email.com',     '2024-03-04','Selesai'),
 (54,'PSB-2024-054','Farah Nabila Zahra',      '2012-09-09','P','SDN Cipete Selatan 01',          'Zahra Nabila',       'Farah Sari',       '082319876543','farah@email.com',   '2024-03-05','Selesai'),
 (55,'PSB-2024-055','Gibran Alvaro Fauzan',    '2012-01-25','L','SD Plus Ar-Rasyid',              'Fauzan Alvaro',      'Wulandari Gibran', '083419876543','gibran@email.com',  '2024-03-06','Selesai'),
 (56,'PSB-2024-056','Hana Muslimah Cahya',     '2012-06-11','P','SD Islam Terpadu Darussalam',    'Cahya Muslim',       'Hana Putri',       '084519876543','hana@email.com',    '2024-03-07','Selesai'),
 (57,'PSB-2024-057','Ilham Bukhori Siddiq',    '2012-10-27','L','SDN Pondok Labu 02',             'Siddiq Bukhori',     'Rahmi Ilham',      '085619876543','ilham@email.com',   '2024-03-08','Selesai'),
 (58,'PSB-2024-058','Jasmine Nafisah Hakim',   '2012-04-13','P','SD Al-Azhar Kemang',             'Hakim Nafisah',      'Jasmine Dewi',     '086719876543','jasmine@email.com', '2024-03-09','Selesai'),
 (59,'PSB-2024-059','Karim Zulfikar Ahmad',    '2012-08-29','L','SDN Cilandak 03',                'Ahmad Zulfikar',     'Nur Karim',        '087819876543','karim@email.com',   '2024-03-10','Selesai'),
 (60,'PSB-2024-060','Laila Nur Afifah',        '2012-12-15','P','SD Islam Al-Marhamah',           'Afifah Nur',         'Laila Sari',       '088919876543','laila@email.com',   '2024-03-11','Selesai'),
 (61,'PSB-2024-061','Mirza Hardiansyah',       '2012-03-31','L','SDN Kebayoran Lama 01',          'Hardiansyah Mirza',  'Sri Wulandari',    '089019876543','mirza@email.com',   '2024-03-12','Selesai'),
 (62,'PSB-2024-062','Nadya Rahmawati Putri',   '2012-07-17','P','SD Plus Nurul Islam',            'Rahmawati Putra',    'Nadya Sari',       '081119876543','nadya@email.com',   '2024-03-13','Selesai'),
 (63,'PSB-2024-063','Omar Dzulkifli Hasan',    '2012-11-03','L','SD Islam Terpadu Ukhuwah',       'Hasan Dzulkifli',    'Ummi Omar',        '082219876543','omar@email.com',    '2024-03-14','Selesai'),
 (64,'PSB-2024-064','Putri Amalia Sari',       '2012-05-19','P','SDN Pesanggrahan 04',            'Sari Amalia',        'Putri Wati',       '083319876543','putri@email.com',   '2024-03-15','Selesai'),
 (65,'PSB-2024-065','Qodir Abdurrahman',       '2012-09-05','L','SD Islam Al-Ittihad',            'Abdurrahman Qodir',  'Siti Fatimah',     '084419876543','qodir@email.com',   '2024-03-16','Selesai'),
 (66,'PSB-2024-066','Rania Zafirah Lubis',     '2012-01-21','P','SDN Lebak Bulus 05',             'Lubis Zafirah',      'Rania Dewi',       '085519876543','rania@email.com',   '2024-03-17','Selesai'),
 (67,'PSB-2024-067','Salim Amir Arfan',        '2012-06-07','L','SD Plus Al-Hijrah',              'Arfan Amir',         'Salimah Wati',     '086619876543','salim@email.com',   '2024-03-18','Selesai'),
 (68,'PSB-2024-068','Tiara Dewi Rahayu',       '2012-10-23','P','SDN Gandul 03',                  'Rahayu Dewi',        'Tiara Sari',       '087719876543','tiara@email.com',   '2024-03-19','Selesai'),
 (69,'PSB-2024-069','Ucok Ginting Pratama',    '2012-04-09','L','SD Islam Terpadu Quranic',       'Pratama Ginting',    'Sari Ucok',        '088819876543','ucok@email.com',    '2024-03-20','Selesai'),
 (70,'PSB-2024-070','Viola Maharani Susanto',  '2012-08-25','P','SDN Cipete Utara 02',            'Susanto Maharani',   'Viola Putri',      '089919876543','viola@email.com',   '2024-03-21','Selesai'),
 (71,'PSB-2024-071','Wafi Reza Firmansyah',    '2012-12-11','L','SD Al-Azhar 15 Jakarta',         'Firmansyah Reza',    'Wafi Wati',        '081029876543','wafi@email.com',    '2024-03-22','Selesai'),
 (72,'PSB-2024-072','Xara Selia Putri Kirana', '2012-03-27','P','SDN Fatmawati 04',               'Kirana Selia',       'Xara Dewi',        '082129876543','xara@email.com',    '2024-03-23','Selesai'),
 (73,'PSB-2024-073','Yahya Khoirul Anam',      '2012-07-13','L','SD Islam Baiturrohman',          'Anam Khoirul',       'Siti Yahya',       '083229876543','yahya@email.com',   '2024-03-24','Selesai'),
 (74,'PSB-2024-074','Zipora Aulia Khasanah',   '2012-11-29','P','SDN Pondok Pinang 03',           'Khasanah Aulia',     'Zipora Sari',      '084329876543','zipora@email.com',  '2024-03-25','Selesai'),
 (75,'PSB-2024-075','Aditya Nugraha Setiawan', '2012-05-15','L','SD Islam Terpadu Madinah',       'Setiawan Nugraha',   'Aditya Wati',      '085429876543','aditya@email.com',  '2024-03-26','Selesai'),
 (76,'PSB-2024-076','Bella Rossa Maharani',    '2012-09-01','P','SDN Jagakarsa 03',               'Maharani Rossa',     'Bella Putri',      '086529876543','bella@email.com',   '2024-03-27','Selesai'),
 (77,'PSB-2024-077','Candra Permana Jaya',     '2012-01-17','L','SD Plus Al-Irsyad',              'Jaya Permana',       'Candra Wati',      '087629876543','candra@email.com',  '2024-03-28','Selesai'),
 (78,'PSB-2024-078','Dessy Ratnasari Utami',   '2012-06-03','P','SDN Cilandak 05',                'Utami Ratna',        'Dessy Putri',      '088729876543','dessy@email.com',   '2024-03-29','Selesai'),
 (79,'PSB-2024-079','Evan Aldiansyah Putra',   '2012-10-19','L','SD Islam Darul Hikam',           'Putra Aldian',       'Sri Evan',         '089829876543','evan@email.com',    '2024-03-30','Selesai'),
 (80,'PSB-2024-080','Fira Meisya Andriani',    '2012-04-05','P','SDN Kebayoran Lama 02',          'Andriani Meisya',    'Fira Dewi',        '081929876543','fira@email.com',    '2024-04-01','Selesai'),
 (81,'PSB-2024-081','Ghazi Wira Kusuma',       '2012-08-21','L','SD Islam Terpadu Al-Muhajirin',  'Kusuma Wira',        'Ghazi Wati',       '082029876543','ghazi@email.com',   '2024-04-02','Selesai'),
 (82,'PSB-2024-082','Hilda Nur Permatasari',   '2012-12-07','P','SDN Lebak Bulus 06',             'Permata Nur',        'Hilda Sari',       '083129876543','hilda@email.com',   '2024-04-03','Selesai'),
 (83,'PSB-2024-083','Irfan Syahreza Nasution', '2012-04-23','L','SD Al-Azhar Cinere',             'Nasution Syahreza',  'Ira Irfan',        '084229876543','irfan@email.com',   '2024-04-04','Selesai'),
 (84,'PSB-2024-084','Jihan Sabrina Al-Farisi', '2012-08-09','P','SDN Gandul 04',                  'Al-Farisi Sabrina',  'Jihan Dewi',       '085329876543','jihan@email.com',   '2024-04-05','Selesai'),
 (85,'PSB-2024-085','Khalid Umar Al-Amin',     '2012-12-25','L','SD Islam Terpadu Insan Mulia',   'Al-Amin Umar',       'Khatimah Khalid',  '086429876543','khalid@email.com',  '2024-04-06','Selesai'),
 (86,'PSB-2024-086','Lana Safira Hartono',     '2012-05-11','P','SDN Cipete Selatan 03',          'Hartono Safira',     'Lana Putri',       '087529876543','lana@email.com',    '2024-04-07','Selesai'),
 (87,'PSB-2024-087','Miqdam Hafidz Ilmi',      '2012-09-27','L','SD Plus Al-Huda',                'Ilmi Hafidz',        'Siti Miqdam',      '088629876543','miqdam@email.com',  '2024-04-08','Selesai'),
 (88,'PSB-2024-088','Naura Azizah Alinda',     '2012-01-13','P','SDN Pondok Labu 04',             'Alinda Azizah',      'Naura Sari',       '089729876543','naura@email.com',   '2024-04-09','Selesai'),
 (89,'PSB-2024-089','Oki Hardianto Putra',     '2012-05-29','L','SD Islam Miftahul Huda',         'Putra Hardianto',    'Dewi Oki',         '081829876543','oki@email.com',     '2024-04-10','Selesai'),
 (90,'PSB-2024-090','Puri Ananda Safitri',     '2012-09-14','P','SDN Pesanggrahan 05',            'Safitri Ananda',     'Puri Dewi',        '082929876543','puri@email.com',    '2024-04-11','Selesai'),
 (91,'PSB-2024-091','Qusay Tegar Firmanto',    '2012-01-01','L','SD Islam Terpadu At-Taqwa',      'Firmanto Tegar',     'Siti Qusay',       '083029876543','qusay@email.com',   '2024-04-12','Selesai'),
 (92,'PSB-2024-092','Ratu Nayla Indriyani',    '2012-04-17','P','SDN Fatmawati 05',               'Indriyani Nayla',    'Ratu Putri',       '084129876543','ratu@email.com',    '2024-04-13','Selesai'),
 (93,'PSB-2024-093','Surya Bagas Prakosa',     '2012-08-03','L','SD Plus Ar-Ridwan',              'Prakosa Bagas',      'Wati Surya',       '085229876543','surya@email.com',   '2024-04-14','Selesai'),
 (94,'PSB-2024-094','Tika Nur Azizah Wahid',   '2012-11-19','P','SDN Cilandak 06',                'Wahid Nur',          'Tika Sari',        '086329876543','tika@email.com',    '2024-04-15','Selesai'),
 (95,'PSB-2024-095','Usman Harun Nasrullah',   '2012-03-05','L','SD Islam Terpadu Al-Fikri',      'Nasrullah Harun',    'Ummi Usman',       '087429876543','usman@email.com',   '2024-04-16','Selesai'),
 (96,'PSB-2024-096','Viona Ayu Pramesti',      '2012-07-21','P','SDN Jagakarsa 04',               'Pramesti Ayu',       'Viona Dewi',       '088529876543','viona@email.com',   '2024-04-17','Selesai'),
 (97,'PSB-2024-097','Wisnu Cahyo Prasetyo',    '2012-11-07','L','SD Plus Al-Kautsar',             'Prasetyo Cahyo',     'Sri Wisnu',        '089629876543','wisnu@email.com',   '2024-04-18','Selesai'),
 (98,'PSB-2024-098','Yani Qothrunnada Hasbi',  '2012-03-23','P','SDN Cipete Utara 03',            'Hasbi Qothrun',      'Yani Putri',       '081729876543','yani@email.com',    '2024-04-19','Selesai'),
 (99,'PSB-2024-099','Zikri Aufa Pangestu',     '2012-07-09','L','SD Islam Terpadu Cendekia',      'Pangestu Aufa',      'Siti Zikri',       '082829876543','zikri@email.com',   '2024-04-20','Selesai'),
(100,'PSB-2024-100','Azka Syifa Muthmainnah',  '2012-11-25','P','SDN Kebayoran Lama 04',          'Muthmainnah Syifa',  'Azka Dewi',        '083929876543','azka@email.com',    '2024-04-21','Selesai')
) AS d(seq, no_pendaftaran, nama, tanggal_lahir, jenis_kelamin, asal_sekolah,
        nama_ayah, nama_ibu, telepon, email, tanggal_daftar, status)
ON u.seq = d.seq;
GO


-- =============================================================
-- INSERT: tb_nilai (900 baris)
-- Menggunakan JOIN antara #uuid_siswa dan UUID kriteria
-- agar semua FK menggunakan UNIQUEIDENTIFIER yang benar
-- =============================================================
INSERT INTO tb_nilai (id_calon_siswa, id_kriteria, nilai)
SELECT cs.id, k.id, v.nilai
FROM (VALUES
-- seq_siswa, kode_kriteria, nilai
  (1,'C1',88),(1,'C2',100),(1,'C3',100),(1,'C4',100),(1,'C5',80),(1,'C6',92),(1,'C7',100),(1,'C8',100),(1,'C9',0),
  (2,'C1',92),(2,'C2',0),(2,'C3',0),(2,'C4',100),(2,'C5',100),(2,'C6',95),(2,'C7',100),(2,'C8',75),(2,'C9',0),
  (3,'C1',75),(3,'C2',100),(3,'C3',0),(3,'C4',75),(3,'C5',60),(3,'C6',82),(3,'C7',75),(3,'C8',75),(3,'C9',60),
  (4,'C1',65),(4,'C2',0),(4,'C3',100),(4,'C4',50),(4,'C5',0),(4,'C6',75),(4,'C7',55),(4,'C8',50),(4,'C9',100),
  (5,'C1',82),(5,'C2',0),(5,'C3',0),(5,'C4',75),(5,'C5',40),(5,'C6',80),(5,'C7',75),(5,'C8',100),(5,'C9',0),
  (6,'C1',95),(6,'C2',0),(6,'C3',0),(6,'C4',100),(6,'C5',80),(6,'C6',97),(6,'C7',100),(6,'C8',100),(6,'C9',0),
  (7,'C1',55),(7,'C2',100),(7,'C3',100),(7,'C4',25),(7,'C5',0),(7,'C6',68),(7,'C7',55),(7,'C8',50),(7,'C9',100),
  (8,'C1',79),(8,'C2',0),(8,'C3',0),(8,'C4',100),(8,'C5',60),(8,'C6',85),(8,'C7',75),(8,'C8',75),(8,'C9',0),
  (9,'C1',68),(9,'C2',0),(9,'C3',0),(9,'C4',75),(9,'C5',40),(9,'C6',72),(9,'C7',55),(9,'C8',75),(9,'C9',60),
 (10,'C1',72),(10,'C2',100),(10,'C3',0),(10,'C4',50),(10,'C5',0),(10,'C6',78),(10,'C7',75),(10,'C8',75),(10,'C9',60),
 (11,'C1',86),(11,'C2',0),(11,'C3',100),(11,'C4',75),(11,'C5',80),(11,'C6',89),(11,'C7',100),(11,'C8',75),(11,'C9',0),
 (12,'C1',60),(12,'C2',0),(12,'C3',0),(12,'C4',50),(12,'C5',0),(12,'C6',70),(12,'C7',55),(12,'C8',50),(12,'C9',100),
 (13,'C1',90),(13,'C2',100),(13,'C3',0),(13,'C4',100),(13,'C5',100),(13,'C6',93),(13,'C7',100),(13,'C8',100),(13,'C9',0),
 (14,'C1',77),(14,'C2',0),(14,'C3',0),(14,'C4',75),(14,'C5',60),(14,'C6',80),(14,'C7',75),(14,'C8',50),(14,'C9',0),
 (15,'C1',45),(15,'C2',0),(15,'C3',0),(15,'C4',25),(15,'C5',0),(15,'C6',62),(15,'C7',35),(15,'C8',25),(15,'C9',60),
 (16,'C1',84),(16,'C2',0),(16,'C3',100),(16,'C4',75),(16,'C5',40),(16,'C6',86),(16,'C7',75),(16,'C8',100),(16,'C9',0),
 (17,'C1',58),(17,'C2',0),(17,'C3',0),(17,'C4',50),(17,'C5',0),(17,'C6',65),(17,'C7',35),(17,'C8',50),(17,'C9',0),
 (18,'C1',93),(18,'C2',100),(18,'C3',100),(18,'C4',100),(18,'C5',80),(18,'C6',96),(18,'C7',100),(18,'C8',100),(18,'C9',0),
 (19,'C1',70),(19,'C2',0),(19,'C3',0),(19,'C4',75),(19,'C5',60),(19,'C6',74),(19,'C7',75),(19,'C8',75),(19,'C9',60),
 (20,'C1',80),(20,'C2',0),(20,'C3',0),(20,'C4',100),(20,'C5',80),(20,'C6',83),(20,'C7',75),(20,'C8',75),(20,'C9',0),
 (21,'C1',62),(21,'C2',100),(21,'C3',0),(21,'C4',25),(21,'C5',0),(21,'C6',71),(21,'C7',55),(21,'C8',50),(21,'C9',60),
 (22,'C1',87),(22,'C2',0),(22,'C3',100),(22,'C4',100),(22,'C5',60),(22,'C6',91),(22,'C7',100),(22,'C8',100),(22,'C9',0),
 (23,'C1',73),(23,'C2',0),(23,'C3',0),(23,'C4',75),(23,'C5',40),(23,'C6',77),(23,'C7',75),(23,'C8',75),(23,'C9',0),
 (24,'C1',50),(24,'C2',0),(24,'C3',0),(24,'C4',25),(24,'C5',0),(24,'C6',63),(24,'C7',35),(24,'C8',25),(24,'C9',100),
 (25,'C1',83),(25,'C2',100),(25,'C3',0),(25,'C4',75),(25,'C5',40),(25,'C6',85),(25,'C7',75),(25,'C8',75),(25,'C9',0),
 (26,'C1',67),(26,'C2',0),(26,'C3',0),(26,'C4',50),(26,'C5',0),(26,'C6',74),(26,'C7',55),(26,'C8',50),(26,'C9',60),
 (27,'C1',76),(27,'C2',0),(27,'C3',100),(27,'C4',75),(27,'C5',60),(27,'C6',81),(27,'C7',75),(27,'C8',75),(27,'C9',0),
 (28,'C1',91),(28,'C2',0),(28,'C3',0),(28,'C4',100),(28,'C5',100),(28,'C6',94),(28,'C7',100),(28,'C8',100),(28,'C9',0),
 (29,'C1',57),(29,'C2',0),(29,'C3',0),(29,'C4',25),(29,'C5',0),(29,'C6',66),(29,'C7',55),(29,'C8',50),(29,'C9',60),
 (30,'C1',78),(30,'C2',0),(30,'C3',0),(30,'C4',75),(30,'C5',40),(30,'C6',83),(30,'C7',75),(30,'C8',75),(30,'C9',0),
 (31,'C1',85),(31,'C2',100),(31,'C3',0),(31,'C4',75),(31,'C5',80),(31,'C6',88),(31,'C7',75),(31,'C8',75),(31,'C9',0),
 (32,'C1',63),(32,'C2',0),(32,'C3',100),(32,'C4',50),(32,'C5',0),(32,'C6',73),(32,'C7',55),(32,'C8',50),(32,'C9',60),
 (33,'C1',89),(33,'C2',0),(33,'C3',0),(33,'C4',100),(33,'C5',80),(33,'C6',90),(33,'C7',100),(33,'C8',100),(33,'C9',0),
 (34,'C1',74),(34,'C2',0),(34,'C3',0),(34,'C4',75),(34,'C5',60),(34,'C6',79),(34,'C7',75),(34,'C8',75),(34,'C9',0),
 (35,'C1',48),(35,'C2',0),(35,'C3',0),(35,'C4',25),(35,'C5',0),(35,'C6',60),(35,'C7',35),(35,'C8',25),(35,'C9',100),
 (36,'C1',94),(36,'C2',100),(36,'C3',100),(36,'C4',100),(36,'C5',100),(36,'C6',96),(36,'C7',100),(36,'C8',100),(36,'C9',0),
 (37,'C1',71),(37,'C2',0),(37,'C3',0),(37,'C4',75),(37,'C5',40),(37,'C6',76),(37,'C7',55),(37,'C8',75),(37,'C9',0),
 (38,'C1',66),(38,'C2',0),(38,'C3',100),(38,'C4',50),(38,'C5',0),(38,'C6',74),(38,'C7',55),(38,'C8',50),(38,'C9',60),
 (39,'C1',81),(39,'C2',0),(39,'C3',0),(39,'C4',75),(39,'C5',40),(39,'C6',84),(39,'C7',75),(39,'C8',75),(39,'C9',0),
 (40,'C1',88),(40,'C2',0),(40,'C3',100),(40,'C4',100),(40,'C5',60),(40,'C6',89),(40,'C7',100),(40,'C8',75),(40,'C9',0),
 (41,'C1',59),(41,'C2',0),(41,'C3',0),(41,'C4',50),(41,'C5',0),(41,'C6',67),(41,'C7',35),(41,'C8',50),(41,'C9',60),
 (42,'C1',77),(42,'C2',0),(42,'C3',0),(42,'C4',75),(42,'C5',60),(42,'C6',81),(42,'C7',75),(42,'C8',75),(42,'C9',0),
 (43,'C1',85),(43,'C2',100),(43,'C3',0),(43,'C4',100),(43,'C5',80),(43,'C6',87),(43,'C7',100),(43,'C8',100),(43,'C9',0),
 (44,'C1',64),(44,'C2',0),(44,'C3',0),(44,'C4',50),(44,'C5',0),(44,'C6',72),(44,'C7',55),(44,'C8',50),(44,'C9',100),
 (45,'C1',90),(45,'C2',0),(45,'C3',100),(45,'C4',100),(45,'C5',80),(45,'C6',92),(45,'C7',100),(45,'C8',100),(45,'C9',0),
 (46,'C1',53),(46,'C2',0),(46,'C3',0),(46,'C4',25),(46,'C5',0),(46,'C6',64),(46,'C7',35),(46,'C8',25),(46,'C9',60),
 (47,'C1',82),(47,'C2',100),(47,'C3',0),(47,'C4',75),(47,'C5',40),(47,'C6',86),(47,'C7',75),(47,'C8',75),(47,'C9',0),
 (48,'C1',96),(48,'C2',0),(48,'C3',0),(48,'C4',100),(48,'C5',100),(48,'C6',98),(48,'C7',100),(48,'C8',100),(48,'C9',0),
 (49,'C1',69),(49,'C2',0),(49,'C3',0),(49,'C4',75),(49,'C5',40),(49,'C6',75),(49,'C7',55),(49,'C8',75),(49,'C9',0),
 (50,'C1',74),(50,'C2',100),(50,'C3',100),(50,'C4',50),(50,'C5',0),(50,'C6',79),(50,'C7',75),(50,'C8',75),(50,'C9',60),
 (51,'C1',61),(51,'C2',0),(51,'C3',0),(51,'C4',50),(51,'C5',0),(51,'C6',70),(51,'C7',55),(51,'C8',50),(51,'C9',60),
 (52,'C1',87),(52,'C2',0),(52,'C3',100),(52,'C4',100),(52,'C5',80),(52,'C6',89),(52,'C7',100),(52,'C8',100),(52,'C9',0),
 (53,'C1',56),(53,'C2',0),(53,'C3',0),(53,'C4',25),(53,'C5',0),(53,'C6',64),(53,'C7',35),(53,'C8',25),(53,'C9',100),
 (54,'C1',80),(54,'C2',0),(54,'C3',0),(54,'C4',75),(54,'C5',60),(54,'C6',83),(54,'C7',75),(54,'C8',75),(54,'C9',0),
 (55,'C1',93),(55,'C2',100),(55,'C3',0),(55,'C4',100),(55,'C5',100),(55,'C6',94),(55,'C7',100),(55,'C8',100),(55,'C9',0),
 (56,'C1',72),(56,'C2',0),(56,'C3',100),(56,'C4',75),(56,'C5',40),(56,'C6',78),(56,'C7',75),(56,'C8',75),(56,'C9',0),
 (57,'C1',44),(57,'C2',0),(57,'C3',0),(57,'C4',25),(57,'C5',0),(57,'C6',61),(57,'C7',35),(57,'C8',25),(57,'C9',60),
 (58,'C1',89),(58,'C2',0),(58,'C3',0),(58,'C4',100),(58,'C5',80),(58,'C6',91),(58,'C7',100),(58,'C8',75),(58,'C9',0),
 (59,'C1',67),(59,'C2',100),(59,'C3',0),(59,'C4',50),(59,'C5',0),(59,'C6',74),(59,'C7',55),(59,'C8',75),(59,'C9',60),
 (60,'C1',78),(60,'C2',0),(60,'C3',100),(60,'C4',75),(60,'C5',60),(60,'C6',82),(60,'C7',75),(60,'C8',75),(60,'C9',0),
 (61,'C1',51),(61,'C2',0),(61,'C3',0),(61,'C4',25),(61,'C5',0),(61,'C6',63),(61,'C7',35),(61,'C8',25),(61,'C9',0),
 (62,'C1',85),(62,'C2',0),(62,'C3',0),(62,'C4',100),(62,'C5',80),(62,'C6',87),(62,'C7',100),(62,'C8',100),(62,'C9',0),
 (63,'C1',76),(63,'C2',100),(63,'C3',100),(63,'C4',75),(63,'C5',40),(63,'C6',81),(63,'C7',75),(63,'C8',75),(63,'C9',0),
 (64,'C1',62),(64,'C2',0),(64,'C3',0),(64,'C4',50),(64,'C5',0),(64,'C6',71),(64,'C7',55),(64,'C8',50),(64,'C9',60),
 (65,'C1',83),(65,'C2',0),(65,'C3',0),(65,'C4',75),(65,'C5',60),(65,'C6',85),(65,'C7',75),(65,'C8',75),(65,'C9',0),
 (66,'C1',91),(66,'C2',0),(66,'C3',100),(66,'C4',100),(66,'C5',80),(66,'C6',93),(66,'C7',100),(66,'C8',100),(66,'C9',0),
 (67,'C1',69),(67,'C2',100),(67,'C3',0),(67,'C4',50),(67,'C5',0),(67,'C6',75),(67,'C7',55),(67,'C8',75),(67,'C9',60),
 (68,'C1',79),(68,'C2',0),(68,'C3',0),(68,'C4',75),(68,'C5',60),(68,'C6',82),(68,'C7',75),(68,'C8',75),(68,'C9',0),
 (69,'C1',47),(69,'C2',0),(69,'C3',0),(69,'C4',25),(69,'C5',0),(69,'C6',62),(69,'C7',35),(69,'C8',25),(69,'C9',60),
 (70,'C1',86),(70,'C2',0),(70,'C3',100),(70,'C4',75),(70,'C5',40),(70,'C6',88),(70,'C7',75),(70,'C8',100),(70,'C9',0),
 (71,'C1',94),(71,'C2',100),(71,'C3',0),(71,'C4',100),(71,'C5',100),(71,'C6',95),(71,'C7',100),(71,'C8',100),(71,'C9',0),
 (72,'C1',57),(72,'C2',0),(72,'C3',0),(72,'C4',50),(72,'C5',0),(72,'C6',66),(72,'C7',55),(72,'C8',50),(72,'C9',0),
 (73,'C1',75),(73,'C2',100),(73,'C3',0),(73,'C4',75),(73,'C5',60),(73,'C6',80),(73,'C7',75),(73,'C8',75),(73,'C9',0),
 (74,'C1',88),(74,'C2',0),(74,'C3',100),(74,'C4',100),(74,'C5',80),(74,'C6',90),(74,'C7',100),(74,'C8',100),(74,'C9',0),
 (75,'C1',63),(75,'C2',0),(75,'C3',0),(75,'C4',50),(75,'C5',0),(75,'C6',72),(75,'C7',55),(75,'C8',50),(75,'C9',60),
 (76,'C1',80),(76,'C2',0),(76,'C3',0),(76,'C4',100),(76,'C5',80),(76,'C6',84),(76,'C7',75),(76,'C8',75),(76,'C9',0),
 (77,'C1',73),(77,'C2',100),(77,'C3',100),(77,'C4',75),(77,'C5',40),(77,'C6',78),(77,'C7',75),(77,'C8',75),(77,'C9',0),
 (78,'C1',92),(78,'C2',0),(78,'C3',0),(78,'C4',100),(78,'C5',100),(78,'C6',93),(78,'C7',100),(78,'C8',100),(78,'C9',0),
 (79,'C1',54),(79,'C2',0),(79,'C3',0),(79,'C4',25),(79,'C5',0),(79,'C6',63),(79,'C7',35),(79,'C8',25),(79,'C9',60),
 (80,'C1',84),(80,'C2',0),(80,'C3',100),(80,'C4',75),(80,'C5',60),(80,'C6',87),(80,'C7',75),(80,'C8',100),(80,'C9',0),
 (81,'C1',70),(81,'C2',100),(81,'C3',0),(81,'C4',50),(81,'C5',0),(81,'C6',76),(81,'C7',55),(81,'C8',75),(81,'C9',60),
 (82,'C1',87),(82,'C2',0),(82,'C3',0),(82,'C4',100),(82,'C5',80),(82,'C6',89),(82,'C7',100),(82,'C8',75),(82,'C9',0),
 (83,'C1',65),(83,'C2',0),(83,'C3',100),(83,'C4',50),(83,'C5',0),(83,'C6',74),(83,'C7',55),(83,'C8',50),(83,'C9',60),
 (84,'C1',91),(84,'C2',0),(84,'C3',0),(84,'C4',100),(84,'C5',100),(84,'C6',93),(84,'C7',100),(84,'C8',100),(84,'C9',0),
 (85,'C1',60),(85,'C2',100),(85,'C3',0),(85,'C4',50),(85,'C5',0),(85,'C6',70),(85,'C7',55),(85,'C8',75),(85,'C9',60),
 (86,'C1',79),(86,'C2',0),(86,'C3',100),(86,'C4',75),(86,'C5',60),(86,'C6',83),(86,'C7',75),(86,'C8',75),(86,'C9',0),
 (87,'C1',97),(87,'C2',100),(87,'C3',100),(87,'C4',100),(87,'C5',100),(87,'C6',99),(87,'C7',100),(87,'C8',100),(87,'C9',0),
 (88,'C1',58),(88,'C2',0),(88,'C3',0),(88,'C4',25),(88,'C5',0),(88,'C6',67),(88,'C7',35),(88,'C8',50),(88,'C9',100),
 (89,'C1',82),(89,'C2',0),(89,'C3',0),(89,'C4',75),(89,'C5',40),(89,'C6',85),(89,'C7',75),(89,'C8',75),(89,'C9',0),
 (90,'C1',75),(90,'C2',0),(90,'C3',100),(90,'C4',100),(90,'C5',80),(90,'C6',80),(90,'C7',100),(90,'C8',75),(90,'C9',0),
 (91,'C1',49),(91,'C2',0),(91,'C3',0),(91,'C4',25),(91,'C5',0),(91,'C6',61),(91,'C7',35),(91,'C8',25),(91,'C9',60),
 (92,'C1',86),(92,'C2',0),(92,'C3',0),(92,'C4',100),(92,'C5',80),(92,'C6',89),(92,'C7',100),(92,'C8',100),(92,'C9',0),
 (93,'C1',73),(93,'C2',100),(93,'C3',0),(93,'C4',75),(93,'C5',40),(93,'C6',78),(93,'C7',75),(93,'C8',75),(93,'C9',0),
 (94,'C1',68),(94,'C2',0),(94,'C3',100),(94,'C4',50),(94,'C5',0),(94,'C6',75),(94,'C7',55),(94,'C8',50),(94,'C9',60),
 (95,'C1',93),(95,'C2',100),(95,'C3',0),(95,'C4',100),(95,'C5',100),(95,'C6',95),(95,'C7',100),(95,'C8',100),(95,'C9',0),
 (96,'C1',55),(96,'C2',0),(96,'C3',0),(96,'C4',50),(96,'C5',0),(96,'C6',65),(96,'C7',55),(96,'C8',50),(96,'C9',60),
 (97,'C1',84),(97,'C2',0),(97,'C3',100),(97,'C4',75),(97,'C5',40),(97,'C6',87),(97,'C7',75),(97,'C8',75),(97,'C9',0),
 (98,'C1',77),(98,'C2',0),(98,'C3',0),(98,'C4',100),(98,'C5',80),(98,'C6',82),(98,'C7',100),(98,'C8',75),(98,'C9',0),
 (99,'C1',61),(99,'C2',100),(99,'C3',0),(99,'C4',25),(99,'C5',0),(99,'C6',70),(99,'C7',55),(99,'C8',50),(99,'C9',60),
(100,'C1',90),(100,'C2',0),(100,'C3',100),(100,'C4',100),(100,'C5',80),(100,'C6',92),(100,'C7',100),(100,'C8',100),(100,'C9',0)
) AS v(seq, kode, nilai)
JOIN #uuid_siswa u ON u.seq = v.seq
JOIN tb_calon_siswa cs ON cs.id = u.uid
JOIN tb_kriteria k ON k.kode = v.kode;

-- Bersihkan tabel staging
DROP TABLE #uuid_siswa;
GO


-- =============================================================
-- VIEW: Rekapitulasi nilai per siswa (pivot)
-- =============================================================
CREATE VIEW vw_rekapitulasi_nilai AS
SELECT
    cs.id,
    cs.no_pendaftaran,
    cs.nama,
    cs.jenis_kelamin,
    cs.asal_sekolah,
    MAX(CASE WHEN k.kode='C1' THEN n.nilai ELSE 0 END) AS C1_TesAkademik,
    MAX(CASE WHEN k.kode='C2' THEN n.nilai ELSE 0 END) AS C2_OrangTuaAlumni,
    MAX(CASE WHEN k.kode='C3' THEN n.nilai ELSE 0 END) AS C3_FaktorSaudara,
    MAX(CASE WHEN k.kode='C4' THEN n.nilai ELSE 0 END) AS C4_KontribusiPendidikan,
    MAX(CASE WHEN k.kode='C5' THEN n.nilai ELSE 0 END) AS C5_Prestasi,
    MAX(CASE WHEN k.kode='C6' THEN n.nilai ELSE 0 END) AS C6_NilaiRapor,
    MAX(CASE WHEN k.kode='C7' THEN n.nilai ELSE 0 END) AS C7_Wawancara,
    MAX(CASE WHEN k.kode='C8' THEN n.nilai ELSE 0 END) AS C8_Observer,
    MAX(CASE WHEN k.kode='C9' THEN n.nilai ELSE 0 END) AS C9_Beasiswa
FROM tb_calon_siswa cs
JOIN tb_nilai n ON n.id_calon_siswa = cs.id
JOIN tb_kriteria k ON k.id = n.id_kriteria
GROUP BY cs.id, cs.no_pendaftaran, cs.nama, cs.jenis_kelamin, cs.asal_sekolah;
GO

-- VIEW: Hasil SAW dengan data siswa
CREATE VIEW vw_hasil_saw AS
SELECT
    hs.ranking,
    cs.no_pendaftaran,
    cs.nama,
    cs.jenis_kelamin,
    cs.asal_sekolah,
    CAST(hs.nilai_vi * 100 AS DECIMAL(6,2)) AS nilai_persen,
    hs.nilai_vi,
    hs.cutoff,
    hs.kuota,
    hs.status_kelulusan,
    hs.tanggal_hitung
FROM tb_hasil_saw hs
JOIN tb_calon_siswa cs ON cs.id = hs.id_calon_siswa;
GO

-- =============================================================
-- VERIFIKASI DATA
-- =============================================================
SELECT 'tb_users'        AS [Tabel], COUNT(*) AS [Jumlah Data] FROM tb_users
UNION ALL SELECT 'tb_tahun_ajaran', COUNT(*) FROM tb_tahun_ajaran
UNION ALL SELECT 'tb_kriteria',     COUNT(*) FROM tb_kriteria
UNION ALL SELECT 'tb_skala_nilai',  COUNT(*) FROM tb_skala_nilai
UNION ALL SELECT 'tb_calon_siswa',  COUNT(*) FROM tb_calon_siswa
UNION ALL SELECT 'tb_nilai',        COUNT(*) FROM tb_nilai;
GO

-- Preview: 10 siswa pertama dengan nilai
SELECT TOP 10
    cs.no_pendaftaran,
    cs.nama,
    cs.jenis_kelamin,
    n_c1.nilai AS C1,
    n_c6.nilai AS C6,
    cs.tanggal_daftar
FROM tb_calon_siswa cs
LEFT JOIN tb_nilai n_c1 ON n_c1.id_calon_siswa = cs.id
    AND n_c1.id_kriteria = (SELECT id FROM tb_kriteria WHERE kode = 'C1')
LEFT JOIN tb_nilai n_c6 ON n_c6.id_calon_siswa = cs.id
    AND n_c6.id_kriteria = (SELECT id FROM tb_kriteria WHERE kode = 'C6')
ORDER BY cs.no_pendaftaran;
GO
