import CryptoJS from 'crypto-js';

const JWT_SECRET = import.meta.env.VITE_JWT_SECRET || 'cyber_nexus_super_secret_key_2026'; // Configurable via ENV
export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:3000';

export const fetchSigned = async (url: string, options: RequestInit = {}) => {
    const method = options.method || 'GET';
    const timestamp = Date.now().toString();
    const bodyString = options.body ? options.body.toString() : '';
    const fullUrl = new URL(url, API_BASE);
    const path = fullUrl.pathname;

    const dataToSign = `${method}${path}${bodyString}${timestamp}`;
    const signature = CryptoJS.HmacSHA256(dataToSign, JWT_SECRET).toString(CryptoJS.enc.Hex);

    const headers = new Headers(options.headers || {});
    headers.set('x-signature', signature);
    headers.set('x-timestamp', timestamp);

    const token = localStorage.getItem('token');
    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    return fetch(fullUrl.toString(), { ...options, headers });
};
