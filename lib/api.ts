const API_URL = 'http://127.0.0.1:8000/api';

export async function apiRequest(endpoint: string, options: RequestInit = {}) {
    const accessToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

    const headers = {
        'Content-Type': 'application/json',
        ...(accessToken ? { 'Authorization': `Bearer ${accessToken}` } : {}),
        ...options.headers,
    };

    const res = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (res.status === 401 && accessToken) {
        // Handle token refresh logic here if needed
        console.error("Unauthorized - Token might be expired");
    }

    return res;
}

export const endpoints = {
    login: '/auth/login/',
    register: '/auth/register/',
    refresh: '/auth/refresh/',
    profile: '/profile/',
    company: '/company/',
    jobs: '/jobs/',
    applications: '/applications/',
    hrAnalytics: '/hr-analytics/',
    matchDetail: (id: number) => `/match-detail/${id}/`,
};
