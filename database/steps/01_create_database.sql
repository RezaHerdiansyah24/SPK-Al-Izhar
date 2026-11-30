-- =============================================================
-- STEP 1 of 8 : CREATE DATABASE
-- SERVER  : DESKTOP-HC6VSF5
-- DATABASE: SCHEMA_SPK
-- Jalankan ini PERTAMA, pastikan koneksi ke server berhasil
-- =============================================================

USE master;
GO

-- Drop database lama jika ada
IF DB_ID('SCHEMA_SPK') IS NOT NULL
BEGIN
    ALTER DATABASE SCHEMA_SPK SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE SCHEMA_SPK;
    PRINT '>> Database lama dihapus.';
END
GO

-- Buat database baru
CREATE DATABASE SCHEMA_SPK;
GO

-- Masuk ke database
USE SCHEMA_SPK;
GO

PRINT '>> STEP 1 SELESAI: Database SCHEMA_SPK berhasil dibuat.';
GO
