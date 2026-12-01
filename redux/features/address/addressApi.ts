import { baseApi } from "../../api/baseApi";
import { CommonResponse } from "../auth/authApi";

// === Backend Types (synced with FindBookStay-Backend/src/app/modules/address) ===

export const ADMIN_ADDRESS_TYPES = ["COUNTRY", "STATE", "CITY", "AREA", "ZONE"] as const;
export type TAdminAddressType = (typeof ADMIN_ADDRESS_TYPES)[number];

export type TAdminAddressParentRef = {
    _id: string;
    address: string;
    addressType: TAdminAddressType;
    upperLevelAddress?: string | TAdminAddressParentRef | null;
};

export type TAdminAddress = {
    _id: string;
    addressType: TAdminAddressType;
    address: string;
    upperLevelAddress?: string | TAdminAddressParentRef | null;
    createdAt?: string;
    updatedAt?: string;
};

export type TAddressTreeNode = TAdminAddress & {
    children: TAddressTreeNode[];
};

export type TGetAddressesParams = {
    addressType?: TAdminAddressType;
    upperLevelAddress?: string | null;
    search?: string;
};

export type TCreateAddressRequest = {
    addressType: TAdminAddressType;
    address: string;
    upperLevelAddress?: string | null;
};

export type TUpdateAddressRequest = {
    id: string;
    body: Partial<TCreateAddressRequest>;
};

export const addressApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        // Public Hierarchy Tree (Country -> State -> City -> Area -> Zone)
        getAddressTree: builder.query<CommonResponse<TAddressTreeNode[]>, void>({
            query: () => ({
                url: "/addresses/tree",
                method: "GET",
            }),
            providesTags: [{ type: "Address", id: "TREE" }],
        }),

        // Public Immediate Children by Parent ID ('root', 'null', or parent _id)
        getAddressChildrenByParentId: builder.query<CommonResponse<TAdminAddress[]>, string>({
            query: (parentId) => ({
                url: `/addresses/children/${encodeURIComponent(parentId)}`,
                method: "GET",
            }),
            providesTags: (_res, _err, parentId) => [
                { type: "Address", id: `CHILDREN_${parentId}` },
                { type: "Address", id: "LIST" },
            ],
        }),

        // Public Parent Lineage / Breadcrumb Chain from Root to Address ID
        getAddressParentsById: builder.query<CommonResponse<TAdminAddress[]>, string>({
            query: (id) => ({
                url: `/addresses/${encodeURIComponent(id)}/parents`,
                method: "GET",
            }),
            providesTags: (_res, _err, id) => [{ type: "Address", id: `PARENTS_${id}` }],
        }),

        // Public List of Administrative Addresses with Optional Filters
        getAllAddresses: builder.query<CommonResponse<TAdminAddress[]>, TGetAddressesParams | void>({
            query: (params) => ({
                url: "/addresses",
                method: "GET",
                params: params || undefined,
            }),
            providesTags: (result) =>
                result?.data
                    ? [
                          ...result.data.map((addr) => ({ type: "Address" as const, id: addr._id })),
                          { type: "Address", id: "LIST" },
                      ]
                    : [{ type: "Address", id: "LIST" }],
        }),

        // Public Single Address Details by ID
        getAddressById: builder.query<CommonResponse<TAdminAddress>, string>({
            query: (id) => ({
                url: `/addresses/${encodeURIComponent(id)}`,
                method: "GET",
            }),
            providesTags: (_res, _err, id) => [{ type: "Address", id }],
        }),

        // Admin: Create Administrative Address
        createAddress: builder.mutation<CommonResponse<TAdminAddress>, TCreateAddressRequest>({
            query: (body) => ({
                url: "/addresses",
                method: "POST",
                body,
                credentials: "include",
            }),
            invalidatesTags: ["Address"],
        }),

        // Admin: Update Administrative Address
        updateAddress: builder.mutation<CommonResponse<TAdminAddress>, TUpdateAddressRequest>({
            query: ({ id, body }) => ({
                url: `/addresses/${encodeURIComponent(id)}`,
                method: "PATCH",
                body,
                credentials: "include",
            }),
            invalidatesTags: ["Address"],
        }),

        // Admin: Delete Administrative Address
        deleteAddress: builder.mutation<CommonResponse<TAdminAddress>, string>({
            query: (id) => ({
                url: `/addresses/${encodeURIComponent(id)}`,
                method: "DELETE",
                credentials: "include",
            }),
            invalidatesTags: ["Address"],
        }),
    }),
});

export const {
    useGetAddressTreeQuery,
    useLazyGetAddressTreeQuery,
    useGetAddressChildrenByParentIdQuery,
    useLazyGetAddressChildrenByParentIdQuery,
    useGetAddressParentsByIdQuery,
    useLazyGetAddressParentsByIdQuery,
    useGetAllAddressesQuery,
    useLazyGetAllAddressesQuery,
    useGetAddressByIdQuery,
    useLazyGetAddressByIdQuery,
    useCreateAddressMutation,
    useUpdateAddressMutation,
    useDeleteAddressMutation,
} = addressApi;

