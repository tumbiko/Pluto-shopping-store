"use client";

import { UserButton } from "@clerk/nextjs";
import { BarChart3 } from "lucide-react";

/** Clerk's account button, with a "Store analytics" link for admins */
export default function AccountButton({ isAdmin }: { isAdmin: boolean }) {
  if (!isAdmin) return <UserButton />;
  return (
    <UserButton>
      <UserButton.MenuItems>
        <UserButton.Link label="Store analytics" labelIcon={<BarChart3 className="h-4 w-4" />} href="/admin" />
      </UserButton.MenuItems>
    </UserButton>
  );
}
