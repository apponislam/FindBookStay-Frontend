"use client";

import React from "react";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import store, { persistor } from "@/redux/store";
import { SessionSyncProvider } from "@/providers/SessionSyncProvider";

export function ReduxProviders({ children }: { children: React.ReactNode }) {
    return (
        <Provider store={store}>
            <PersistGate loading={null} persistor={persistor}>
                <SessionSyncProvider />
                {children}
            </PersistGate>
        </Provider>
    );
}

export default ReduxProviders;
