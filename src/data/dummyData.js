// ============================================================
// DUMMY DATA - SPK Penerimaan Siswa Baru Al-Izhar Pondok Labu
// ============================================================

// Users (untuk login)
export const USERS = [
  { id: 1, username: 'admin', password: 'admin123', nama: 'Administrator', role: 'Admin', email: 'admin@al-izhar.sch.id' },
  { id: 2, username: 'panitia', password: 'panitia123', nama: 'Panitia PSB', role: 'Panitia', email: 'panitia@al-izhar.sch.id' },
  { id: 3, username: 'kepsek', password: 'kepsek123', nama: 'Kepala Sekolah', role: 'Viewer', email: 'kepsek@al-izhar.sch.id' },
];

// Kriteria SAW default
export const KRITERIA_DEFAULT = [
  {
    id: 1, kode: 'C1', nama: 'Tes Akademik',
    bobot: 30, jenis: 'benefit',
    deskripsi: 'Nilai hasil tes akademik (Matematika, IPA, IPS, Bahasa Indonesia)',
    skala: [
      { nilai: 100, keterangan: '≥ 85: Sangat Baik' },
      { nilai: 80, keterangan: '75-84: Baik' },
      { nilai: 60, keterangan: '60-74: Cukup' },
      { nilai: 40, keterangan: '40-59: Kurang' },
      { nilai: 20, keterangan: '< 40: Sangat Kurang' },
    ]
  },
  {
    id: 2, kode: 'C2', nama: 'Orang Tua Alumni',
    bobot: 10, jenis: 'benefit',
    deskripsi: 'Status orang tua merupakan alumni Al-Izhar',
    skala: [
      { nilai: 100, keterangan: 'Ya: Orang tua alumni' },
      { nilai: 0, keterangan: 'Tidak: Bukan alumni' },
    ]
  },
  {
    id: 3, kode: 'C3', nama: 'Faktor Saudara',
    bobot: 8, jenis: 'benefit',
    deskripsi: 'Memiliki saudara kandung yang sedang bersekolah di Al-Izhar',
    skala: [
      { nilai: 100, keterangan: 'Ya: Ada saudara kandung' },
      { nilai: 0, keterangan: 'Tidak: Tidak ada' },
    ]
  },
  {
    id: 4, kode: 'C4', nama: 'Kontribusi Pendidikan',
    bobot: 12, jenis: 'benefit',
    deskripsi: 'Kemampuan dan komitmen kontribusi pendidikan (SPP & biaya lainnya)',
    skala: [
      { nilai: 100, keterangan: 'Sangat Mampu' },
      { nilai: 75, keterangan: 'Mampu' },
      { nilai: 50, keterangan: 'Cukup' },
      { nilai: 25, keterangan: 'Kurang Mampu' },
    ]
  },
  {
    id: 5, kode: 'C5', nama: 'Prestasi',
    bobot: 10, jenis: 'benefit',
    deskripsi: 'Prestasi akademik maupun non-akademik (tingkat kota/nasional/internasional)',
    skala: [
      { nilai: 100, keterangan: 'Internasional' },
      { nilai: 80, keterangan: 'Nasional' },
      { nilai: 60, keterangan: 'Provinsi' },
      { nilai: 40, keterangan: 'Kota/Kabupaten' },
      { nilai: 0, keterangan: 'Tidak Ada' },
    ]
  },
  {
    id: 6, kode: 'C6', nama: 'Nilai Rapor',
    bobot: 15, jenis: 'benefit',
    deskripsi: 'Rata-rata nilai rapor semester terakhir',
    skala: [
      { nilai: 100, keterangan: '≥ 90: Sangat Baik' },
      { nilai: 80, keterangan: '80-89: Baik' },
      { nilai: 65, keterangan: '70-79: Cukup Baik' },
      { nilai: 50, keterangan: '60-69: Cukup' },
      { nilai: 30, keterangan: '< 60: Kurang' },
    ]
  },
  {
    id: 7, kode: 'C7', nama: 'Wawancara',
    bobot: 8, jenis: 'benefit',
    deskripsi: 'Hasil wawancara (motivasi, komunikasi, kepribadian)',
    skala: [
      { nilai: 100, keterangan: 'Sangat Baik (86-100)' },
      { nilai: 75, keterangan: 'Baik (71-85)' },
      { nilai: 55, keterangan: 'Cukup (56-70)' },
      { nilai: 35, keterangan: 'Kurang (≤ 55)' },
    ]
  },
  {
    id: 8, kode: 'C8', nama: 'Observer',
    bobot: 4, jenis: 'benefit',
    deskripsi: 'Hasil observasi perilaku dan sikap selama proses seleksi',
    skala: [
      { nilai: 100, keterangan: 'Sangat Baik' },
      { nilai: 75, keterangan: 'Baik' },
      { nilai: 50, keterangan: 'Cukup' },
      { nilai: 25, keterangan: 'Kurang' },
    ]
  },
  {
    id: 9, kode: 'C9', nama: 'Beasiswa',
    bobot: 3, jenis: 'benefit',
    deskripsi: 'Kebutuhan beasiswa (calon penerima beasiswa mendapat poin tambahan)',
    skala: [
      { nilai: 100, keterangan: 'Sangat Membutuhkan' },
      { nilai: 60, keterangan: 'Membutuhkan' },
      { nilai: 0, keterangan: 'Tidak Membutuhkan' },
    ]
  },
];

// Data Calon Siswa (30 data dummy)
export const CALON_SISWA_DEFAULT = [
  {
    id: 1, no_pendaftaran: 'PSB-2024-001', nama: 'Ahmad Farhan Maulana',
    tanggal_lahir: '2012-03-15', jenis_kelamin: 'L', asal_sekolah: 'SDN Pondok Labu 01',
    nama_ayah: 'Rizky Maulana', nama_ibu: 'Siti Rahayu',
    telepon: '081234567890', email: 'farhan@email.com',
    nilai: { C1: 88, C2: 100, C3: 100, C4: 100, C5: 80, C6: 92, C7: 100, C8: 100, C9: 0 },
    tanggal_daftar: '2024-01-10', status: 'Selesai'
  },
  {
    id: 2, no_pendaftaran: 'PSB-2024-002', nama: 'Bunga Maharani Putri',
    tanggal_lahir: '2012-07-22', jenis_kelamin: 'P', asal_sekolah: 'SD Al-Azhar Kebayoran',
    nama_ayah: 'Dodi Maharani', nama_ibu: 'Niken Sari',
    telepon: '082345678901', email: 'bunga@email.com',
    nilai: { C1: 92, C2: 0, C3: 0, C4: 100, C5: 100, C6: 95, C7: 100, C8: 75, C9: 0 },
    tanggal_daftar: '2024-01-11', status: 'Selesai'
  },
  {
    id: 3, no_pendaftaran: 'PSB-2024-003', nama: 'Dimas Ari Wibowo',
    tanggal_lahir: '2012-11-05', jenis_kelamin: 'L', asal_sekolah: 'SD Islam Terpadu Harapan',
    nama_ayah: 'Hendra Wibowo', nama_ibu: 'Dewi Kartika',
    telepon: '083456789012', email: 'dimas@email.com',
    nilai: { C1: 75, C2: 100, C3: 0, C4: 75, C5: 60, C6: 82, C7: 75, C8: 75, C9: 60 },
    tanggal_daftar: '2024-01-12', status: 'Selesai'
  },
  {
    id: 4, no_pendaftaran: 'PSB-2024-004', nama: 'Elisa Amelia Zahwa',
    tanggal_lahir: '2012-05-18', jenis_kelamin: 'P', asal_sekolah: 'SDN Fatmawati 02',
    nama_ayah: 'Bambang Santoso', nama_ibu: 'Rina Amelia',
    telepon: '084567890123', email: 'elisa@email.com',
    nilai: { C1: 65, C2: 0, C3: 100, C4: 50, C5: 0, C6: 75, C7: 55, C8: 50, C9: 100 },
    tanggal_daftar: '2024-01-13', status: 'Selesai'
  },
  {
    id: 5, no_pendaftaran: 'PSB-2024-005', nama: 'Fariz Ramadhan Akbar',
    tanggal_lahir: '2012-09-30', jenis_kelamin: 'L', asal_sekolah: 'SDN Lebak Bulus 03',
    nama_ayah: 'Akbar Ramadhan', nama_ibu: 'Yunita Sari',
    telepon: '085678901234', email: 'fariz@email.com',
    nilai: { C1: 82, C2: 0, C3: 0, C4: 75, C5: 40, C6: 80, C7: 75, C8: 100, C9: 0 },
    tanggal_daftar: '2024-01-14', status: 'Selesai'
  },
  {
    id: 6, no_pendaftaran: 'PSB-2024-006', nama: 'Ghina Salsabila Nur',
    tanggal_lahir: '2012-01-25', jenis_kelamin: 'P', asal_sekolah: 'SD Plus Ar-Rohman',
    nama_ayah: 'Nur Hidayat', nama_ibu: 'Salsabila Putri',
    telepon: '086789012345', email: 'ghina@email.com',
    nilai: { C1: 95, C2: 0, C3: 0, C4: 100, C5: 80, C6: 97, C7: 100, C8: 100, C9: 0 },
    tanggal_daftar: '2024-01-15', status: 'Selesai'
  },
  {
    id: 7, no_pendaftaran: 'PSB-2024-007', nama: 'Haikal Zafran Ibrahim',
    tanggal_lahir: '2012-06-10', jenis_kelamin: 'L', asal_sekolah: 'SDN Cilandak 04',
    nama_ayah: 'Ibrahim Zafran', nama_ibu: 'Miranti Dewi',
    telepon: '087890123456', email: 'haikal@email.com',
    nilai: { C1: 55, C2: 100, C3: 100, C4: 25, C5: 0, C6: 68, C7: 55, C8: 50, C9: 100 },
    tanggal_daftar: '2024-01-16', status: 'Selesai'
  },
  {
    id: 8, no_pendaftaran: 'PSB-2024-008', nama: 'Indira Keisha Azzahra',
    tanggal_lahir: '2012-12-03', jenis_kelamin: 'P', asal_sekolah: 'SD Islam Al-Khairat',
    nama_ayah: 'Azzahra Putra', nama_ibu: 'Keisha Mardiani',
    telepon: '088901234567', email: 'indira@email.com',
    nilai: { C1: 79, C2: 0, C3: 0, C4: 100, C5: 60, C6: 85, C7: 75, C8: 75, C9: 0 },
    tanggal_daftar: '2024-01-17', status: 'Selesai'
  },
  {
    id: 9, no_pendaftaran: 'PSB-2024-009', nama: 'Jundi Alfarizi Hakim',
    tanggal_lahir: '2012-04-08', jenis_kelamin: 'L', asal_sekolah: 'SD Harapan Bangsa',
    nama_ayah: 'Hakim Alfarizi', nama_ibu: 'Suci Rahayu',
    telepon: '089012345678', email: 'jundi@email.com',
    nilai: { C1: 68, C2: 0, C3: 0, C4: 75, C5: 40, C6: 72, C7: 55, C8: 75, C9: 60 },
    tanggal_daftar: '2024-01-18', status: 'Selesai'
  },
  {
    id: 10, no_pendaftaran: 'PSB-2024-010', nama: 'Kania Putri Soleha',
    tanggal_lahir: '2012-08-19', jenis_kelamin: 'P', asal_sekolah: 'SDN Gandul 01',
    nama_ayah: 'Soleha Permana', nama_ibu: 'Yanti Putri',
    telepon: '081109876543', email: 'kania@email.com',
    nilai: { C1: 72, C2: 100, C3: 0, C4: 50, C5: 0, C6: 78, C7: 75, C8: 75, C9: 60 },
    tanggal_daftar: '2024-01-19', status: 'Selesai'
  },
  {
    id: 11, no_pendaftaran: 'PSB-2024-011', nama: 'Luthfi Hamdani Saputra',
    tanggal_lahir: '2012-02-14', jenis_kelamin: 'L', asal_sekolah: 'SD Al-Amanah',
    nama_ayah: 'Saputra Hamdani', nama_ibu: 'Lilis Suryani',
    telepon: '082109876543', email: 'luthfi@email.com',
    nilai: { C1: 86, C2: 0, C3: 100, C4: 75, C5: 80, C6: 89, C7: 100, C8: 75, C9: 0 },
    tanggal_daftar: '2024-01-20', status: 'Selesai'
  },
  {
    id: 12, no_pendaftaran: 'PSB-2024-012', nama: 'Mira Zahratul Jannah',
    tanggal_lahir: '2012-10-27', jenis_kelamin: 'P', asal_sekolah: 'SDN Jagakarsa 02',
    nama_ayah: 'Jannah Permana', nama_ibu: 'Zahratul Hidayah',
    telepon: '083209876543', email: 'mira@email.com',
    nilai: { C1: 60, C2: 0, C3: 0, C4: 50, C5: 0, C6: 70, C7: 55, C8: 50, C9: 100 },
    tanggal_daftar: '2024-01-21', status: 'Selesai'
  },
  {
    id: 13, no_pendaftaran: 'PSB-2024-013', nama: 'Nabhan Atsari Fauzi',
    tanggal_lahir: '2012-07-02', jenis_kelamin: 'L', asal_sekolah: 'SDN Cipete Utara 01',
    nama_ayah: 'Fauzi Atsari', nama_ibu: 'Nurul Hasanah',
    telepon: '084309876543', email: 'nabhan@email.com',
    nilai: { C1: 90, C2: 100, C3: 0, C4: 100, C5: 100, C6: 93, C7: 100, C8: 100, C9: 0 },
    tanggal_daftar: '2024-01-22', status: 'Selesai'
  },
  {
    id: 14, no_pendaftaran: 'PSB-2024-014', nama: 'Oriza Sativa Purnama',
    tanggal_lahir: '2012-03-20', jenis_kelamin: 'P', asal_sekolah: 'SD Islam Terpadu Bina Ilmu',
    nama_ayah: 'Purnama Sativa', nama_ibu: 'Widi Astuti',
    telepon: '085409876543', email: 'oriza@email.com',
    nilai: { C1: 77, C2: 0, C3: 0, C4: 75, C5: 60, C6: 80, C7: 75, C8: 50, C9: 0 },
    tanggal_daftar: '2024-01-23', status: 'Selesai'
  },
  {
    id: 15, no_pendaftaran: 'PSB-2024-015', nama: 'Pasha Naufal Ardian',
    tanggal_lahir: '2012-11-14', jenis_kelamin: 'L', asal_sekolah: 'SDN Pesanggrahan 03',
    nama_ayah: 'Ardian Naufal', nama_ibu: 'Rini Puspita',
    telepon: '086509876543', email: 'pasha@email.com',
    nilai: { C1: 45, C2: 0, C3: 0, C4: 25, C5: 0, C6: 62, C7: 35, C8: 25, C9: 60 },
    tanggal_daftar: '2024-01-24', status: 'Selesai'
  },
  {
    id: 16, no_pendaftaran: 'PSB-2024-016', nama: 'Qisthi Maulida Rachman',
    tanggal_lahir: '2012-06-28', jenis_kelamin: 'P', asal_sekolah: 'SD Al-Khairiyah',
    nama_ayah: 'Rachman Maulid', nama_ibu: 'Qisthi Amalia',
    telepon: '087609876543', email: 'qisthi@email.com',
    nilai: { C1: 84, C2: 0, C3: 100, C4: 75, C5: 40, C6: 86, C7: 75, C8: 100, C9: 0 },
    tanggal_daftar: '2024-01-25', status: 'Selesai'
  },
  {
    id: 17, no_pendaftaran: 'PSB-2024-017', nama: 'Rafif Dzikri Pranata',
    tanggal_lahir: '2012-01-09', jenis_kelamin: 'L', asal_sekolah: 'SDN Pesanggrahan 01',
    nama_ayah: 'Pranata Dzikri', nama_ibu: 'Siti Aminah',
    telepon: '088709876543', email: 'rafif@email.com',
    nilai: { C1: 58, C2: 0, C3: 0, C4: 50, C5: 0, C6: 65, C7: 35, C8: 50, C9: 0 },
    tanggal_daftar: '2024-01-26', status: 'Selesai'
  },
  {
    id: 18, no_pendaftaran: 'PSB-2024-018', nama: 'Salwa Nadhira Kamila',
    tanggal_lahir: '2012-09-12', jenis_kelamin: 'P', asal_sekolah: 'SD Islam Al-Bayyinah',
    nama_ayah: 'Kamila Nadhira', nama_ibu: 'Fitri Salwa',
    telepon: '089809876543', email: 'salwa@email.com',
    nilai: { C1: 93, C2: 100, C3: 100, C4: 100, C5: 80, C6: 96, C7: 100, C8: 100, C9: 0 },
    tanggal_daftar: '2024-01-27', status: 'Selesai'
  },
  {
    id: 19, no_pendaftaran: 'PSB-2024-019', nama: 'Taufiq Hidayatullah',
    tanggal_lahir: '2012-04-23', jenis_kelamin: 'L', asal_sekolah: 'SDN Pondok Pinang 02',
    nama_ayah: 'Hidayatullah Hakim', nama_ibu: 'Tuti Wulandari',
    telepon: '081309876543', email: 'taufiq@email.com',
    nilai: { C1: 70, C2: 0, C3: 0, C4: 75, C5: 60, C6: 74, C7: 75, C8: 75, C9: 60 },
    tanggal_daftar: '2024-01-28', status: 'Selesai'
  },
  {
    id: 20, no_pendaftaran: 'PSB-2024-020', nama: 'Ulfah Khairiatul Amini',
    tanggal_lahir: '2012-12-18', jenis_kelamin: 'P', asal_sekolah: 'SD Islam Al-Firdaus',
    nama_ayah: 'Amini Khairi', nama_ibu: 'Ulfah Nuraini',
    telepon: '082409876543', email: 'ulfah@email.com',
    nilai: { C1: 80, C2: 0, C3: 0, C4: 100, C5: 80, C6: 83, C7: 75, C8: 75, C9: 0 },
    tanggal_daftar: '2024-01-29', status: 'Selesai'
  },
  {
    id: 21, no_pendaftaran: 'PSB-2024-021', nama: 'Wahyu Prasetya Aji',
    tanggal_lahir: '2012-05-07', jenis_kelamin: 'L', asal_sekolah: 'SDN Cilandak Barat 02',
    nama_ayah: 'Aji Prasetya', nama_ibu: 'Wahyuni Dewi',
    telepon: '083509876543', email: 'wahyu@email.com',
    nilai: { C1: 62, C2: 100, C3: 0, C4: 25, C5: 0, C6: 71, C7: 55, C8: 50, C9: 60 },
    tanggal_daftar: '2024-01-30', status: 'Selesai'
  },
  {
    id: 22, no_pendaftaran: 'PSB-2024-022', nama: 'Yasmin Azizah Putri',
    tanggal_lahir: '2012-08-31', jenis_kelamin: 'P', asal_sekolah: 'SD Plus Al-Aqsha',
    nama_ayah: 'Azizah Hasan', nama_ibu: 'Yasmin Fadilah',
    telepon: '084609876543', email: 'yasmin@email.com',
    nilai: { C1: 87, C2: 0, C3: 100, C4: 100, C5: 60, C6: 91, C7: 100, C8: 100, C9: 0 },
    tanggal_daftar: '2024-02-01', status: 'Selesai'
  },
  {
    id: 23, no_pendaftaran: 'PSB-2024-023', nama: 'Zaky Muharram Lazuardi',
    tanggal_lahir: '2012-02-26', jenis_kelamin: 'L', asal_sekolah: 'SD Islam Nurul Fikri',
    nama_ayah: 'Lazuardi Muharram', nama_ibu: 'Zaky Pratiwi',
    telepon: '085709876543', email: 'zaky@email.com',
    nilai: { C1: 73, C2: 0, C3: 0, C4: 75, C5: 40, C6: 77, C7: 75, C8: 75, C9: 0 },
    tanggal_daftar: '2024-02-02', status: 'Selesai'
  },
  {
    id: 24, no_pendaftaran: 'PSB-2024-024', nama: 'Adila Rahma Pertiwi',
    tanggal_lahir: '2012-10-04', jenis_kelamin: 'P', asal_sekolah: 'SDN Lebak Bulus 01',
    nama_ayah: 'Pertiwi Rahma', nama_ibu: 'Adila Sari',
    telepon: '086809876543', email: 'adila@email.com',
    nilai: { C1: 50, C2: 0, C3: 0, C4: 25, C5: 0, C6: 63, C7: 35, C8: 25, C9: 100 },
    tanggal_daftar: '2024-02-03', status: 'Selesai'
  },
  {
    id: 25, no_pendaftaran: 'PSB-2024-025', nama: 'Bagas Putra Mahendra',
    tanggal_lahir: '2012-07-17', jenis_kelamin: 'L', asal_sekolah: 'SD Islam Terpadu Al-Iman',
    nama_ayah: 'Mahendra Putra', nama_ibu: 'Bagas Dewi',
    telepon: '087909876543', email: 'bagas@email.com',
    nilai: { C1: 83, C2: 100, C3: 0, C4: 75, C5: 40, C6: 85, C7: 75, C8: 75, C9: 0 },
    tanggal_daftar: '2024-02-04', status: 'Selesai'
  },
  {
    id: 26, no_pendaftaran: 'PSB-2024-026', nama: 'Cantika Nabilah Fauziah',
    tanggal_lahir: '2012-03-08', jenis_kelamin: 'P', asal_sekolah: 'SDN Fatmawati 01',
    nama_ayah: 'Fauziah Irfan', nama_ibu: 'Cantika Dewi',
    telepon: '081019876543', email: 'cantika@email.com',
    nilai: { C1: 67, C2: 0, C3: 0, C4: 50, C5: 0, C6: 74, C7: 55, C8: 50, C9: 60 },
    tanggal_daftar: '2024-02-05', status: 'Selesai'
  },
  {
    id: 27, no_pendaftaran: 'PSB-2024-027', nama: 'Daffa Rizky Kurniawan',
    tanggal_lahir: '2012-11-22', jenis_kelamin: 'L', asal_sekolah: 'SDN Kebayoran Lama 03',
    nama_ayah: 'Kurniawan Rizky', nama_ibu: 'Daffa Sari',
    telepon: '082119876543', email: 'daffa@email.com',
    nilai: { C1: 76, C2: 0, C3: 100, C4: 75, C5: 60, C6: 81, C7: 75, C8: 75, C9: 0 },
    tanggal_daftar: '2024-02-06', status: 'Selesai'
  },
  {
    id: 28, no_pendaftaran: 'PSB-2024-028', nama: 'Erisa Putri Handayani',
    tanggal_lahir: '2012-05-30', jenis_kelamin: 'P', asal_sekolah: 'SD Integral Luqman Al-Hakim',
    nama_ayah: 'Handayani Santoso', nama_ibu: 'Erisa Wulan',
    telepon: '083219876543', email: 'erisa@email.com',
    nilai: { C1: 91, C2: 0, C3: 0, C4: 100, C5: 100, C6: 94, C7: 100, C8: 100, C9: 0 },
    tanggal_daftar: '2024-02-07', status: 'Selesai'
  },
  {
    id: 29, no_pendaftaran: 'PSB-2024-029', nama: 'Fawwaz Al-Biruni Hakim',
    tanggal_lahir: '2012-09-05', jenis_kelamin: 'L', asal_sekolah: 'SD Islam Al-Madinah',
    nama_ayah: 'Hakim Al-Biruni', nama_ibu: 'Fawwaz Rahmah',
    telepon: '084319876543', email: 'fawwaz@email.com',
    nilai: { C1: 57, C2: 0, C3: 0, C4: 25, C5: 0, C6: 66, C7: 55, C8: 50, C9: 60 },
    tanggal_daftar: '2024-02-08', status: 'Selesai'
  },
  {
    id: 30, no_pendaftaran: 'PSB-2024-030', nama: 'Galuh Ayu Andini',
    tanggal_lahir: '2012-01-17', jenis_kelamin: 'P', asal_sekolah: 'SDN Cipete Selatan 02',
    nama_ayah: 'Andini Putra', nama_ibu: 'Galuh Pertiwi',
    telepon: '085419876543', email: 'galuh@email.com',
    nilai: { C1: 78, C2: 0, C3: 0, C4: 75, C5: 40, C6: 83, C7: 75, C8: 75, C9: 0 },
    tanggal_daftar: '2024-02-09', status: 'Selesai'
  },
];

// Tahun ajaran
export const TAHUN_AJARAN = [
  { id: 1, tahun: '2026/2027', status: 'Aktif', kuota: 160 },
  { id: 2, tahun: '2025/2026', status: 'Selesai', kuota: 160 },
  { id: 3, tahun: '2024/2025', status: 'Selesai', kuota: 150 },
];
