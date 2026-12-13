export type SessionToastVariant = "info" | "success" | "warning" | "error";

export interface SessionRevokedNotice {
    message: string;
    reason?: string;
    redirectToLogin?: boolean;
    variant?: SessionToastVariant;
}

type SessionRevokedListener = (notice: SessionRevokedNotice) => void;
type ToastListener = (notice: { message: string; variant: SessionToastVariant }) => void;

const sessionRevokedListeners = new Set<SessionRevokedListener>();
const toastListeners = new Set<ToastListener>();

let disconnectSocketHook: (() => void) | null = null;
let lastForcedLogoutAt = 0;

/**
 * Allows `SessionSyncProvider` or socket layer to register cleanup callable from `baseApi` without circular imports.
 */
export function registerSocketDisconnect(fn: () => void): void {
    disconnectSocketHook = fn;
}

export function disconnectSocketSafely(): void {
    try {
        disconnectSocketHook?.();
    } catch {
        // Ignore socket teardown errors
    }
}

export function subscribeSessionRevoked(listener: SessionRevokedListener): () => void {
    sessionRevokedListeners.add(listener);
    return () => {
        sessionRevokedListeners.delete(listener);
    };
}

export function subscribeGlobalToast(listener: ToastListener): () => void {
    toastListeners.add(listener);
    return () => {
        toastListeners.delete(listener);
    };
}

/**
 * Emits a deduplicated forced-sign-out event (toast + socket disconnect + login redirect handled by SessionSyncProvider).
 */
export function emitSessionTerminated(notice: SessionRevokedNotice): void {
    disconnectSocketSafely();

    const now = Date.now();
    // Prevent duplicate stacked toasts/redirects if multiple concurrent requests detect revocation
    if (now - lastForcedLogoutAt < 1500) {
        return;
    }
    lastForcedLogoutAt = now;

    sessionRevokedListeners.forEach((listener) => {
        listener(notice);
    });
}

export function emitGlobalToast(
    message: string,
    variant: SessionToastVariant = "info"
): void {
    toastListeners.forEach((listener) => {
        listener({ message, variant });
    });
}
