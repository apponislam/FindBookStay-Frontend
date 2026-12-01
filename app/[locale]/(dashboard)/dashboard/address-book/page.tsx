import React from "react";
import type { Metadata } from "next";
import AddressBookView from "@/components/dashboard/address-book/AddressBookView";

export const metadata: Metadata = {
    title: "Address Book & Locations | FindBookStay Admin",
    description: "Manage hierarchical administrative locations (Country, State, City, Area, Zone) across FindBookStay.",
};

export default function DashboardAddressBookPage() {
    return <AddressBookView />;
}

