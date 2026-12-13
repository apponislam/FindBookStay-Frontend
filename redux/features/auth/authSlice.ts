import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../../store";

export type UserRole = "ADMIN" | "USER";

export type TLocation = {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
};

export type TAddress = {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
    location?: TLocation;
};

// Backward-compatible alias
export type TUserAddress = TAddress;

export type TUser = {
    _id: string;
    name: string;
    email: string;
    role: UserRole;
    phone?: string;
    profileImage?: string;
    language?: string;
    presentAddress?: TAddress;
    permanentAddress?: TAddress;
    referralCode?: string;
    referredBy?: string | null;
    hasHome: boolean;
    hasStay: boolean;
    hasTurf: boolean;
    hasProperty: boolean;
    isActive: boolean;
    isEmailVerified: boolean;
    isDeleted?: boolean;
    lastLogin?: string;
    createdAt: string;
    updatedAt: string;
};

type TAuthState = {
    user: null | TUser;
    token: null | string;
    deviceId: null | string;
    redirectPath: string | null;
    justLoggedIn: boolean;
};

const initialState: TAuthState = {
    user: null,
    token: null,
    deviceId: null,
    redirectPath: null,
    justLoggedIn: false,
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setUser: (
            state,
            action: PayloadAction<{ user: TUser; token: string; deviceId?: string | null }>
        ) => {
            state.user = action.payload.user;
            state.token = action.payload.token;
            if (action.payload.deviceId !== undefined) {
                state.deviceId = action.payload.deviceId;
            }
            state.justLoggedIn = true;
        },
        updateUserState: (state, action: PayloadAction<Partial<TUser>>) => {
            if (state.user) {
                state.user = { ...state.user, ...action.payload };
            }
        },
        logOut: (state) => {
            state.user = null;
            state.token = null;
            state.deviceId = null;
            state.justLoggedIn = false;
        },
        setRedirectPath: (state, action: PayloadAction<string | null>) => {
            state.redirectPath = action.payload;
        },
        clearJustLoggedIn: (state) => {
            state.justLoggedIn = false;
        },
    },
});

export const { setUser, updateUserState, logOut, setRedirectPath, clearJustLoggedIn } = authSlice.actions;
export default authSlice.reducer;

export const currentToken = (state: RootState) => state.auth.token;
export const currentUser = (state: RootState) => state.auth.user;
export const currentDeviceId = (state: RootState) => state.auth.deviceId;
export const redirectPath = (state: RootState) => state.auth.redirectPath;
export const justLoggedIn = (state: RootState) => state.auth.justLoggedIn;
