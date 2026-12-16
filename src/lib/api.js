// API configuration
// Set VITE_API_URL in .env (local) or Vercel env vars (production).

export const API_BASE =
  (import.meta.env.VITE_API_URL || '').trim() ||
  (import.meta.env.PROD
    ? 'https://flowstate-api-x8bf.onrender.com'
    : 'http://localhost:5000');

export const endpoints = {
  downloadWindows: `${API_BASE}/api/downloads/windows`,
  downloadMac:     `${API_BASE}/api/downloads/mac`,
  downloadLinux:   `${API_BASE}/api/downloads/linux`,
  telemetryPing:   `${API_BASE}/api/telemetry/ping`,
  stats:           `${API_BASE}/api/stats`,
};
