-- =============================================================
-- STEP 2 of 8 : CREATE ALL TABLES
-- Jalankan setelah STEP 1
-- =============================================================

USE SCHEMA_SPK;
GO

-- -------------------------------------------------------------
-- TABEL: tb_users
-- -------------------------------------------------------------
CREATE TABLE tb_users (
    id         UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
    username   NVARCHAR(50)     NOT NULL UNIQUE,
    password   NVARCHAR(255)    NOT NULL,
    nama       NVARCHAR(100)    NOT NULL,
    role       NVARCHAR(20)     NOT NULL DEFAULT 'Panitia', -- Admin | Panitia | Viewer
    email      NVARCHAR(100),
    aktif      BIT              DEFAULT 1,
    created_at DATETIME         DEFAULT GETDATE(),
    updated_at DATETIME         DEFAULT GETDATE()
);
GO

-- -------------------------------------------------------------
-- TABEL: tb_tahun_ajaran
-- -------------------------------------------------------------
CREATE TABLE tb_tahun_ajaran (
    id         UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
    tahun      NVARCHAR(10)     NOT NULL,   -- contoh: '2024/2025'
    status     NVARCHAR(10)     NOT NULL DEFAULT 'Draft', -- Draft | Aktif | Selesai
    kuota      INT              NOT NULL DEFAULT 160,
    created_at DATETIME         DEFAULT GETDATE()
);
GO

-- -------------------------------------------------------------
-- TABEL: tb_kriteria
-- -------------------------------------------------------------
CREATE TABLE tb_kriteria (
    id         UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
    kode       NVARCHAR(5)      NOT NULL UNIQUE,  -- C1 s/d C9
    nama       NVARCHAR(100)    NOT NULL,
    bobot      DECIMAL(5,2)     NOT NULL DEFAULT 10, -- persen, total harus 100
    jenis      NVARCHAR(10)     NOT NULL DEFAULT 'benefit', -- benefit | cost
    deskripsi  NVARCHAR(500),
    urutan     INT              DEFAULT 0,
    aktif      BIT              DEFAULT 1,
    created_at DATETIME         DEFAULT GETDATE(),
    updated_at DATETIME         DEFAULT GETDATE()
);
GO

-- -------------------------------------------------------------
-- TABEL: tb_skala_nilai
-- Rubrik penilaian per kriteria
-- -------------------------------------------------------------
CREATE TABLE tb_skala_nilai (
    id          UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
    id_kriteria UNIQUEIDENTIFIER NOT NULL,
    nilai       DECIMAL(6,2)     NOT NULL,
    keterangan  NVARCHAR(200)    NOT NULL,
    FOREIGN KEY (id_kriteria) REFERENCES tb_kriteria(id) ON DELETE CASCADE
);
GO

-- -------------------------------------------------------------
-- TABEL: tb_calon_siswa
-- -------------------------------------------------------------
CREATE TABLE tb_calon_siswa (
    id              UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
    id_tahun_ajaran UNIQUEIDENTIFIER NOT NULL,
    no_pendaftaran  NVARCHAR(20)     NOT NULL UNIQUE,
    nama            NVARCHAR(150)    NOT NULL,
    tanggal_lahir   DATE,
    jenis_kelamin   CHAR(1)          NOT NULL DEFAULT 'L', -- L | P
    asal_sekolah    NVARCHAR(150),
    nama_ayah       NVARCHAR(100),
    nama_ibu        NVARCHAR(100),
    telepon         NVARCHAR(15),
    email           NVARCHAR(100),
    tanggal_daftar  DATE             DEFAULT CAST(GETDATE() AS DATE),
    status          NVARCHAR(20)     NOT NULL DEFAULT 'Selesai', -- Proses | Selesai
    created_at      DATETIME         DEFAULT GETDATE(),
    updated_at      DATETIME         DEFAULT GETDATE(),
    FOREIGN KEY (id_tahun_ajaran) REFERENCES tb_tahun_ajaran(id)
);
GO

-- -------------------------------------------------------------
-- TABEL: tb_nilai
-- Nilai calon siswa per kriteria
-- -------------------------------------------------------------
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

-- -------------------------------------------------------------
-- TABEL: tb_hasil_saw
-- Menyimpan hasil akhir perhitungan SAW
-- -------------------------------------------------------------
CREATE TABLE tb_hasil_saw (
    id               UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
    id_tahun_ajaran  UNIQUEIDENTIFIER NOT NULL,
    id_calon_siswa   UNIQUEIDENTIFIER NOT NULL,
    nilai_vi         DECIMAL(10,6)    NOT NULL DEFAULT 0,
    ranking          INT,
    cutoff           DECIMAL(6,4)     NOT NULL DEFAULT 0.55,
    kuota            INT              DEFAULT 25,
    status_kelulusan NVARCHAR(20)     DEFAULT 'Tidak Lulus', -- Lulus | Tidak Lulus
    tanggal_hitung   DATETIME         DEFAULT GETDATE(),
    FOREIGN KEY (id_tahun_ajaran) REFERENCES tb_tahun_ajaran(id),
    FOREIGN KEY (id_calon_siswa)  REFERENCES tb_calon_siswa(id) ON DELETE CASCADE
);
GO

-- -------------------------------------------------------------
-- TABEL: tb_log_aktivitas
-- Audit trail aksi pengguna
-- -------------------------------------------------------------
CREATE TABLE tb_log_aktivitas (
    id         UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
    id_user    UNIQUEIDENTIFIER,
    aksi       NVARCHAR(50),
    keterangan NVARCHAR(500),
    ip_address NVARCHAR(45),
    created_at DATETIME         DEFAULT GETDATE()
);
GO

PRINT '>> STEP 2 SELESAI: Semua tabel (8 tabel) berhasil dibuat.';
GO
