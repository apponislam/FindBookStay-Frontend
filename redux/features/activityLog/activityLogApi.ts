import { baseApi } from "../../api/baseApi";
import { CommonResponse } from "../auth/authApi";

// === Backend Types (synced with FindBookStay-Backend/src/app/modules/activityLog) ===

export const ACTIVITY_LOG_STATUSES = ["SUCCESS", "FAILED", "WARNING", "INFO"] as const;
export type ActivityLogStatus = (typeof ACTIVITY_LOG_STATUSES)[number];

export const ACTIVITY_LOG_MODULES = [
    "AUTH",
    "HOME",
    "STAY",
    "TURF",
    "PROPERTY",
    "USER",
    "PAYMENT",
    "SYSTEM",
] as const;
export type ActivityLogModule = (typeof ACTIVITY_LOG_MODULES)[number] | (string & {});

export type TActivityLogUserRef = {
    _id: string;
    name: string;
    email?: string;
    role?: string;
    profileImage?: string;
};

export type TActivityLog = {
    _id: string;
    user?: string | TActivityLogUserRef | null;
    role?: string | null;
    action: string;
    module: ActivityLogModule;
    description: string;
    status: ActivityLogStatus;
    ipAddress?: string | null;
    userAgent?: string | null;
    device?: string | null;
    browser?: string | null;
    os?: string | null;
    metadata?: Record<string, unknown>;
    createdAt?: string;
    updatedAt?: string;
};

export type TActivityLogMeta = {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
};

export type TActivityLogListResponse = CommonResponse<TActivityLog[]> & {
    meta: TActivityLogMeta;
};

export type TGetActivityLogsParams = {
    search?: string;
    userId?: string;
    action?: string;
    module?: ActivityLogModule;
    status?: ActivityLogStatus;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
};

export type TPurgeActivityLogsRequest = {
    days?: number;
};

export type TPurgeActivityLogsResponseData = {
    deletedCount: number;
    cutoffDate: string;
    days: number;
};

export const activityLogApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        // Admin: Get paginated & filtered activity logs
        getAllActivityLogs: builder.query<TActivityLogListResponse, TGetActivityLogsParams | void>({
            query: (params) => ({
                url: "/activity-logs",
                method: "GET",
                params: params || undefined,
                credentials: "include",
            }),
            providesTags: (result) =>
                result?.data
                    ? [
                          ...result.data.map((log) => ({
                              type: "ActivityLog" as const,
                              id: log._id,
                          })),
                          { type: "ActivityLog", id: "LIST" },
                      ]
                    : [{ type: "ActivityLog", id: "LIST" }],
        }),

        // Admin: Get single activity log details by ID
        getActivityLogById: builder.query<CommonResponse<TActivityLog>, string>({
            query: (id) => ({
                url: `/activity-logs/${encodeURIComponent(id)}`,
                method: "GET",
                credentials: "include",
            }),
            providesTags: (_res, _err, id) => [{ type: "ActivityLog", id }],
        }),

        // Admin: Delete a single activity log entry
        deleteActivityLogById: builder.mutation<CommonResponse<TActivityLog>, string>({
            query: (id) => ({
                url: `/activity-logs/${encodeURIComponent(id)}`,
                method: "DELETE",
                credentials: "include",
            }),
            invalidatesTags: (_res, _err, id) => [
                { type: "ActivityLog", id },
                { type: "ActivityLog", id: "LIST" },
            ],
        }),

        // Admin: Purge activity logs older than N days (default 90)
        purgeOldActivityLogs: builder.mutation<
            CommonResponse<TPurgeActivityLogsResponseData>,
            TPurgeActivityLogsRequest | void
        >({
            query: (payload) => ({
                url: "/activity-logs/purge",
                method: "DELETE",
                body: payload?.days !== undefined ? { days: payload.days } : {},
                params: payload?.days !== undefined ? { days: payload.days } : undefined,
                credentials: "include",
            }),
            invalidatesTags: ["ActivityLog"],
        }),
    }),
});

export const {
    useGetAllActivityLogsQuery,
    useLazyGetAllActivityLogsQuery,
    useGetActivityLogByIdQuery,
    useLazyGetActivityLogByIdQuery,
    useDeleteActivityLogByIdMutation,
    usePurgeOldActivityLogsMutation,
} = activityLogApi;

