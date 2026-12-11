"use client";

import * as T from "@radix-ui/react-tabs";
import { TabsContent, TabsList } from "@/components/ui/tabs";
import AccountHeader from "./AccountHeader";
import AddressesTab from "./AddressesTab";
import CouponsTab from "./CouponsTab";
import ExchangeSheet from "./ExchangeSheet";
import ReviewsTab from "./ReviewsTab";
import OrdersTab from "./OrdersTab";
import ProfileSettings from "./ProfileSettings";
import SecuritySettings from "./SecuritySettings";
import NotificationsList from "@/components/common/NotificationsList";
import SignedOut from "./SignedOut";
import useAccountTab from "../_hooks/useAccountTab";
import useExchange from "../_hooks/useExchange";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const NO_ANIM = "data-[state=active]:animate-none";

export default function AccountView({
  user,
}: {
  user: {
    isAuthenticated: boolean;
    name: string;
    email: string;
    phone: string;
    role: string;
  };
}) {
  const router = useRouter();
  const [tab, setTab] = useAccountTab();
  const x = useExchange();

  useEffect(() => {
    if (tab === "wishlist") router.replace("/wishlist");
  }, [router, tab]);

  if (!user.isAuthenticated) return <SignedOut />;

  return (
    <div className="">
      <AccountHeader name={user.name} />
      <T.Root value={tab} onValueChange={setTab} className="mt-10">
        <TabsList
          variant="line"
          value={tab}
          layoutId="acc-tab"
          items={[
            { value: "orders", label: "Orders" },
            { value: "reviews", label: "Reviews" },
            { value: "addresses", label: "Addresses" },
            { value: "notifications", label: "Notifications" },
            { value: "coupons", label: "Coupons" },
            { value: "settings", label: "Settings" },
            { value: "security", label: "Security" },
          ]}
        />
        <TabsContent value="orders" className={`space-y-4 ${NO_ANIM}`}>
          <OrdersTab />
        </TabsContent>
        <TabsContent value="reviews" className={NO_ANIM}>
          <ReviewsTab />
        </TabsContent>
        <TabsContent value="addresses" className={NO_ANIM}>
          <AddressesTab />
        </TabsContent>
        <TabsContent value="notifications" className={NO_ANIM}>
          <NotificationsList />
        </TabsContent>
        <TabsContent
          value="coupons"
          className={`grid gap-4 md:grid-cols-3 ${NO_ANIM}`}
        >
          <CouponsTab />
        </TabsContent>
        <TabsContent value="settings" className={NO_ANIM}>
          <ProfileSettings user={user} />
        </TabsContent>
        <TabsContent value="security" className={NO_ANIM}>
          <SecuritySettings />
        </TabsContent>
      </T.Root>
      <ExchangeSheet x={x} />
    </div>
  );
}
