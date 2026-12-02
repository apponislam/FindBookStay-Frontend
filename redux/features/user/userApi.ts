import { baseApi } from "../../api/baseApi";
import { CommonResponse } from "../auth/authApi";
import { TUser, UserRole } from "../auth/authSlice";

// === Backend Types (synced with FindBookStay-Backend/src/app/modules/user) ===

export type TUserDeviceSession = {
    deviceId: string;
    userAgent?: string;
    ipAddress?: string;
    lastUsedAt: string;
    isTrusted: boolean;
};

export type TAdminUserRef = {
    _id: string;
    name: string;
    email?: string;
    role?: UserRole;
    referralCode?: string;
};

export type TAdminListedUser = TUser & {
    disabledReason?: string | null;
    disabledAt?: string | null;
    disabledBy?: string | TAdminUserRef | null;
    referredBy?: string | TAdminUserRef | null;
    lastLoginIp?: string;
    knownDevices?: TUserDeviceSession[];
    listingsCount?: number;
};

export type TUserStats = {
    totalUsers: number;
    activeUsers: number;
    disabledUsers: number;
    deletedUsers: number;
    verifiedUsers: number;
    adminCount: number;
    publishers: {
        home: number;
        stay: number;
        turf: number;
        property: number;
    };
    newUsersLast7Days: number;
    newUsersLast30Days: number;
};

export type TUserMeta = {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
};

export type TUserListResponse = CommonResponse<TAdminListedUser[]> & {
    meta: TUserMeta;
};

export type TGetUsersParams = {
    isDeleted?: "false" | "true" | "all";
    isActive?: boolean;
    role?: UserRole;
    isEmailVerified?: boolean;
    hasHome?: boolean;
    hasStay?: boolean;
    hasTurf?: boolean;
    hasProperty?: boolean;
    searchTerm?: string;
    page?: number;
    limit?: number;
    sortBy?: "createdAt" | "name" | "email" | "lastLogin";
    sortOrder?: "asc" | "desc";
};

export type TUpdateUserStatusRequest = {
    id: string;
    isActive: boolean;
    reason?: string;
};

export type TChangeUserPasswordByAdminRequest = {
    id: string;
    newPassword: string;
};

export type TUpdateUserByAdminRequest = {
    id: string;
    body: {
        name?: string;
        phone?: string;
        role?: UserRole;
        isEmailVerified?: boolean;
        isActive?: boolean;
        language?: string;
    };
};

export type TDeleteUserArg =
    | string
    | {
          id: string;
          hardDelete?: boolean;
      };

export type TTerminateSessionArg = {
    userId: string;
    deviceId: string;
};

export const USER_EXPORT_FORMATS = ["csv", "json", "ndjson"] as const;
export type UserExportFormat = (typeof USER_EXPORT_FORMATS)[number];

export type TExportUsersParams = {
    format?: UserExportFormat;
    isDeleted?: "false" | "true" | "all";
    isActive?: boolean;
    role?: UserRole;
    isEmailVerified?: boolean;
    searchTerm?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
};

export const userApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        // Admin: Comprehensive User Analytics & Statistics
        getUserStats: builder.query<CommonResponse<TUserStats>, void>({
            query: () => ({
                url: "/users/stats",
                method: "GET",
                credentials: "include",
            }),
            providesTags: [{ type: "User", id: "STATS" }],
        }),

        // Admin: Streaming JSON Export matching active filters (`GET /users/export`)
        exportUsers: builder.query<string, TExportUsersParams | void>({
            query: (params) => ({
                url: "/users/export",
                method: "GET",
                params: params || undefined,
                credentials: "include",
                responseHandler: async (response) => {
                    const text = await response.text();
                    if (!response.ok) {
                        try {
                            return JSON.parse(text);
                        } catch {
                            return text;
                        }
                    }
                    return text;
                },
            }),
            keepUnusedDataFor: 0,
        }),

        // Admin: Get Paginated & Filtered Users Directory
        getAllUsers: builder.query<TUserListResponse, TGetUsersParams | void>({
            query: (params) => ({
                url: "/users",
                method: "GET",
                params: params || undefined,
                credentials: "include",
            }),
            providesTags: (result) => (result?.data ? [...result.data.map((u) => ({ type: "User" as const, id: u._id })), { type: "User", id: "LIST" }] : [{ type: "User", id: "LIST" }]),
        }),

        // Admin: Get Single User Details (with aggregated listingsCount)
        getUserById: builder.query<CommonResponse<TAdminListedUser>, string>({
            query: (id) => ({
                url: `/users/${encodeURIComponent(id)}`,
                method: "GET",
                credentials: "include",
            }),
            providesTags: (_res, _err, id) => [{ type: "User", id }],
        }),

        // Admin: List Active Device Sessions for a User
        getUserSessions: builder.query<CommonResponse<TUserDeviceSession[]>, string>({
            query: (id) => ({
                url: `/users/${encodeURIComponent(id)}/sessions`,
                method: "GET",
                credentials: "include",
            }),
            providesTags: (_res, _err, id) => [{ type: "User", id: `SESSIONS_${id}` }],
        }),

        // Admin: Terminate Specific Device Session
        terminateUserSession: builder.mutation<CommonResponse<{ message: string; remainingSessions: number }>, TTerminateSessionArg>({
            query: ({ userId, deviceId }) => ({
                url: `/users/${encodeURIComponent(userId)}/sessions/${encodeURIComponent(deviceId)}`,
                method: "DELETE",
                credentials: "include",
            }),
            invalidatesTags: (_res, _err, { userId }) => [
                { type: "User", id: `SESSIONS_${userId}` },
                { type: "User", id: userId },
            ],
        }),

        // Admin: Terminate All Device Sessions & Revoke Refresh Tokens
        terminateAllUserSessions: builder.mutation<CommonResponse<{ message: string }>, string>({
            query: (id) => ({
                url: `/users/${encodeURIComponent(id)}/sessions/terminate-all`,
                method: "POST",
                credentials: "include",
            }),
            invalidatesTags: (_res, _err, id) => [
                { type: "User", id: `SESSIONS_${id}` },
                { type: "User", id },
            ],
        }),

        // Admin: Enable / Disable User Account
        updateUserStatus: builder.mutation<CommonResponse<TAdminListedUser>, TUpdateUserStatusRequest>({
            query: ({ id, isActive, reason }) => ({
                url: `/users/${encodeURIComponent(id)}/status`,
                method: "PATCH",
                body: { isActive, ...(reason && { reason }) },
                credentials: "include",
            }),
            invalidatesTags: (_res, _err, { id }) => [
                { type: "User", id },
                { type: "User", id: "LIST" },
                { type: "User", id: "STATS" },
            ],
        }),

        // Admin: Force Change User Password
        changeUserPasswordByAdmin: builder.mutation<CommonResponse<{ message: string }>, TChangeUserPasswordByAdminRequest>({
            query: ({ id, newPassword }) => ({
                url: `/users/${encodeURIComponent(id)}/password`,
                method: "PATCH",
                body: { newPassword },
                credentials: "include",
            }),
            invalidatesTags: (_res, _err, { id }) => [{ type: "User", id }],
        }),

        // Admin: Update User Profile / Role / Flags
        updateUserByAdmin: builder.mutation<CommonResponse<TAdminListedUser>, TUpdateUserByAdminRequest>({
            query: ({ id, body }) => ({
                url: `/users/${encodeURIComponent(id)}`,
                method: "PATCH",
                body,
                credentials: "include",
            }),
            invalidatesTags: (_res, _err, { id }) => [
                { type: "User", id },
                { type: "User", id: "LIST" },
                { type: "User", id: "STATS" },
            ],
        }),

        // Admin: Soft or Hard Delete User Account
        deleteUserByAdmin: builder.mutation<CommonResponse<{ message: string }>, TDeleteUserArg>({
            query: (arg) => {
                const id = typeof arg === "string" ? arg : arg.id;
                const hardDelete = typeof arg === "string" ? false : Boolean(arg.hardDelete);
                return {
                    url: `/users/${encodeURIComponent(id)}`,
                    method: "DELETE",
                    params: hardDelete ? { hardDelete: true } : undefined,
                    credentials: "include",
                };
            },
            invalidatesTags: ["User"],
        }),
    }),
});

export const {
    useGetUserStatsQuery,
    useLazyGetUserStatsQuery,
    useLazyExportUsersQuery,
    useGetAllUsersQuery,
    useLazyGetAllUsersQuery,
    useGetUserByIdQuery,
    useLazyGetUserByIdQuery,
    useGetUserSessionsQuery,
    useLazyGetUserSessionsQuery,
    useTerminateUserSessionMutation,
    useTerminateAllUserSessionsMutation,
    useUpdateUserStatusMutation,
    useChangeUserPasswordByAdminMutation,
    useUpdateUserByAdminMutation,
    useDeleteUserByAdminMutation,
} = userApi;
