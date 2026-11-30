-- =============================================================
-- STEP 3 of 8 : INSERT DATA USERS
-- Jalankan setelah STEP 2
-- =============================================================

USE SCHEMA_SPK;
GO

DECLARE @uid_admin   UNIQUEIDENTIFIER = NEWID();
DECLARE @uid_panitia UNIQUEIDENTIFIER = NEWID();
DECLARE @uid_kepsek  UNIQUEIDENTIFIER = NEWID();

INSERT INTO tb_users (id, username, password, nama, role, email) VALUES
(@uid_admin,   'admin',   'admin123',   'Administrator',  'Admin',   'admin@al-izhar.sch.id'),
(@uid_panitia, 'panitia', 'panitia123', 'Panitia PSB',    'Panitia', 'panitia@al-izhar.sch.id'),
(@uid_kepsek,  'kepsek',  'kepsek123',  'Kepala Sekolah', 'Viewer',  'kepsek@al-izhar.sch.id');

PRINT '>> STEP 3 SELESAI: ' + CAST(@@ROWCOUNT AS NVARCHAR) + ' user berhasil dimasukkan.';
GO
