// URL backend diambil dari:
// 1. localStorage (bisa diubah lewat halaman Settings tanpa rebuild)
// 2. VITE_API_URL di .env (di-set saat build)
// 3. fallback localhost untuk development
export function getBaseUrl() {
  return (
    localStorage.getItem('spk_api_url') ||
    import.meta.env.VITE_API_URL ||
    'http://localhost:5000/api'
  );
}

async function request(method, path, body = null) {
  const BASE_URL = getBaseUrl();
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true', // skip halaman interstitial ngrok gratis
    },
  };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`${BASE_URL}${path}`, options);
  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.message || `HTTP ${res.status}`);
  }
  return data;
}

// Auth
export const authAPI = {
  login: (username, password) =>
    request('POST', '/auth/login', { username, password }),
};

// Kriteria
export const kriteriaAPI = {
  getAll: ()             => request('GET',  '/kriteria'),
  update: (id, payload)  => request('PUT',  `/kriteria/${id}`, payload),
};

// Calon Siswa
export const calonSiswaAPI = {
  getAll:  ()             => request('GET',    '/calon-siswa'),
  create:  (payload)      => request('POST',   '/calon-siswa',     payload),
  update:  (id, payload)  => request('PUT',    `/calon-siswa/${id}`, payload),
  delete:  (id)           => request('DELETE', `/calon-siswa/${id}`),
};

// Hasil SAW
export const hasilAPI = {
  save:   (payload)  => request('POST', '/hasil', payload),
  getAll: ()         => request('GET',  '/hasil'),
};

// Tahun Ajaran
export const tahunAjaranAPI = {
  getAll: () => request('GET', '/tahun-ajaran'),
};

// Health check
export const healthCheck = () => request('GET', '/health');
