const API_URL = 'http://localhost:8080/api';

let onUnauthorized = null;

export function setOnUnauthorized(callback) {
    onUnauthorized = callback;
}

function getCookie(name) {
    const row = document.cookie
        .split('; ')
        .find(row => row.startsWith(name + '='));

    return row
        ? decodeURIComponent(row.substring(name.length + 1))
        : null;
}

async function ensureCsrfCookie() {
    if (getCookie('XSRF-TOKEN')) return;

    const response = await fetch(`${API_URL}/auth/csrf`, {
        method: 'GET',
        credentials: 'include'
    });

    if (!response.ok) {
        throw new Error('Unable to retrieve CSRF token');
    }
}

async function request(endpoint, options = {}) {
    const method = (options.method ?? 'GET').toUpperCase();
    const headers = { ...options.headers };

    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
        await ensureCsrfCookie();
        headers['X-XSRF-TOKEN'] = getCookie('XSRF-TOKEN');
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        method,
        headers,
        body: options.body,
        credentials: 'include'
    });

    if (response.status === 401 && endpoint !== '/auth/me') {
        onUnauthorized?.();
    }

    if (response.status === 204) {
        return null;
    }

    const text = await response.text();
    const data = text ? JSON.parse(text) : null;

    if (!response.ok) {
        throw new Error(data?.message ?? `Request failed: ${response.status}`);
    }

    return data;
}

export const api = {
    get: (endpoint) => request(endpoint, {
        method: 'GET'
    }),

    post: (endpoint, body) => request(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    }),

    put: (endpoint, body) => request(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    }),

    patch: (endpoint, body) => request(endpoint, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    }),

    delete: (endpoint) => request(endpoint, {
        method: 'DELETE'
    })
};