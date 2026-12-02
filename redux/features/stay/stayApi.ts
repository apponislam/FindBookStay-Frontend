import { baseApi } from "../../api/baseApi";
import { CommonResponse } from "../auth/authApi";
import { ListingStatus } from "../home/homeApi";

// === Backend Enums & Types (synced with FindBookStay-Backend/src/app/modules/stay) ===

export const STAY_TYPES = ["HOTEL", "RESORT", "GUEST_HOUSE", "HOLIDAY_HOME", "SERVICED_APARTMENT"] as const;
export type StayType = (typeof STAY_TYPES)[number];

export const ROOM_TYPES = ["SINGLE", "DOUBLE", "SUITE", "DELUXE", "VILLA"] as const;
export type RoomType = (typeof ROOM_TYPES)[number];

export const STAY_PRICE_UNITS = ["PER_NIGHT", "PER_DAY", "PER_MONTH"] as const;
export type StayPriceUnit = (typeof STAY_PRICE_UNITS)[number];

export const STAY_AVAILABILITY_STATUSES = ["AVAILABLE", "BOOKED"] as const;
export type StayAvailabilityStatus = (typeof STAY_AVAILABILITY_STATUSES)[number];

export const STAY_CANCELLATION_POLICIES = ["FLEXIBLE", "MODERATE", "STRICT"] as const;
export type StayCancellationPolicy = (typeof STAY_CANCELLATION_POLICIES)[number];

export const BOOKING_DURATION_UNITS = ["MINUTE", "HOUR", "NIGHT"] as const;
export type BookingDurationUnit = (typeof BOOKING_DURATION_UNITS)[number];

export const WEEK_DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"] as const;
export type WeekDay = (typeof WEEK_DAYS)[number];

export type TStayHighlight = {
    title: string;
    description: string;
};

export type TStayTimeRange = {
    startTime: string;
    endTime: string;
};

export type TStayWeeklySchedule = {
    day: WeekDay;
    isOpen: boolean;
    timeSlots: TStayTimeRange[];
};

export type TStayBookingDuration = {
    value: number;
    unit: BookingDurationUnit;
};

export type TStayBookingRules = {
    requiresApproval?: boolean;
    advanceBookingHours?: number;
    cancellationWindowHours?: number;
    cancellationPolicy?: StayCancellationPolicy;
    allowSameDayBooking?: boolean;
    minimumAdvancePayment?: number;
};

export type TStayLocation = {
    address: string;
    area: string;
    city: string;
    state?: string;
    zipCode?: string;
    country?: string;
    geo?: {
        type: "Point";
        coordinates: [number, number];
    };
};

export type TStayUserRef = {
    _id: string;
    name: string;
    email?: string;
    phone?: string;
    profileImage?: string;
    isVerified?: boolean;
};

export type TStay = {
    _id: string;
    createdBy: string | TStayUserRef;
    owner?: string | TStayUserRef;

    stayType: StayType;
    roomType: RoomType;
    title: string;
    slug: string;
    propertyNumber: string;
    description: string;

    highlights?: TStayHighlight[];
    images: string[];
    featuredImage?: string;
    videoUrl?: string;
    virtualTourUrl?: string;

    price: number;
    originalPrice?: number;
    priceUnit: StayPriceUnit;
    currency: string;
    securityDeposit?: number;
    isNegotiable?: boolean;

    location: TStayLocation;
    contactPhone: string;
    contactEmail?: string;

    amenities: string[];
    rules?: string[];
    nearbyPlaces?: string[];

    bookingEnabled: boolean;
    bookingRules?: TStayBookingRules;

    maxGuests: number;
    bedCount: number;
    checkInTime: string;
    checkOutTime: string;
    receptionAvailable24Hours?: boolean;
    freeBreakfast?: boolean;
    childrenAllowed?: boolean;
    petsAllowed?: boolean;
    extraGuestPrice?: number;
    minimumStay?: TStayBookingDuration;
    maximumStay?: TStayBookingDuration;
    operatingSchedule?: TStayWeeklySchedule[];
    cancellationPolicy?: StayCancellationPolicy;

    status: ListingStatus;
    availabilityStatus: StayAvailabilityStatus;
    isVerified: boolean;
    isFeatured: boolean;
    isFavorite?: boolean;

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

    createdAt: string;
    updatedAt: string;
};

export type TStayMeta = {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
};

export type TStayListResponse = CommonResponse<TStay[]> & {
    meta: TStayMeta;
};

export type TStayStats = {
    total: number;
    active: number;
    pendingApproval: number;
};

// === Query & Mutation Payloads ===

export type TGetStaysParams = {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    searchTerm?: string;
    city?: string;
    area?: string;
    stayType?: StayType;
    roomType?: RoomType;
    availabilityStatus?: StayAvailabilityStatus;
    status?: ListingStatus;
    maxGuests?: number;
    bedCount?: number;
    minPrice?: number;
    maxPrice?: number;
    freeBreakfast?: boolean;
    childrenAllowed?: boolean;
    petsAllowed?: boolean;
    isFeatured?: boolean;
    isVerified?: boolean;
    lng?: number;
    lat?: number;
    maxDistance?: number;
};

export type TGetMyStaysParams = {
    page?: number;
    limit?: number;
    status?: ListingStatus;
};

export type TCreateStayPayload = {
    owner?: string;
    stayType: StayType;
    roomType: RoomType;
    title: string;
    description: string;
    highlights?: TStayHighlight[];
    images?: string[];
    featuredImage?: string;
    videoUrl?: string;
    virtualTourUrl?: string;

    price: number;
    originalPrice?: number;
    priceUnit?: StayPriceUnit;
    currency?: string;
    securityDeposit?: number;
    isNegotiable?: boolean;

    location: TStayLocation;
    contactPhone: string;
    contactEmail?: string;

    amenities?: string[];
    rules?: string[];
    nearbyPlaces?: string[];

    bookingEnabled?: boolean;
    bookingRules?: TStayBookingRules;

    maxGuests?: number;
    bedCount?: number;
    checkInTime?: string;
    checkOutTime?: string;
    receptionAvailable24Hours?: boolean;
    freeBreakfast?: boolean;
    childrenAllowed?: boolean;
    petsAllowed?: boolean;
    extraGuestPrice?: number;
    minimumStay?: TStayBookingDuration;
    maximumStay?: TStayBookingDuration;
    operatingSchedule?: TStayWeeklySchedule[];
    cancellationPolicy?: StayCancellationPolicy;
    stayDetails?: Record<string, unknown>;
};

export type TUpdateStayPayload = Partial<TCreateStayPayload>;

export type TUpdateStayRequest = {
    id: string;
    body: TUpdateStayPayload | FormData;
};

export type TUpdateStayAvailabilityRequest = {
    id: string;
    availabilityStatus: StayAvailabilityStatus;
};

export type TApproveOrRejectStayRequest = {
    id: string;
    action: "APPROVE" | "REJECT";
    rejectionReason?: string;
};

/**
 * Helper to serialize structured Stay listing payload + optional image files into FormData
 * matching backend `uploadListingImages` middleware (`req.body.data` + `featuredImage` + `images`).
 */
export const buildStayFormData = (payload: TCreateStayPayload | TUpdateStayPayload, files?: { featuredImage?: File; images?: File[] }): FormData => {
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

export const stayApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        getStayStats: builder.query<CommonResponse<TStayStats>, void>({
            query: () => ({
                url: "/stays/stats",
                method: "GET",
            }),
            providesTags: [{ type: "Stay", id: "STATS" }],
        }),

        getFeaturedStays: builder.query<CommonResponse<TStay[]>, number | void>({
            query: (limit = 8) => ({
                url: "/stays/featured",
                method: "GET",
                params: limit ? { limit } : undefined,
            }),
            providesTags: [{ type: "Stay", id: "FEATURED" }],
        }),

        getAllStays: builder.query<TStayListResponse, TGetStaysParams | void>({
            query: (params) => ({
                url: "/stays",
                method: "GET",
                params: params || undefined,
                credentials: "include",
            }),
            providesTags: (result) => (result?.data ? [...result.data.map((s) => ({ type: "Stay" as const, id: s._id })), { type: "Stay", id: "LIST" }] : [{ type: "Stay", id: "LIST" }]),
        }),

        getMyStays: builder.query<TStayListResponse, TGetMyStaysParams | void>({
            query: (params) => ({
                url: "/stays/my-stays",
                method: "GET",
                params: params || undefined,
                credentials: "include",
            }),
            providesTags: (result) => (result?.data ? [...result.data.map((s) => ({ type: "Stay" as const, id: s._id })), { type: "Stay", id: "MY_LIST" }] : [{ type: "Stay", id: "MY_LIST" }]),
        }),

        getStayByIdOrSlug: builder.query<CommonResponse<TStay>, { idOrSlug: string; visitorId?: string } | string>({
            query: (arg) => {
                const idOrSlug = typeof arg === "string" ? arg : arg.idOrSlug;
                const visitorId = typeof arg === "string" ? undefined : arg.visitorId;
                return {
                    url: `/stays/${encodeURIComponent(idOrSlug)}`,
                    method: "GET",
                    params: visitorId ? { visitorId } : undefined,
                    credentials: "include",
                };
            },
            providesTags: (result, _err, arg) => {
                const key = typeof arg === "string" ? arg : arg.idOrSlug;
                return [{ type: "Stay", id: result?.data?._id || key }];
            },
        }),

        createStay: builder.mutation<CommonResponse<TStay>, TCreateStayPayload | FormData>({
            query: (body) => ({
                url: "/stays",
                method: "POST",
                body,
                credentials: "include",
            }),
            invalidatesTags: [{ type: "Stay", id: "LIST" }, { type: "Stay", id: "MY_LIST" }, { type: "Stay", id: "FEATURED" }, { type: "Stay", id: "STATS" }, "User"],
        }),

        updateStay: builder.mutation<CommonResponse<TStay>, TUpdateStayRequest>({
            query: ({ id, body }) => ({
                url: `/stays/${encodeURIComponent(id)}`,
                method: "PATCH",
                body,
                credentials: "include",
            }),
            invalidatesTags: (_res, _err, { id }) => [
                { type: "Stay", id },
                { type: "Stay", id: "LIST" },
                { type: "Stay", id: "MY_LIST" },
                { type: "Stay", id: "FEATURED" },
            ],
        }),

        updateStayAvailability: builder.mutation<CommonResponse<TStay>, TUpdateStayAvailabilityRequest>({
            query: ({ id, availabilityStatus }) => ({
                url: `/stays/${encodeURIComponent(id)}/availability`,
                method: "PATCH",
                body: { availabilityStatus },
                credentials: "include",
            }),
            invalidatesTags: (_res, _err, { id }) => [
                { type: "Stay", id },
                { type: "Stay", id: "LIST" },
                { type: "Stay", id: "MY_LIST" },
                { type: "Stay", id: "FEATURED" },
            ],
        }),

        deleteStay: builder.mutation<CommonResponse<{ message: string }>, string>({
            query: (id) => ({
                url: `/stays/${encodeURIComponent(id)}`,
                method: "DELETE",
                credentials: "include",
            }),
            invalidatesTags: (_res, _err, id) => [
                { type: "Stay", id },
                { type: "Stay", id: "LIST" },
                { type: "Stay", id: "MY_LIST" },
                { type: "Stay", id: "FEATURED" },
                { type: "Stay", id: "STATS" },
            ],
        }),

        approveOrRejectStay: builder.mutation<CommonResponse<TStay>, TApproveOrRejectStayRequest>({
            query: ({ id, action, rejectionReason }) => ({
                url: `/stays/${encodeURIComponent(id)}/approve-reject`,
                method: "PATCH",
                body: { action, rejectionReason },
                credentials: "include",
            }),
            invalidatesTags: (_res, _err, { id }) => [
                { type: "Stay", id },
                { type: "Stay", id: "LIST" },
                { type: "Stay", id: "MY_LIST" },
                { type: "Stay", id: "FEATURED" },
                { type: "Stay", id: "STATS" },
            ],
        }),

        toggleStayFeature: builder.mutation<CommonResponse<TStay>, string>({
            query: (id) => ({
                url: `/stays/${encodeURIComponent(id)}/toggle-feature`,
                method: "PATCH",
                credentials: "include",
            }),
            invalidatesTags: (_res, _err, id) => [
                { type: "Stay", id },
                { type: "Stay", id: "LIST" },
                { type: "Stay", id: "FEATURED" },
            ],
        }),

        toggleStayVerify: builder.mutation<CommonResponse<TStay>, string>({
            query: (id) => ({
                url: `/stays/${encodeURIComponent(id)}/toggle-verify`,
                method: "PATCH",
                credentials: "include",
            }),
            invalidatesTags: (_res, _err, id) => [
                { type: "Stay", id },
                { type: "Stay", id: "LIST" },
                { type: "Stay", id: "FEATURED" },
            ],
        }),
    }),
});

export const {
    useGetStayStatsQuery,
    useLazyGetStayStatsQuery,
    useGetFeaturedStaysQuery,
    useLazyGetFeaturedStaysQuery,
    useGetAllStaysQuery,
    useLazyGetAllStaysQuery,
    useGetMyStaysQuery,
    useLazyGetMyStaysQuery,
    useGetStayByIdOrSlugQuery,
    useLazyGetStayByIdOrSlugQuery,
    useCreateStayMutation,
    useUpdateStayMutation,
    useUpdateStayAvailabilityMutation,
    useDeleteStayMutation,
    useApproveOrRejectStayMutation,
    useToggleStayFeatureMutation,
    useToggleStayVerifyMutation,
} = stayApi;
