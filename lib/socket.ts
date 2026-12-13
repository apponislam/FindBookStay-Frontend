import { io, Socket } from "socket.io-client";
import { registerSocketDisconnect } from "./sessionEvents";

export interface SessionRevokedPayload {
    userId: string;
    deviceId?: string;
    allDevices?: boolean;
    reason: string;
    message: string;
}

let socketInstance: Socket | null = null;
let currentSocketToken: string | null = null;

function resolveSocketBaseUrl(): string {
    const raw = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5075";
    return raw.replace(/\/api\/v1\/?$/i, "").replace(/\/+$/, "");
}

/**
 * Returns a connected/authenticated Socket.IO instance for the current access token.
 * Reuses the active socket when the token hasn't changed, or updates auth on token rotation.
 */
export function connectAuthSocket(token: string): Socket {
    if (socketInstance && currentSocketToken === token) {
        if (!socketInstance.connected) {
            socketInstance.connect();
        }
        return socketInstance;
    }

    if (socketInstance) {
        socketInstance.removeAllListeners();
        socketInstance.disconnect();
        socketInstance = null;
    }

    currentSocketToken = token;
    const socketUrl = resolveSocketBaseUrl();

    socketInstance = io(socketUrl, {
        auth: { token },
        withCredentials: true,
        transports: ["websocket", "polling"],
        autoConnect: true,
    });

    return socketInstance;
}

export function getActiveSocket(): Socket | null {
    return socketInstance;
}

export function disconnectAuthSocket(): void {
    currentSocketToken = null;
    if (socketInstance) {
        socketInstance.removeAllListeners();
        socketInstance.disconnect();
        socketInstance = null;
    }
}

registerSocketDisconnect(disconnectAuthSocket);
