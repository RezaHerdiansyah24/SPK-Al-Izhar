-- =============================================================
-- STEP 5 of 8 : INSERT 100 DATA CALON SISWA
-- Jalankan setelah STEP 4
-- PENTING: Jangan tutup koneksi setelah step ini selesai!
--          Tabel temp #uuid_siswa dibutuhkan oleh STEP 6.
-- =============================================================

USE SCHEMA_SPK;
GO

-- -------------------------------------------------------------
-- BAGIAN A: Bersihkan data lama (jika step ini dijalankan ulang)
-- -------------------------------------------------------------
-- Hapus nilai dulu karena ada FK ke calon_siswa
DELETE FROM tb_nilai        WHERE id_calon_siswa IN (SELECT id FROM tb_calon_siswa WHERE id_tahun_ajaran = (SELECT id FROM tb_tahun_ajaran WHERE tahun = '2024/2025'));
DELETE FROM tb_calon_siswa  WHERE id_tahun_ajaran = (SELECT id FROM tb_tahun_ajaran WHERE tahun = '2024/2025');
-- Drop tabel staging jika masih ada dari run sebelumnya
IF OBJECT_ID('tempdb..#uuid_siswa') IS NOT NULL DROP TABLE #uuid_siswa;
PRINT '>> Data lama dibersihkan (jika ada).';
GO

-- -------------------------------------------------------------
-- BAGIAN B: Buat tabel staging + generate 100 UUID
-- -------------------------------------------------------------
CREATE TABLE #uuid_siswa (
    seq INT PRIMARY KEY,
    uid UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID()
);
GO

DECLARE @i INT = 1;
WHILE @i <= 100
BEGIN
    INSERT INTO #uuid_siswa (seq) VALUES (@i);
    SET @i = @i + 1;
END;
PRINT '>> 100 UUID siswa berhasil digenerate.';
GO

-- -------------------------------------------------------------
-- BAGIAN C: Insert calon siswa
-- @ta diambil pakai SELECT INTO variabel dalam satu batch
-- -------------------------------------------------------------
DECLARE @ta UNIQUEIDENTIFIER;
SELECT @ta = id FROM tb_tahun_ajaran WHERE tahun = '2024/2025';

INSERT INTO tb_calon_siswa
    (id, id_tahun_ajaran, no_pendaftaran, nama, tanggal_lahir, jenis_kelamin,
     asal_sekolah, nama_ayah, nama_ibu, telepon, email, tanggal_daftar, status)
SELECT
    u.uid,
    @ta,
    d.no_pendaftaran,
    d.nama,
    CAST(d.tanggal_lahir  AS DATE),
    d.jenis_kelamin,
    d.asal_sekolah,
    d.nama_ayah,
    d.nama_ibu,
    d.telepon,
    d.email,
    CAST(d.tanggal_daftar AS DATE),
    d.status
FROM #uuid_siswa u
JOIN (VALUES
  (  1,'PSB-2024-001','Ahmad Farhan Maulana',    '2012-03-15','L','SDN Pondok Labu 01',             'Rizky Maulana',      'Siti Rahayu',      '081234567890','farhan@email.com',   '2024-01-10','Selesai'),
  (  2,'PSB-2024-002','Bunga Maharani Putri',    '2012-07-22','P','SD Al-Azhar Kebayoran',           'Dodi Maharani',      'Niken Sari',       '082345678901','bunga@email.com',    '2024-01-11','Selesai'),
  (  3,'PSB-2024-003','Dimas Ari Wibowo',        '2012-11-05','L','SD Islam Terpadu Harapan',        'Hendra Wibowo',      'Dewi Kartika',     '083456789012','dimas@email.com',    '2024-01-12','Selesai'),
  (  4,'PSB-2024-004','Elisa Amelia Zahwa',      '2012-05-18','P','SDN Fatmawati 02',                'Bambang Santoso',    'Rina Amelia',      '084567890123','elisa@email.com',    '2024-01-13','Selesai'),
  (  5,'PSB-2024-005','Fariz Ramadhan Akbar',    '2012-09-30','L','SDN Lebak Bulus 03',              'Akbar Ramadhan',     'Yunita Sari',      '085678901234','fariz@email.com',    '2024-01-14','Selesai'),
  (  6,'PSB-2024-006','Ghina Salsabila Nur',     '2012-01-25','P','SD Plus Ar-Rohman',               'Nur Hidayat',        'Salsabila Putri',  '086789012345','ghina@email.com',    '2024-01-15','Selesai'),
  (  7,'PSB-2024-007','Haikal Zafran Ibrahim',   '2012-06-10','L','SDN Cilandak 04',                 'Ibrahim Zafran',     'Miranti Dewi',     '087890123456','haikal@email.com',   '2024-01-16','Selesai'),
  (  8,'PSB-2024-008','Indira Keisha Azzahra',   '2012-12-03','P','SD Islam Al-Khairat',             'Azzahra Putra',      'Keisha Mardiani',  '088901234567','indira@email.com',   '2024-01-17','Selesai'),
  (  9,'PSB-2024-009','Jundi Alfarizi Hakim',    '2012-04-08','L','SD Harapan Bangsa',               'Hakim Alfarizi',     'Suci Rahayu',      '089012345678','jundi@email.com',    '2024-01-18','Selesai'),
  ( 10,'PSB-2024-010','Kania Putri Soleha',      '2012-08-19','P','SDN Gandul 01',                   'Soleha Permana',     'Yanti Putri',      '081109876543','kania@email.com',    '2024-01-19','Selesai'),
  ( 11,'PSB-2024-011','Luthfi Hamdani Saputra',  '2012-02-14','L','SD Al-Amanah',                    'Saputra Hamdani',    'Lilis Suryani',    '082109876543','luthfi@email.com',   '2024-01-20','Selesai'),
  ( 12,'PSB-2024-012','Mira Zahratul Jannah',    '2012-10-27','P','SDN Jagakarsa 02',                'Jannah Permana',     'Zahratul Hidayah', '083209876543','mira@email.com',     '2024-01-21','Selesai'),
  ( 13,'PSB-2024-013','Nabhan Atsari Fauzi',     '2012-07-02','L','SDN Cipete Utara 01',             'Fauzi Atsari',       'Nurul Hasanah',    '084309876543','nabhan@email.com',   '2024-01-22','Selesai'),
  ( 14,'PSB-2024-014','Oriza Sativa Purnama',    '2012-03-20','P','SD Islam Terpadu Bina Ilmu',      'Purnama Sativa',     'Widi Astuti',      '085409876543','oriza@email.com',    '2024-01-23','Selesai'),
  ( 15,'PSB-2024-015','Pasha Naufal Ardian',     '2012-11-14','L','SDN Pesanggrahan 03',             'Ardian Naufal',      'Rini Puspita',     '086509876543','pasha@email.com',    '2024-01-24','Selesai'),
  ( 16,'PSB-2024-016','Qisthi Maulida Rachman',  '2012-06-28','P','SD Al-Khairiyah',                 'Rachman Maulid',     'Qisthi Amalia',    '087609876543','qisthi@email.com',   '2024-01-25','Selesai'),
  ( 17,'PSB-2024-017','Rafif Dzikri Pranata',    '2012-01-09','L','SDN Pesanggrahan 01',             'Pranata Dzikri',     'Siti Aminah',      '088709876543','rafif@email.com',    '2024-01-26','Selesai'),
  ( 18,'PSB-2024-018','Salwa Nadhira Kamila',    '2012-09-12','P','SD Islam Al-Bayyinah',            'Kamila Nadhira',     'Fitri Salwa',      '089809876543','salwa@email.com',    '2024-01-27','Selesai'),
  ( 19,'PSB-2024-019','Taufiq Hidayatullah',     '2012-04-23','L','SDN Pondok Pinang 02',            'Hidayatullah Hakim', 'Tuti Wulandari',   '081309876543','taufiq@email.com',   '2024-01-28','Selesai'),
  ( 20,'PSB-2024-020','Ulfah Khairiatul Amini',  '2012-12-18','P','SD Islam Al-Firdaus',             'Amini Khairi',       'Ulfah Nuraini',    '082409876543','ulfah@email.com',    '2024-01-29','Selesai'),
  ( 21,'PSB-2024-021','Wahyu Prasetya Aji',      '2012-05-07','L','SDN Cilandak Barat 02',           'Aji Prasetya',       'Wahyuni Dewi',     '083509876543','wahyu@email.com',    '2024-01-30','Selesai'),
  ( 22,'PSB-2024-022','Yasmin Azizah Putri',     '2012-08-31','P','SD Plus Al-Aqsha',                'Azizah Hasan',       'Yasmin Fadilah',   '084609876543','yasmin@email.com',   '2024-02-01','Selesai'),
  ( 23,'PSB-2024-023','Zaky Muharram Lazuardi',  '2012-02-26','L','SD Islam Nurul Fikri',            'Lazuardi Muharram',  'Zaky Pratiwi',     '085709876543','zaky@email.com',     '2024-02-02','Selesai'),
  ( 24,'PSB-2024-024','Adila Rahma Pertiwi',     '2012-10-04','P','SDN Lebak Bulus 01',              'Pertiwi Rahma',      'Adila Sari',       '086809876543','adila@email.com',    '2024-02-03','Selesai'),
  ( 25,'PSB-2024-025','Bagas Putra Mahendra',    '2012-07-17','L','SD Islam Terpadu Al-Iman',        'Mahendra Putra',     'Bagas Dewi',       '087909876543','bagas@email.com',    '2024-02-04','Selesai'),
  ( 26,'PSB-2024-026','Cantika Nabilah Fauziah', '2012-03-08','P','SDN Fatmawati 01',                'Fauziah Irfan',      'Cantika Dewi',     '081019876543','cantika@email.com',  '2024-02-05','Selesai'),
  ( 27,'PSB-2024-027','Daffa Rizky Kurniawan',   '2012-11-22','L','SDN Kebayoran Lama 03',           'Kurniawan Rizky',    'Daffa Sari',       '082119876543','daffa@email.com',    '2024-02-06','Selesai'),
  ( 28,'PSB-2024-028','Erisa Putri Handayani',   '2012-05-30','P','SD Integral Luqman Al-Hakim',     'Handayani Santoso',  'Erisa Wulan',      '083219876543','erisa@email.com',    '2024-02-07','Selesai'),
  ( 29,'PSB-2024-029','Fawwaz Al-Biruni Hakim',  '2012-09-05','L','SD Islam Al-Madinah',             'Hakim Al-Biruni',    'Fawwaz Rahmah',    '084319876543','fawwaz@email.com',   '2024-02-08','Selesai'),
  ( 30,'PSB-2024-030','Galuh Ayu Andini',        '2012-01-17','P','SDN Cipete Selatan 02',           'Andini Putra',       'Galuh Pertiwi',    '085419876543','galuh@email.com',    '2024-02-09','Selesai'),
  ( 31,'PSB-2024-031','Hamzah Faturrahman',      '2012-06-03','L','SD Islam Al-Hikmah',              'Faturrahman Halim',  'Nurhayati',        '086519876543','hamzah@email.com',   '2024-02-10','Selesai'),
  ( 32,'PSB-2024-032','Isna Mardiana Fitri',     '2012-10-19','P','SDN Lebak Bulus 02',              'Fitri Mardian',      'Isna Wulandari',   '087619876543','isna@email.com',     '2024-02-11','Selesai'),
  ( 33,'PSB-2024-033','Jafar Shiddiq Karim',     '2012-04-11','L','SD Plus Al-Birr',                 'Karim Jafar',        'Rina Shiddiq',     '088719876543','jafar@email.com',    '2024-02-12','Selesai'),
  ( 34,'PSB-2024-034','Khansa Aulia Ramadhani',  '2012-08-25','P','SD Islam Terpadu Annida',         'Ramadhani Aulia',    'Khansa Putri',     '089819876543','khansa@email.com',   '2024-02-13','Selesai'),
  ( 35,'PSB-2024-035','Latif Baharrudin Salim',  '2012-12-01','L','SDN Pondok Labu 03',              'Salim Baharrudin',   'Latif Wati',       '081419876543','latif@email.com',    '2024-02-14','Selesai'),
  ( 36,'PSB-2024-036','Maulida Syifa Azzahra',   '2012-03-28','P','SD Al-Azhar 15 Pamulang',         'Azzahra Syifa',      'Maulida Hasanah',  '082519876543','maulida@email.com',  '2024-02-15','Selesai'),
  ( 37,'PSB-2024-037','Nabil Firdaus Hakiki',    '2012-07-14','L','SD Islam Darul Hikmah',           'Hakiki Firdaus',     'Nabilah Rahayu',   '083619876543','nabil@email.com',    '2024-02-16','Selesai'),
  ( 38,'PSB-2024-038','Olivia Sari Dewanti',     '2012-11-30','P','SDN Cilandak 02',                 'Dewanti Sari',       'Olivia Putri',     '084719876543','olivia@email.com',   '2024-02-17','Selesai'),
  ( 39,'PSB-2024-039','Prasetyo Iman Nugroho',   '2012-05-16','L','SD Islam Raudhatul Jannah',       'Nugroho Iman',       'Prasetyo Wati',    '085819876543','prasetyo@email.com', '2024-02-18','Selesai'),
  ( 40,'PSB-2024-040','Raisa Kamila Husna',      '2012-09-02','P','SDN Gandul 02',                   'Husna Kamila',       'Raisa Sari',       '086919876543','raisa@email.com',    '2024-02-19','Selesai'),
  ( 41,'PSB-2024-041','Syahrul Ramzi Lubis',     '2012-01-21','L','SD Plus Al-Furqan',               'Lubis Ramzi',        'Syahrul Wati',     '087019876543','syahrul@email.com',  '2024-02-20','Selesai'),
  ( 42,'PSB-2024-042','Tasya Amira Pradipta',    '2012-06-07','P','SDN Pesanggrahan 02',             'Pradipta Amira',     'Tasya Dewi',       '088119876543','tasya@email.com',    '2024-02-21','Selesai'),
  ( 43,'PSB-2024-043','Umar Farouq Habibi',      '2012-10-23','L','SD Islam Terpadu Baitussalam',    'Habibi Farouq',      'Ummi Kulsum',      '089219876543','umar@email.com',     '2024-02-22','Selesai'),
  ( 44,'PSB-2024-044','Vinka Aurellia Santika',  '2012-04-09','P','SDN Pondok Pinang 01',            'Santika Aurel',      'Vinka Pratiwi',    '081319876543','vinka@email.com',    '2024-02-23','Selesai'),
  ( 45,'PSB-2024-045','Wildan Syarif Hidayat',   '2012-08-15','L','SD Islam Al-Azhar Kebayoran',     'Hidayat Syarif',     'Wildan Wati',      '082419876543','wildan@email.com',   '2024-02-24','Selesai'),
  ( 46,'PSB-2024-046','Xenia Putri Anggraini',   '2012-12-31','P','SDN Lebak Bulus 04',              'Anggraini Putra',    'Xenia Sari',       '083519876543','xenia@email.com',    '2024-02-25','Selesai'),
  ( 47,'PSB-2024-047','Yusuf Abdillah Majid',    '2012-03-17','L','SD Islam Terpadu Al-Khairaat',    'Majid Abdillah',     'Siti Yusuf',       '084619876543','yusuf@email.com',    '2024-02-26','Selesai'),
  ( 48,'PSB-2024-048','Zahra Bintang Permata',   '2012-07-03','P','SDN Cilandak 01',                 'Permata Bintang',    'Zahra Dewi',       '085719876543','zahra@email.com',    '2024-02-27','Selesai'),
  ( 49,'PSB-2024-049','Akmal Fadillah Putra',    '2012-11-19','L','SD Al-Amanah Cinere',             'Putra Fadillah',     'Akmal Wati',       '086819876543','akmal@email.com',    '2024-02-28','Selesai'),
  ( 50,'PSB-2024-050','Balqis Siti Maryam',      '2012-05-05','P','SDN Jagakarsa 01',                'Maryam Siti',        'Balqis Putri',     '087919876543','balqis@email.com',   '2024-03-01','Selesai'),
  ( 51,'PSB-2024-051','Chairil Anwar Saputra',   '2012-09-21','L','SD Islam Darul Ulum',             'Saputra Anwar',      'Nuraini Chairil',  '088019876543','chairil@email.com',  '2024-03-02','Selesai'),
  ( 52,'PSB-2024-052','Dinda Amaliya Kusuma',    '2012-01-07','P','SDN Fatmawati 03',                'Kusuma Dinda',       'Amaliya Putri',    '089119876543','dinda@email.com',    '2024-03-03','Selesai'),
  ( 53,'PSB-2024-053','Egi Pratama Hidayat',     '2012-05-23','L','SD Islam Al-Ikhlas',              'Hidayat Pratama',    'Sri Egi',          '081219876543','egi@email.com',      '2024-03-04','Selesai'),
  ( 54,'PSB-2024-054','Farah Nabila Zahra',      '2012-09-09','P','SDN Cipete Selatan 01',           'Zahra Nabila',       'Farah Sari',       '082319876543','farah@email.com',    '2024-03-05','Selesai'),
  ( 55,'PSB-2024-055','Gibran Alvaro Fauzan',    '2012-01-25','L','SD Plus Ar-Rasyid',               'Fauzan Alvaro',      'Wulandari Gibran', '083419876543','gibran@email.com',   '2024-03-06','Selesai'),
  ( 56,'PSB-2024-056','Hana Muslimah Cahya',     '2012-06-11','P','SD Islam Terpadu Darussalam',     'Cahya Muslim',       'Hana Putri',       '084519876543','hana@email.com',     '2024-03-07','Selesai'),
  ( 57,'PSB-2024-057','Ilham Bukhori Siddiq',    '2012-10-27','L','SDN Pondok Labu 02',              'Siddiq Bukhori',     'Rahmi Ilham',      '085619876543','ilham@email.com',    '2024-03-08','Selesai'),
  ( 58,'PSB-2024-058','Jasmine Nafisah Hakim',   '2012-04-13','P','SD Al-Azhar Kemang',              'Hakim Nafisah',      'Jasmine Dewi',     '086719876543','jasmine@email.com',  '2024-03-09','Selesai'),
  ( 59,'PSB-2024-059','Karim Zulfikar Ahmad',    '2012-08-29','L','SDN Cilandak 03',                 'Ahmad Zulfikar',     'Nur Karim',        '087819876543','karim@email.com',    '2024-03-10','Selesai'),
  ( 60,'PSB-2024-060','Laila Nur Afifah',        '2012-12-15','P','SD Islam Al-Marhamah',            'Afifah Nur',         'Laila Sari',       '088919876543','laila@email.com',    '2024-03-11','Selesai'),
  ( 61,'PSB-2024-061','Mirza Hardiansyah',       '2012-03-31','L','SDN Kebayoran Lama 01',           'Hardiansyah Mirza',  'Sri Wulandari',    '089019876543','mirza@email.com',    '2024-03-12','Selesai'),
  ( 62,'PSB-2024-062','Nadya Rahmawati Putri',   '2012-07-17','P','SD Plus Nurul Islam',             'Rahmawati Putra',    'Nadya Sari',       '081119876543','nadya@email.com',    '2024-03-13','Selesai'),
  ( 63,'PSB-2024-063','Omar Dzulkifli Hasan',    '2012-11-03','L','SD Islam Terpadu Ukhuwah',        'Hasan Dzulkifli',    'Ummi Omar',        '082219876543','omar@email.com',     '2024-03-14','Selesai'),
  ( 64,'PSB-2024-064','Putri Amalia Sari',       '2012-05-19','P','SDN Pesanggrahan 04',             'Sari Amalia',        'Putri Wati',       '083319876543','putri@email.com',    '2024-03-15','Selesai'),
  ( 65,'PSB-2024-065','Qodir Abdurrahman',       '2012-09-05','L','SD Islam Al-Ittihad',             'Abdurrahman Qodir',  'Siti Fatimah',     '084419876543','qodir@email.com',    '2024-03-16','Selesai'),
  ( 66,'PSB-2024-066','Rania Zafirah Lubis',     '2012-01-21','P','SDN Lebak Bulus 05',              'Lubis Zafirah',      'Rania Dewi',       '085519876543','rania@email.com',    '2024-03-17','Selesai'),
  ( 67,'PSB-2024-067','Salim Amir Arfan',        '2012-06-07','L','SD Plus Al-Hijrah',               'Arfan Amir',         'Salimah Wati',     '086619876543','salim@email.com',    '2024-03-18','Selesai'),
  ( 68,'PSB-2024-068','Tiara Dewi Rahayu',       '2012-10-23','P','SDN Gandul 03',                   'Rahayu Dewi',        'Tiara Sari',       '087719876543','tiara@email.com',    '2024-03-19','Selesai'),
  ( 69,'PSB-2024-069','Ucok Ginting Pratama',    '2012-04-09','L','SD Islam Terpadu Quranic',        'Pratama Ginting',    'Sari Ucok',        '088819876543','ucok@email.com',     '2024-03-20','Selesai'),
  ( 70,'PSB-2024-070','Viola Maharani Susanto',  '2012-08-25','P','SDN Cipete Utara 02',             'Susanto Maharani',   'Viola Putri',      '089919876543','viola@email.com',    '2024-03-21','Selesai'),
  ( 71,'PSB-2024-071','Wafi Reza Firmansyah',    '2012-12-11','L','SD Al-Azhar 15 Jakarta',          'Firmansyah Reza',    'Wafi Wati',        '081029876543','wafi@email.com',     '2024-03-22','Selesai'),
  ( 72,'PSB-2024-072','Xara Selia Putri Kirana', '2012-03-27','P','SDN Fatmawati 04',                'Kirana Selia',       'Xara Dewi',        '082129876543','xara@email.com',     '2024-03-23','Selesai'),
  ( 73,'PSB-2024-073','Yahya Khoirul Anam',      '2012-07-13','L','SD Islam Baiturrohman',           'Anam Khoirul',       'Siti Yahya',       '083229876543','yahya@email.com',    '2024-03-24','Selesai'),
  ( 74,'PSB-2024-074','Zipora Aulia Khasanah',   '2012-11-29','P','SDN Pondok Pinang 03',            'Khasanah Aulia',     'Zipora Sari',      '084329876543','zipora@email.com',   '2024-03-25','Selesai'),
  ( 75,'PSB-2024-075','Aditya Nugraha Setiawan', '2012-05-15','L','SD Islam Terpadu Madinah',        'Setiawan Nugraha',   'Aditya Wati',      '085429876543','aditya@email.com',   '2024-03-26','Selesai'),
  ( 76,'PSB-2024-076','Bella Rossa Maharani',    '2012-09-01','P','SDN Jagakarsa 03',                'Maharani Rossa',     'Bella Putri',      '086529876543','bella@email.com',    '2024-03-27','Selesai'),
  ( 77,'PSB-2024-077','Candra Permana Jaya',     '2012-01-17','L','SD Plus Al-Irsyad',               'Jaya Permana',       'Candra Wati',      '087629876543','candra@email.com',   '2024-03-28','Selesai'),
  ( 78,'PSB-2024-078','Dessy Ratnasari Utami',   '2012-06-03','P','SDN Cilandak 05',                 'Utami Ratna',        'Dessy Putri',      '088729876543','dessy@email.com',    '2024-03-29','Selesai'),
  ( 79,'PSB-2024-079','Evan Aldiansyah Putra',   '2012-10-19','L','SD Islam Darul Hikam',            'Putra Aldian',       'Sri Evan',         '089829876543','evan@email.com',     '2024-03-30','Selesai'),
  ( 80,'PSB-2024-080','Fira Meisya Andriani',    '2012-04-05','P','SDN Kebayoran Lama 02',           'Andriani Meisya',    'Fira Dewi',        '081929876543','fira@email.com',     '2024-04-01','Selesai'),
  ( 81,'PSB-2024-081','Ghazi Wira Kusuma',       '2012-08-21','L','SD Islam Terpadu Al-Muhajirin',   'Kusuma Wira',        'Ghazi Wati',       '082029876543','ghazi@email.com',    '2024-04-02','Selesai'),
  ( 82,'PSB-2024-082','Hilda Nur Permatasari',   '2012-12-07','P','SDN Lebak Bulus 06',              'Permata Nur',        'Hilda Sari',       '083129876543','hilda@email.com',    '2024-04-03','Selesai'),
  ( 83,'PSB-2024-083','Irfan Syahreza Nasution', '2012-04-23','L','SD Al-Azhar Cinere',              'Nasution Syahreza',  'Ira Irfan',        '084229876543','irfan@email.com',    '2024-04-04','Selesai'),
  ( 84,'PSB-2024-084','Jihan Sabrina Al-Farisi', '2012-08-09','P','SDN Gandul 04',                   'Al-Farisi Sabrina',  'Jihan Dewi',       '085329876543','jihan@email.com',    '2024-04-05','Selesai'),
  ( 85,'PSB-2024-085','Khalid Umar Al-Amin',     '2012-12-25','L','SD Islam Terpadu Insan Mulia',    'Al-Amin Umar',       'Khatimah Khalid',  '086429876543','khalid@email.com',   '2024-04-06','Selesai'),
  ( 86,'PSB-2024-086','Lana Safira Hartono',     '2012-05-11','P','SDN Cipete Selatan 03',           'Hartono Safira',     'Lana Putri',       '087529876543','lana@email.com',     '2024-04-07','Selesai'),
  ( 87,'PSB-2024-087','Miqdam Hafidz Ilmi',      '2012-09-27','L','SD Plus Al-Huda',                 'Ilmi Hafidz',        'Siti Miqdam',      '088629876543','miqdam@email.com',   '2024-04-08','Selesai'),
  ( 88,'PSB-2024-088','Naura Azizah Alinda',     '2012-01-13','P','SDN Pondok Labu 04',              'Alinda Azizah',      'Naura Sari',       '089729876543','naura@email.com',    '2024-04-09','Selesai'),
  ( 89,'PSB-2024-089','Oki Hardianto Putra',     '2012-05-29','L','SD Islam Miftahul Huda',          'Putra Hardianto',    'Dewi Oki',         '081829876543','oki@email.com',      '2024-04-10','Selesai'),
  ( 90,'PSB-2024-090','Puri Ananda Safitri',     '2012-09-14','P','SDN Pesanggrahan 05',             'Safitri Ananda',     'Puri Dewi',        '082929876543','puri@email.com',     '2024-04-11','Selesai'),
  ( 91,'PSB-2024-091','Qusay Tegar Firmanto',    '2012-01-01','L','SD Islam Terpadu At-Taqwa',       'Firmanto Tegar',     'Siti Qusay',       '083029876543','qusay@email.com',    '2024-04-12','Selesai'),
  ( 92,'PSB-2024-092','Ratu Nayla Indriyani',    '2012-04-17','P','SDN Fatmawati 05',                'Indriyani Nayla',    'Ratu Putri',       '084129876543','ratu@email.com',     '2024-04-13','Selesai'),
  ( 93,'PSB-2024-093','Surya Bagas Prakosa',     '2012-08-03','L','SD Plus Ar-Ridwan',               'Prakosa Bagas',      'Wati Surya',       '085229876543','surya@email.com',    '2024-04-14','Selesai'),
  ( 94,'PSB-2024-094','Tika Nur Azizah Wahid',   '2012-11-19','P','SDN Cilandak 06',                 'Wahid Nur',          'Tika Sari',        '086329876543','tika@email.com',     '2024-04-15','Selesai'),
  ( 95,'PSB-2024-095','Usman Harun Nasrullah',   '2012-03-05','L','SD Islam Terpadu Al-Fikri',       'Nasrullah Harun',    'Ummi Usman',       '087429876543','usman@email.com',    '2024-04-16','Selesai'),
  ( 96,'PSB-2024-096','Viona Ayu Pramesti',      '2012-07-21','P','SDN Jagakarsa 04',                'Pramesti Ayu',       'Viona Dewi',       '088529876543','viona@email.com',    '2024-04-17','Selesai'),
  ( 97,'PSB-2024-097','Wisnu Cahyo Prasetyo',    '2012-11-07','L','SD Plus Al-Kautsar',              'Prasetyo Cahyo',     'Sri Wisnu',        '089629876543','wisnu@email.com',    '2024-04-18','Selesai'),
  ( 98,'PSB-2024-098','Yani Qothrunnada Hasbi',  '2012-03-23','P','SDN Cipete Utara 03',             'Hasbi Qothrun',      'Yani Putri',       '081729876543','yani@email.com',     '2024-04-19','Selesai'),
  ( 99,'PSB-2024-099','Zikri Aufa Pangestu',     '2012-07-09','L','SD Islam Terpadu Cendekia',       'Pangestu Aufa',      'Siti Zikri',       '082829876543','zikri@email.com',    '2024-04-20','Selesai'),
  (100,'PSB-2024-100','Azka Syifa Muthmainnah',  '2012-11-25','P','SDN Kebayoran Lama 04',           'Muthmainnah Syifa',  'Azka Dewi',        '083929876543','azka@email.com',     '2024-04-21','Selesai')
) AS d(seq, no_pendaftaran, nama, tanggal_lahir, jenis_kelamin,
        asal_sekolah, nama_ayah, nama_ibu, telepon, email, tanggal_daftar, status)
ON u.seq = d.seq;

PRINT '>> STEP 5 SELESAI: ' + CAST(@@ROWCOUNT AS NVARCHAR) + ' calon siswa dimasukkan.';
PRINT '>> Lanjutkan langsung ke STEP 6 di koneksi yang SAMA ini.';
GO
