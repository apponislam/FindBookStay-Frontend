export const DEVICE_ID_STORAGE_KEY = "fbs_device_id";

function generateFallbackUuid(): string {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
        const rand = Math.floor(Math.random() * 16);
        const value = char === "x" ? rand : (rand & 0x3) | 0x8;
        return value.toString(16);
    });
}

/**
 * Returns the persistent browser device identifier stored in localStorage under `fbs_device_id`.
 * Generates and stores a new UUID on first client access.
 */
export function getOrCreateDeviceId(): string {
    if (typeof window === "undefined") return "";

    try {
        const existing = window.localStorage.getItem(DEVICE_ID_STORAGE_KEY)?.trim();
        if (existing) return existing;

        const created = generateFallbackUuid();
        window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, created);
        return created;
    } catch {
        return "";
    }
}

/**
 * Reads the persisted `fbs_device_id` without creating one if absent.
 */
export function getStoredDeviceId(): string | null {
    if (typeof window === "undefined") return null;
    try {
        const value = window.localStorage.getItem(DEVICE_ID_STORAGE_KEY)?.trim();
        return value || null;
    } catch {
        return null;
    }
}

/**
 * Stores or updates `fbs_device_id` when `/auth/login`, `/auth/register`, or `/auth/refresh-token`
 * returns a canonical `deviceId` from the backend.
 */
export function syncStoredDeviceId(deviceId?: string | null): string | null {
    if (typeof window === "undefined") return deviceId ?? null;
    const trimmed = deviceId?.trim();
    if (!trimmed) return getStoredDeviceId();

    try {
        window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, trimmed);
    } catch {
        // Ignore storage quota / privacy mode errors
    }
    return trimmed;
}
