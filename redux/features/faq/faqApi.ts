import { baseApi } from "../../api/baseApi";
import { CommonResponse } from "../auth/authApi";

// === Backend Enums & Types (synced with FindBookStay-Backend/src/app/modules/faq) ===

export const FAQ_CATEGORIES = ["GENERAL", "HOME", "STAY", "TURF", "PROPERTY", "BOOKING", "PAYMENT", "ACCOUNT", "HOST"] as const;

export type FAQCategory = (typeof FAQ_CATEGORIES)[number];

export type TFAQUserRef = {
    _id: string;
    name: string;
    email?: string;
};

export type TFAQ = {
    _id: string;
    question: string;
    answer: string;
    category: FAQCategory;
    tags?: string[];
    order: number;
    isActive: boolean;
    isDeleted: boolean;
    viewsCount: number;
    helpfulCount: number;
    notHelpfulCount: number;
    createdBy?: string | TFAQUserRef;
    updatedBy?: string | TFAQUserRef;
    createdAt?: string;
    updatedAt?: string;
};

export type TFAQMeta = {
    total: number;
    counts: Record<string, number>;
    isGrouped: boolean;
};

export type TFAQListResponse = CommonResponse<TFAQ[]> & {
    meta: TFAQMeta;
};

export type TFAQGroupedResponse = CommonResponse<Record<string, TFAQ[]>> & {
    meta: TFAQMeta;
};

export type TFAQCategoryStat = {
    total: number;
    active: number;
};

export type TFAQStats = {
    totalFAQs: number;
    activeFAQs: number;
    inactiveFAQs: number;
    totalViews: number;
    totalHelpfulVotes: number;
    totalNotHelpfulVotes: number;
    categories: Record<string, TFAQCategoryStat>;
};

// === Request Payloads ===

export type TGetFAQsParams = {
    isActive?: boolean;
    category?: string;
    searchTerm?: string;
    grouped?: boolean;
};

export type TCreateFAQRequest = {
    question: string;
    answer: string;
    category?: FAQCategory;
    tags?: string[];
    order?: number;
    isActive?: boolean;
};

export type TUpdateFAQRequest = {
    id: string;
    body: Partial<TCreateFAQRequest>;
};

export type TReorderFAQsRequest = {
    items: { id: string; order: number }[];
};

export type TDeleteFAQArg =
    | string
    | {
          id: string;
          hardDelete?: boolean;
      };

export type TSubmitFAQFeedbackRequest = {
    id: string;
    type: "helpful" | "notHelpful";
};

export const faqApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        // Admin: FAQ Statistics & Category Summary
        getFAQStats: builder.query<CommonResponse<TFAQStats>, void>({
            query: () => ({
                url: "/faqs/stats",
                method: "GET",
                credentials: "include",
            }),
            providesTags: [{ type: "FAQ", id: "STATS" }],
        }),

        // Public / Admin Preview: Get All FAQs with Optional Category & Search Filters
        getAllFAQs: builder.query<TFAQListResponse, Omit<TGetFAQsParams, "grouped"> | void>({
            query: (params) => ({
                url: "/faqs",
                method: "GET",
                params: params || undefined,
                credentials: "include",
            }),
            providesTags: (result) => (result?.data ? [...result.data.map((faq) => ({ type: "FAQ" as const, id: faq._id })), { type: "FAQ", id: "LIST" }] : [{ type: "FAQ", id: "LIST" }]),
        }),

        // Public / Admin Preview: Grouped FAQs by Category
        getGroupedFAQs: builder.query<TFAQGroupedResponse, Omit<TGetFAQsParams, "grouped"> | void>({
            query: (params) => ({
                url: "/faqs",
                method: "GET",
                params: { ...(params || {}), grouped: true },
                credentials: "include",
            }),
            providesTags: [{ type: "FAQ", id: "LIST" }],
        }),

        // Public: Single FAQ Details (increments viewsCount on backend)
        getFAQById: builder.query<CommonResponse<TFAQ>, string>({
            query: (id) => ({
                url: `/faqs/${encodeURIComponent(id)}`,
                method: "GET",
            }),
            providesTags: (_res, _err, id) => [{ type: "FAQ", id }],
        }),

        // Public: Submit Helpful / Not Helpful Feedback
        submitFAQFeedback: builder.mutation<CommonResponse<Pick<TFAQ, "_id" | "question" | "helpfulCount" | "notHelpfulCount">>, TSubmitFAQFeedbackRequest>({
            query: ({ id, type }) => ({
                url: `/faqs/${encodeURIComponent(id)}/feedback`,
                method: "POST",
                body: { type },
            }),
            invalidatesTags: (_res, _err, { id }) => [
                { type: "FAQ", id },
                { type: "FAQ", id: "LIST" },
                { type: "FAQ", id: "STATS" },
            ],
        }),

        // Admin: Create FAQ Item
        createFAQ: builder.mutation<CommonResponse<TFAQ>, TCreateFAQRequest>({
            query: (body) => ({
                url: "/faqs",
                method: "POST",
                body,
                credentials: "include",
            }),
            invalidatesTags: ["FAQ"],
        }),

        // Admin: Update FAQ Details
        updateFAQ: builder.mutation<CommonResponse<TFAQ>, TUpdateFAQRequest>({
            query: ({ id, body }) => ({
                url: `/faqs/${encodeURIComponent(id)}`,
                method: "PATCH",
                body,
                credentials: "include",
            }),
            invalidatesTags: (_res, _err, { id }) => [
                { type: "FAQ", id },
                { type: "FAQ", id: "LIST" },
                { type: "FAQ", id: "STATS" },
            ],
        }),

        // Admin: Batch Reorder FAQs
        reorderFAQs: builder.mutation<CommonResponse<null>, TReorderFAQsRequest>({
            query: (body) => ({
                url: "/faqs/reorder",
                method: "PATCH",
                body,
                credentials: "include",
            }),
            invalidatesTags: [{ type: "FAQ", id: "LIST" }],
        }),

        // Admin: Soft or Hard Delete FAQ
        deleteFAQ: builder.mutation<CommonResponse<null>, TDeleteFAQArg>({
            query: (arg) => {
                const id = typeof arg === "string" ? arg : arg.id;
                const hardDelete = typeof arg === "string" ? false : Boolean(arg.hardDelete);
                return {
                    url: `/faqs/${encodeURIComponent(id)}`,
                    method: "DELETE",
                    params: hardDelete ? { hardDelete: true } : undefined,
                    credentials: "include",
                };
            },
            invalidatesTags: ["FAQ"],
        }),
    }),
});

export const { useGetFAQStatsQuery, useLazyGetFAQStatsQuery, useGetAllFAQsQuery, useLazyGetAllFAQsQuery, useGetGroupedFAQsQuery, useLazyGetGroupedFAQsQuery, useGetFAQByIdQuery, useLazyGetFAQByIdQuery, useSubmitFAQFeedbackMutation, useCreateFAQMutation, useUpdateFAQMutation, useReorderFAQsMutation, useDeleteFAQMutation } = faqApi;
