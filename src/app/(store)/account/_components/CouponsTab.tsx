"use client";

import AvailableCoupons from "@/components/common/AvailableCoupons";
import { authClient } from "@/lib/auth-client";
import CouponsGridSkeleton from "@/components/common/CouponsGridSkeleton";

export default function CouponsTab() {
  const session = authClient.useSession();
  const user = session.data?.user;
  if (session.isPending) return <CouponsGridSkeleton />;
  if (session.error)
    return (
      <p role="alert">Could not verify your session. Please sign in again.</p>
    );
  if (!user?.emailVerified || user.role !== "customer")
    return <p>Sign in with a verified customer account to view coupons.</p>;
  return (
    <div className="col-span-full">
      <AvailableCoupons key={user.id} owner={user.id} />
    </div>
  );
}
