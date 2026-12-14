"use client";

import { useSearchParams } from "@/lib/nav";
import { useCms } from "@/lib/useCms";
import PageHeader from "@/components/cms/page-header";
import { cn } from "@/lib/utils";
import CouponsTab from "./CouponsTab";
import CombosTab from "./CombosTab";
import { AdminTabsList, Tabs, TabsContent } from "@/components/ui/tabs";
import { useId, useState } from "react";

const tabs = [
  { value: "coupons", label: "Coupons" },
  { value: "combos", label: "Combos" },
];
type Tab = "coupons" | "combos";
export default function CouponsView() {
  useCms();
  const [sp, setSp] = useSearchParams();
  const [tab, setTab] = useState<Tab>(
    sp.get("tab") === "combos" ? "combos" : "coupons",
  );
  const uid = useId();
  return (
    <>
      <PageHeader
        title="Coupons & combos"
        description="Discount codes and bundled outfit deals."
        crumbs={["Admin", "Coupons"]}
      />
      <Tabs
        value={tab}
        onValueChange={(value) => {
          setTab(value as Tab);
          setSp({ tab: value });
        }}
        className="group/tabs flex min-h-0 flex-1 flex-col"
      >
        <AdminTabsList
          items={tabs}
          value={tab}
          layoutId={`tabs-${uid}`}
          className="mx-4 h-auto w-auto justify-start gap-0 border-b border-border p-0"
          triggerClassName="py-1"
        />
        <TabsContent
          value={tab}
          className="mt-0 min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-2 data-[state=active]:animate-none"
        >
        {tab === "coupons" ? <CouponsTab /> : <CombosTab />}
        </TabsContent>
      </Tabs>
      {/* <div className="mb-4 flex gap-1 border-b border-border">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSp({ tab: t.id })}
            className={cn(
              "-mb-px border-b-2 px-3 py-2 text-[13px] font-medium",
              tab === t.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === "coupons" ? <CouponsTab /> : <CombosTab />} */}
    </>
  );
}
