export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const WS_BASE_URL =
  import.meta.env.VITE_WS_URL ||
  (typeof window !== 'undefined'
    ? `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws/pvp`
    : 'ws://localhost:3000/ws/pvp');
