// npm run dev usa el backend local; la versión publicada (npm run build) usa el de Google Cloud
export const BASE_URL = import.meta.env.DEV
  ? 'http://localhost:3000'
  : 'https://api.around-scastro.on1a.com';
