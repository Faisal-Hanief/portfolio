const TOKEN_KEY = "admin_token";
const NAME_KEY = "admin_name";

export function getToken() {
    try {
        return localStorage.getItem(TOKEN_KEY);
    } catch {
        return null;
    }
}

export function getName() {
    try {
        return localStorage.getItem(NAME_KEY) || "Admin";
    } catch {
        return "Admin";
    }
}

export function saveSession(token, name) {
    try {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(NAME_KEY, name);
        return true;
    } catch {
        return false;
    }
}

export function clearSession() {
    try {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(NAME_KEY);
    } catch {
        // Storage may be unavailable.
    }
}

export function redirectToLogin() {
    clearSession();
    window.location.replace("/admin/login");
}

export async function adminFetch(path, options = {}) {
    const token = getToken();

    if (!token) {
        redirectToLogin();
        throw new Error("Not authenticated");
    }

    const res = await fetch(path, {
        ...options,
        headers: {
            Accept: "application/json",
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...options.headers,
            Authorization: `Bearer ${token}`,
        },
    });

    if (res.status === 401) {
        redirectToLogin();
        throw new Error("Session expired");
    }

    const body = await res.json().catch(() => ({}));

    return { res, body };
}
