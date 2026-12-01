import { baseApi } from "../../api/baseApi";
import { CommonResponse } from "../auth/authApi";

// === Backend Enums & Types (synced with FindBookStay-Backend/src/app/modules/policy) ===

export const POLICY_TYPES = [
    "TERMS_AND_CONDITIONS",
    "PRIVACY_POLICY",
    "ABOUT_US",
    "REFUND_POLICY",
    "CANCELLATION_POLICY",
    "COMMUNITY_GUIDELINES",
] as const;

export type PolicyType = (typeof POLICY_TYPES)[number] | (string & {});

export type TPolicyUserRef = {
    _id: string;
    name: string;
    email?: string;
};

export type TPolicy = {
    _id: string;
    type: PolicyType;
    title: string;
    content: string;
    slug?: string;
    version?: string;
    isActive: boolean;
    lastUpdatedBy?: string | TPolicyUserRef | null;
    effectiveDate?: string;
    createdAt?: string;
    updatedAt?: string;
};

export type TGetPoliciesParams = {
    includeInactive?: boolean;
    search?: string;
};

export type TUpsertPolicyRequest = {
    type: PolicyType;
    title: string;
    content: string;
    slug?: string;
    version?: string;
    isActive?: boolean;
    effectiveDate?: string;
};

export type TUpdatePolicyRequest = {
    id: string;
    body: Partial<TUpsertPolicyRequest>;
};

export const policyApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        // Public / Admin: Get all policies with optional inactive inclusion & search
        getAllPolicies: builder.query<CommonResponse<TPolicy[]>, TGetPoliciesParams | void>({
            query: (params) => ({
                url: "/policies",
                method: "GET",
                params: params
                    ? {
                          ...(params.includeInactive !== undefined && {
                              includeInactive: params.includeInactive ? "true" : "false",
                          }),
                          ...(params.search && { search: params.search }),
                      }
                    : undefined,
            }),
            providesTags: (result) =>
                result?.data
                    ? [
                          ...result.data.map((p) => ({ type: "Policy" as const, id: p._id })),
                          { type: "Policy", id: "LIST" },
                      ]
                    : [{ type: "Policy", id: "LIST" }],
        }),

        // Public: Retrieve single active policy by type or slug
        getPolicyByTypeOrSlug: builder.query<CommonResponse<TPolicy>, string>({
            query: (typeOrSlug) => ({
                url: `/policies/type/${encodeURIComponent(typeOrSlug)}`,
                method: "GET",
            }),
            providesTags: (result, _err, typeOrSlug) => [
                { type: "Policy", id: result?.data?._id || typeOrSlug },
            ],
        }),

        // Admin: Create or update (upsert) policy by type
        upsertPolicy: builder.mutation<CommonResponse<TPolicy>, TUpsertPolicyRequest>({
            query: (body) => ({
                url: "/policies",
                method: "POST",
                body,
                credentials: "include",
            }),
            invalidatesTags: ["Policy"],
        }),

        // Admin: Update existing policy document by ID
        updatePolicyById: builder.mutation<CommonResponse<TPolicy>, TUpdatePolicyRequest>({
            query: ({ id, body }) => ({
                url: `/policies/${encodeURIComponent(id)}`,
                method: "PATCH",
                body,
                credentials: "include",
            }),
            invalidatesTags: (_res, _err, { id }) => [
                { type: "Policy", id },
                { type: "Policy", id: "LIST" },
            ],
        }),

        // Admin: Delete policy document by ID
        deletePolicyById: builder.mutation<CommonResponse<TPolicy>, string>({
            query: (id) => ({
                url: `/policies/${encodeURIComponent(id)}`,
                method: "DELETE",
                credentials: "include",
            }),
            invalidatesTags: ["Policy"],
        }),
    }),
});

export const {
    useGetAllPoliciesQuery,
    useLazyGetAllPoliciesQuery,
    useGetPolicyByTypeOrSlugQuery,
    useLazyGetPolicyByTypeOrSlugQuery,
    useUpsertPolicyMutation,
    useUpdatePolicyByIdMutation,
    useDeletePolicyByIdMutation,
} = policyApi;
