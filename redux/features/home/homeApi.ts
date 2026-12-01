import { baseApi } from "../../api/baseApi";
import { CommonResponse } from "../auth/authApi";

// === Backend Enums (synced with FindBookStay-Backend/src/app/modules/home/home.interface.ts) ===

export type HomeSubCategory =
    | "FAMILY_FLAT"
    | "BACHELOR_SEAT"
    | "SINGLE_ROOM"
    | "SUBLET"
    | "STUDIO_APARTMENT"
    | "HOSTEL";

export type TargetTenant =
    | "FAMILY"
    | "BACHELOR_MALE"
    | "BACHELOR_FEMALE"
    | "STUDENT"
    | "JOB_HOLDER"
    | "ANY";

export type GasType = "LINE_GAS" | "CYLINDER" | "NONE";

export type ElectricityType = "PREPAID" | "POSTPAID" | "INCLUDED";

export type ParkingType = "NONE" | "BIKE" | "CAR" | "BOTH";

export type ListingStatus =
    | "DRAFT"
    | "PENDING_APPROVAL"
    | "ACTIVE"
    | "REJECTED"
    | "INACTIVE";

export type AvailabilityStatus = "AVAILABLE" | "BOOKED" | "RENTED";

// === Sub-Entities & Interfaces ===

export type THomeHighlight = {
    title: string;
    description: string;
};

export type THomeUtilities = {
    gasType?: GasType;
    electricityType?: ElectricityType;
    waterBillIncluded?: boolean;
    gasBillIncluded?: boolean;
    internetIncluded?: boolean;
};

export type THomeGeo = {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
};

export type THomeLocation = {
    address: string;
    area: string;
    city: string;
    district?: string;
    division?: string;
    zipCode?: string;
    country?: string;
    geo?: THomeGeo;
};

export type THomeUserRef = {
    _id: string;
    name: string;
    email?: string;
    phone?: string;
    profileImage?: string;
    isVerified?: boolean;
};

export type THome = {
    _id: string;
    createdBy: string | THomeUserRef;
    owner?: string | THomeUserRef;

    subCategory: HomeSubCategory;
    targetTenant: TargetTenant;
    title: string;
    slug: string;
    propertyNumber: string;
    description: string;

    highlights?: THomeHighlight[];
    images: string[];
    featuredImage?: string;
    videoUrl?: string;

    price: number;
    originalPrice?: number;
    serviceCharge?: number;
    securityDeposit?: number;
    advanceMonths?: number;
    isNegotiable?: boolean;
    utilities?: THomeUtilities;

    location: THomeLocation;
    contactPhone: string;
    contactWhatsApp?: string;
    contactEmail?: string;

    sizeSqFt?: number;
    bedrooms: number;
    bathrooms: number;
    balconies?: number;
    hasDrawingRoom?: boolean;
    hasDiningRoom?: boolean;
    kitchenCount?: number;
    floorLevel?: number;
    totalFloors?: number;
    totalSeats?: number;
    availableSeats?: number;

    isOwner: boolean;
    isFurnished?: boolean;
    attachedBath?: boolean;
    hasLift?: boolean;
    hasGenerator?: boolean;
    parkingType?: ParkingType;
    hasCCTV?: boolean;
    hasSecurityGuard?: boolean;
    mealSystemAvailable?: boolean;
    petsAllowed?: boolean;
    smokingAllowed?: boolean;

    amenities: string[];
    rules?: string[];
    nearbyPlaces?: string[];

    availableFrom: string;
    minimumLeaseMonths?: number;
    noticePeriodMonths?: number;
    preferredViewingTime?: string;

    status: ListingStatus;
    availabilityStatus: AvailabilityStatus;
    isVerified: boolean;
    isFeatured: boolean;

    viewsCount: number;
    favoritesCount: number;
    bookmarksCount?: number;
    ratingAverage: number;
    totalReviews: number;

    approvedBy?: string;
    approvedAt?: string;
    rejectionReason?: string;

    publishedAt?: string;
    expiresAt?: string;
    isDeleted: boolean;

    isFavorite?: boolean;
    createdAt: string;
    updatedAt: string;
};

export type THomeMeta = {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
};

export type THomeListResponse = CommonResponse<THome[]> & {
    meta: THomeMeta;
};

export type THomeStats = {
    total: number;
    active: number;
    pendingApproval: number;
};

// === Query & Mutation Payloads ===

export type TGetHomesParams = {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    searchTerm?: string;
    city?: string;
    area?: string;
    subCategory?: HomeSubCategory;
    targetTenant?: TargetTenant;
    availabilityStatus?: AvailabilityStatus;
    status?: ListingStatus;
    bedrooms?: number;
    bathrooms?: number;
    minPrice?: number;
    maxPrice?: number;
    minSize?: number;
    maxSize?: number;
    gasType?: GasType;
    electricityType?: ElectricityType;
    parkingType?: ParkingType;
    isFurnished?: boolean;
    attachedBath?: boolean;
    hasLift?: boolean;
    hasGenerator?: boolean;
    hasCCTV?: boolean;
    hasSecurityGuard?: boolean;
    hasDrawingRoom?: boolean;
    hasDiningRoom?: boolean;
    mealSystemAvailable?: boolean;
    petsAllowed?: boolean;
    isFeatured?: boolean;
    isVerified?: boolean;
    lng?: number;
    lat?: number;
    maxDistance?: number;
};

export type TGetMyHomesParams = {
    page?: number;
    limit?: number;
    status?: ListingStatus;
};

export type TCreateHomePayload = {
    owner?: string;
    subCategory: HomeSubCategory;
    targetTenant?: TargetTenant;
    title: string;
    description: string;
    highlights?: THomeHighlight[];
    images?: string[];
    featuredImage?: string;
    videoUrl?: string;

    price: number;
    originalPrice?: number;
    serviceCharge?: number;
    securityDeposit?: number;
    advanceMonths?: number;
    isNegotiable?: boolean;
    utilities?: THomeUtilities;

    location: THomeLocation;
    contactPhone: string;
    contactWhatsApp?: string;
    contactEmail?: string;

    sizeSqFt?: number;
    bedrooms?: number;
    bathrooms?: number;
    balconies?: number;
    hasDrawingRoom?: boolean;
    hasDiningRoom?: boolean;
    kitchenCount?: number;
    floorLevel?: number;
    totalFloors?: number;
    totalSeats?: number;
    availableSeats?: number;

    isOwner?: boolean;
    isFurnished?: boolean;
    attachedBath?: boolean;
    hasLift?: boolean;
    hasGenerator?: boolean;
    parkingType?: ParkingType;
    hasCCTV?: boolean;
    hasSecurityGuard?: boolean;
    mealSystemAvailable?: boolean;
    petsAllowed?: boolean;
    smokingAllowed?: boolean;

    amenities?: string[];
    rules?: string[];
    nearbyPlaces?: string[];

    availableFrom?: string;
    minimumLeaseMonths?: number;
    noticePeriodMonths?: number;
    preferredViewingTime?: string;
    homeDetails?: Record<string, unknown>;
};

export type TUpdateHomePayload = Partial<TCreateHomePayload>;

export type TUpdateHomeRequest = {
    id: string;
    body: TUpdateHomePayload | FormData;
};

export type TUpdateHomeAvailabilityRequest = {
    id: string;
    availabilityStatus: AvailabilityStatus;
};

export type TApproveOrRejectHomeRequest = {
    id: string;
    action: "APPROVE" | "REJECT";
    rejectionReason?: string;
};

/**
 * Helper to serialize structured Home listing payload + optional image files into FormData
 * matching backend `uploadListingImages` middleware (`req.body.data` + `featuredImage` + `images`).
 */
export const buildHomeFormData = (
    payload: TCreateHomePayload | TUpdateHomePayload,
    files?: { featuredImage?: File; images?: File[] }
): FormData => {
    const formData = new FormData();
    formData.append("data", JSON.stringify(payload));

    if (files?.featuredImage) {
        formData.append("featuredImage", files.featuredImage);
    }

    if (files?.images && files.images.length > 0) {
        files.images.forEach((file) => {
            formData.append("images", file);
        });
    }

    return formData;
};

// === RTK Query Endpoints ===

export const homeApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        // Public Home Routes
        getHomeStats: builder.query<CommonResponse<THomeStats>, void>({
            query: () => ({
                url: "/homes/stats",
                method: "GET",
            }),
            providesTags: [{ type: "Home", id: "STATS" }],
        }),

        getFeaturedHomes: builder.query<CommonResponse<THome[]>, number | void>({
            query: (limit = 8) => ({
                url: "/homes/featured",
                method: "GET",
                params: limit ? { limit } : undefined,
            }),
            providesTags: [{ type: "Home", id: "FEATURED" }],
        }),

        getAllHomes: builder.query<THomeListResponse, TGetHomesParams | void>({
            query: (params) => ({
                url: "/homes",
                method: "GET",
                params: params || undefined,
                credentials: "include",
            }),
            providesTags: (result) =>
                result?.data
                    ? [
                          ...result.data.map((home) => ({ type: "Home" as const, id: home._id })),
                          { type: "Home", id: "LIST" },
                      ]
                    : [{ type: "Home", id: "LIST" }],
        }),

        // Authenticated User Home Listings
        getMyHomes: builder.query<THomeListResponse, TGetMyHomesParams | void>({
            query: (params) => ({
                url: "/homes/my-homes",
                method: "GET",
                params: params || undefined,
                credentials: "include",
            }),
            providesTags: (result) =>
                result?.data
                    ? [
                          ...result.data.map((home) => ({ type: "Home" as const, id: home._id })),
                          { type: "Home", id: "MY_LIST" },
                      ]
                    : [{ type: "Home", id: "MY_LIST" }],
        }),

        // Single Home Details by ID, Slug, or Property Number
        getHomeByIdOrSlug: builder.query<
            CommonResponse<THome>,
            { idOrSlug: string; visitorId?: string } | string
        >({
            query: (arg) => {
                const idOrSlug = typeof arg === "string" ? arg : arg.idOrSlug;
                const visitorId = typeof arg === "string" ? undefined : arg.visitorId;
                return {
                    url: `/homes/${encodeURIComponent(idOrSlug)}`,
                    method: "GET",
                    params: visitorId ? { visitorId } : undefined,
                    credentials: "include",
                };
            },
            providesTags: (result, _err, arg) => {
                const key = typeof arg === "string" ? arg : arg.idOrSlug;
                return [{ type: "Home", id: result?.data?._id || key }];
            },
        }),

        // Create Home Listing (JSON or Multipart FormData)
        createHome: builder.mutation<CommonResponse<THome>, TCreateHomePayload | FormData>({
            query: (body) => ({
                url: "/homes",
                method: "POST",
                body,
                credentials: "include",
            }),
            invalidatesTags: [
                { type: "Home", id: "LIST" },
                { type: "Home", id: "MY_LIST" },
                { type: "Home", id: "FEATURED" },
                { type: "Home", id: "STATS" },
                "User",
            ],
        }),

        // Update Home Listing (JSON or Multipart FormData)
        updateHome: builder.mutation<CommonResponse<THome>, TUpdateHomeRequest>({
            query: ({ id, body }) => ({
                url: `/homes/${encodeURIComponent(id)}`,
                method: "PATCH",
                body,
                credentials: "include",
            }),
            invalidatesTags: (_res, _err, { id }) => [
                { type: "Home", id },
                { type: "Home", id: "LIST" },
                { type: "Home", id: "MY_LIST" },
                { type: "Home", id: "FEATURED" },
            ],
        }),

        // Update Availability Status
        updateHomeAvailability: builder.mutation<
            CommonResponse<THome>,
            TUpdateHomeAvailabilityRequest
        >({
            query: ({ id, availabilityStatus }) => ({
                url: `/homes/${encodeURIComponent(id)}/availability`,
                method: "PATCH",
                body: { availabilityStatus },
                credentials: "include",
            }),
            invalidatesTags: (_res, _err, { id }) => [
                { type: "Home", id },
                { type: "Home", id: "LIST" },
                { type: "Home", id: "MY_LIST" },
                { type: "Home", id: "FEATURED" },
            ],
        }),

        // Delete Home Listing (Soft Delete)
        deleteHome: builder.mutation<CommonResponse<{ message: string }>, string>({
            query: (id) => ({
                url: `/homes/${encodeURIComponent(id)}`,
                method: "DELETE",
                credentials: "include",
            }),
            invalidatesTags: (_res, _err, id) => [
                { type: "Home", id },
                { type: "Home", id: "LIST" },
                { type: "Home", id: "MY_LIST" },
                { type: "Home", id: "FEATURED" },
                { type: "Home", id: "STATS" },
            ],
        }),

        // Admin Moderation Endpoints
        approveOrRejectHome: builder.mutation<
            CommonResponse<THome>,
            TApproveOrRejectHomeRequest
        >({
            query: ({ id, action, rejectionReason }) => ({
                url: `/homes/${encodeURIComponent(id)}/approve-reject`,
                method: "PATCH",
                body: { action, rejectionReason },
                credentials: "include",
            }),
            invalidatesTags: (_res, _err, { id }) => [
                { type: "Home", id },
                { type: "Home", id: "LIST" },
                { type: "Home", id: "MY_LIST" },
                { type: "Home", id: "FEATURED" },
                { type: "Home", id: "STATS" },
            ],
        }),

        toggleHomeFeature: builder.mutation<CommonResponse<THome>, string>({
            query: (id) => ({
                url: `/homes/${encodeURIComponent(id)}/toggle-feature`,
                method: "PATCH",
                credentials: "include",
            }),
            invalidatesTags: (_res, _err, id) => [
                { type: "Home", id },
                { type: "Home", id: "LIST" },
                { type: "Home", id: "FEATURED" },
            ],
        }),

        toggleHomeVerify: builder.mutation<CommonResponse<THome>, string>({
            query: (id) => ({
                url: `/homes/${encodeURIComponent(id)}/toggle-verify`,
                method: "PATCH",
                credentials: "include",
            }),
            invalidatesTags: (_res, _err, id) => [
                { type: "Home", id },
                { type: "Home", id: "LIST" },
                { type: "Home", id: "FEATURED" },
            ],
        }),
    }),
});

export const {
    useGetHomeStatsQuery,
    useLazyGetHomeStatsQuery,
    useGetFeaturedHomesQuery,
    useLazyGetFeaturedHomesQuery,
    useGetAllHomesQuery,
    useLazyGetAllHomesQuery,
    useGetMyHomesQuery,
    useLazyGetMyHomesQuery,
    useGetHomeByIdOrSlugQuery,
    useLazyGetHomeByIdOrSlugQuery,
    useCreateHomeMutation,
    useUpdateHomeMutation,
    useUpdateHomeAvailabilityMutation,
    useDeleteHomeMutation,
    useApproveOrRejectHomeMutation,
    useToggleHomeFeatureMutation,
    useToggleHomeVerifyMutation,
} = homeApi;

