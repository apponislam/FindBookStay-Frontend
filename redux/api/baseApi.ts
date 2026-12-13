import {
    BaseQueryFn,
    createApi,
    FetchArgs,
    fetchBaseQuery,
    FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { RootState } from "../store";
import { logOut, setUser, TUser } from "../features/auth/authSlice";
import { syncStoredDeviceId } from "@/lib/device";
import { emitSessionTerminated } from "@/lib/sessionEvents";

interface RefreshTokenResponse {
    data: {
        accessToken: string;
        user: TUser;
        deviceId?: string;
    };
}

const rawBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5075";
const apiBaseUrl = rawBaseUrl.endsWith("/") ? `${rawBaseUrl}api/v1` : `${rawBaseUrl}/api/v1`;

const baseQuery = fetchBaseQuery({
    baseUrl: apiBaseUrl,
    credentials: "include",
    prepareHeaders: (headers, { getState }) => {
        const token = (getState() as RootState)?.auth?.token;
        if (token) headers.set("Authorization", `Bearer ${token}`);
        return headers;
    },
});

const PUBLIC_AUTH_PATHS = [
    "/auth/login",
    "/auth/register",
    "/auth/refresh-token",
    "/auth/forgot-password",
    "/auth/verify-otp",
    "/auth/resend-otp",
    "/auth/reset-password",
    "/auth/verify-email",
    "/auth/verify-new-email",
    "/auth/referral",
    "/auth/check-validity",
    "/auth/check-availability",
];

function extractErrorMessage(error?: FetchBaseQueryError): string {
    if (!error || !error.data) return "";
    if (typeof error.data === "string") return error.data;
    if (typeof error.data === "object" && "message" in error.data) {
        return String((error.data as { message?: unknown }).message || "");
    }
    return "";
}

function isForcedRevocationMessage(message: string): boolean {
    const normalized = message.toLowerCase();
    return (
        normalized.includes("session has been revoked or expired") ||
        normalized.includes("session revoked") ||
        normalized.includes("has been deactivated")
    );
}

type RefreshOutcome =
    | { ok: true; user: TUser; accessToken: string; deviceId?: string }
    | { ok: false; message?: string };

// Shared single-flight promise so concurrent 401 responses never trigger parallel RTR token rotations
let activeRefreshPromise: Promise<RefreshOutcome> | null = null;

async function performSharedRefresh(
    api: Parameters<BaseQueryFn>[1],
    extraOptions: Parameters<BaseQueryFn>[2]
): Promise<RefreshOutcome> {
    if (!activeRefreshPromise) {
        activeRefreshPromise = (async () => {
            try {
                const refreshResult = await baseQuery(
                    { url: "/auth/refresh-token", method: "POST", credentials: "include" },
                    api,
                    extraOptions
                );

                if (
                    refreshResult.data &&
                    typeof refreshResult.data === "object" &&
                    "data" in refreshResult.data
                ) {
                    const backendData = (refreshResult.data as RefreshTokenResponse).data;
                    if (backendData?.user && backendData?.accessToken) {
                        return {
                            ok: true as const,
                            user: backendData.user,
                            accessToken: backendData.accessToken,
                            deviceId: backendData.deviceId,
                        };
                    }
                }

                return {
                    ok: false as const,
                    message: extractErrorMessage(refreshResult.error),
                };
            } catch {
                return { ok: false as const };
            }
        })().finally(() => {
            activeRefreshPromise = null;
        });
    }

    return activeRefreshPromise;
}

export const baseQueryWithReauth: BaseQueryFn<
    string | FetchArgs,
    unknown,
    FetchBaseQueryError
> = async (args, api, extraOptions) => {
    let result = await baseQuery(args, api, extraOptions);

    const url = typeof args === "string" ? args : args?.url || "";
    const isPublicRoute = PUBLIC_AUTH_PATHS.some((path) => url.includes(path));

    if (result?.error?.status === 401 && !isPublicRoute) {
        const hadToken = Boolean((api.getState() as RootState)?.auth?.token);
        const errorMessage = extractErrorMessage(result.error);

        const handleForcedLogout = (message?: string) => {
            api.dispatch(logOut());
            api.dispatch(baseApi.util.resetApiState());
            if (hadToken) {
                emitSessionTerminated({
                    message:
                        message ||
                        "Your session was signed out or expired. Please sign in again.",
                    reason: "SESSION_REVOKED",
                    redirectToLogin: true,
                    variant: "warning",
                });
            }
        };

        // Do not attempt refresh when the backend explicitly flagged the session as revoked or deactivated
        if (isForcedRevocationMessage(errorMessage)) {
            handleForcedLogout("Your session was signed out or expired. Please sign in again.");
            return result;
        }

        if (!hadToken) {
            return result;
        }

        const refreshOutcome = await performSharedRefresh(api, extraOptions);

        if (refreshOutcome.ok) {
            const persistedDeviceId = syncStoredDeviceId(refreshOutcome.deviceId);
            api.dispatch(
                setUser({
                    user: refreshOutcome.user,
                    token: refreshOutcome.accessToken,
                    deviceId: persistedDeviceId ?? refreshOutcome.deviceId ?? undefined,
                })
            );
            result = await baseQuery(args, api, extraOptions);
        } else {
            handleForcedLogout("Your session was signed out or expired. Please sign in again.");
            return {
                error: {
                    status: 401,
                    data: refreshOutcome.message || "Session has been revoked or expired.",
                },
            };
        }
    }

    return result;
};

export const baseApi = createApi({
    reducerPath: "api",
    baseQuery: baseQueryWithReauth,
    tagTypes: ["User", "Home", "Address", "ActivityLog", "FAQ", "Policy", "Stay", "Session"],
    endpoints: () => ({}),
});
