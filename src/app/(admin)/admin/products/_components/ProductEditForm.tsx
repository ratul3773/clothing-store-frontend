"use client";

import { Button } from "@/components/ui/button";
import { AlertTriangle, Pencil, Save } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import Card from "@/components/cms/card";
import CardHeader from "@/components/cms/card-header";
import PageHeader from "@/components/cms/page-header";
import type { AdminProduct } from "@/redux/apis/types/product.types";

import { STATUS_TONES } from "../_constants/products.constants";

import AlertText from "@/components/common/Alert";
import { useEditProduct } from "../_hooks/useEditProduct";
import {
  formatDate,
  statusLabel,
  toCoreFormValues,
} from "../_utils/products.utils";
import BasicSection from "./BasicSection";
import DetailsSection from "./DetailsSection";
import ImagesManager from "./ImagesManager";
import OffersManager from "./OffersManager";
import PricingSection from "./PricingSection";
import ProductPreview from "./ProductPreview";
import ProductStatusActions from "./ProductStatusActions";
import VariantsManager from "./VariantsManager";
import { FadeArc } from "@/components/animation/fade-arc";

type Props = {
  product: AdminProduct;
  reload: () => Promise<AdminProduct>;
};

export default function ProductEditForm({ product, reload }: Props) {
  const [editable, setEditable] = useState(false);
  const {
    form,
    values,
    onSubmit,
    isSubmitting,
    conflict,
    setConflict,
    router,
    toast,
    images,
    errorMsg,
    setErrorMsg,
  } = useEditProduct(product, reload);

  return (
    <div>
      <PageHeader
        title={product.name}
        description={`${product.code ?? "No code"} · /${product.slug}`}
        crumbs={["Catalog", "Products", product.name]}
        actions={
          <>
            <Button
              isAdmin
              variant="outline"
              onClick={() => router.push("/admin/products")}
            >
              Back
            </Button>
            {!editable ? (
              <Button
                isAdmin
                variant="default"
                onClick={() => setEditable(true)}
              >
                <Pencil className="size-4" /> Edit
              </Button>
            ) : (
              <>
                <Button
                  isAdmin
                  variant="outline"
                  onClick={() => {
                    form.reset(toCoreFormValues(product));
                    setEditable(false);
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  isAdmin
                  type="submit"
                  form="product-edit-form"
                  variant="default"
                  disabled={isSubmitting || !form.formState.isDirty}
                >
                  {isSubmitting ? (
                    <>
                      {" "}
                      <FadeArc className="size-4" />
                      Saving…
                    </>
                  ) : (
                    <>
                      <Save className="size-4" /> Save changes
                    </>
                  )}
                </Button>
              </>
            )}
            <ProductStatusActions
              product={product}
              onDeleted={() => router.push("/admin/products")}
            />
          </>
        }
      />

      {product.status === "ARCHIVED" && (
        <div className="mb-4 flex items-start gap-2 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>
            This product is archived. Restore it before publishing. Archived
            products are hidden from the storefront.
          </span>
        </div>
      )}

      {conflict && (
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          <AlertTriangle className="size-4 shrink-0" />
          <span className="flex-1">{conflict}</span>
          <Button
            isAdmin
            variant="outline"
            size="sm"
            onClick={async () => {
              try {
                const fresh = await reload();
                form.reset(toCoreFormValues(fresh));
                setConflict(null);
                toast("Latest product values loaded.");
              } catch {
                toast("Could not reload the latest product values.");
              }
            }}
          >
            Reload latest
          </Button>
          <Button
            isAdmin
            size="sm"
            variant="ghost"
            onClick={() => setConflict(null)}
          >
            Dismiss
          </Button>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <fieldset
          disabled={!editable}
          className="min-w-0 space-y-4 border-0 p-0"
        >
          {errorMsg && (
            <AlertText
              title="Error"
              description={errorMsg}
              setSubmitError={setErrorMsg}
            />
          )}
          <form id="product-edit-form" onSubmit={onSubmit}>
            <BasicSection form={form} />
            <PricingSection form={form} editing />
            <DetailsSection form={form} />
          </form>
          <ImagesManager product={product} />
          <VariantsManager product={product} />
          <OffersManager product={product} />
        </fieldset>

        <div className="space-y-4 lg:sticky lg:top-4 lg:self-start">
          <ProductPreview
            name={values.name}
            price={values.regularPrice}
            images={images}
            badges={values.badges}
            colors={product.colors}
            status={product.status}
          />

          <Card>
            <CardHeader title="Product record" />
            <div className="space-y-2 p-4 text-xs text-muted-foreground">
              <div className="flex items-center justify-between">
                <span>Status</span>
                <Badge tone={STATUS_TONES[product.status]}>
                  {statusLabel(product.status)}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>Version</span>
                <span className="tabular-nums">{product.version}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Created</span>
                <span>{formatDate(product.createdAt)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Updated</span>
                <span>{formatDate(product.updatedAt)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>On hand</span>
                <span className="tabular-nums">{product.totalOnHand}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Reserved</span>
                <span className="tabular-nums">{product.totalReserved}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
