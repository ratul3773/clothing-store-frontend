"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { authClient } from "@/lib/auth-client";
import useCartApi from "./useAccountCart";
import {
  cartErrorMessage,
  cartErrorStatus,
  type CartLineView,
} from "@/lib/cart-view";
import type {
  CartEditOptions,
  CartIntent,
} from "@/redux/apis/types/cart.types";
import type { PaginationQuery } from "@/redux/api.utils";

export default function useCart(
  pagination?: PaginationQuery,
  refreshOnMount = false,
) {
  const clientReady = useSyncExternalStore(
    noSubscription,
    clientSnapshot,
    serverSnapshot,
  );
  const session = authClient.useSession();
  const user = session.data?.user;
  const customer = user?.role === "customer" && user.emailVerified;
  const mode =
    !clientReady || session.isPending
      ? "resolving"
      : session.error
        ? "session-error"
        : user
          ? customer
            ? "account"
            : "restricted"
          : "guest";
  const enabled = mode === "account" || mode === "guest";
  const { query, busy, run } = useCartApi(pagination, enabled, refreshOnMount);
  const identityKey = user?.id ?? "guest";
  const [local, setLocal] = useState<{
    identity: string;
    error: unknown;
    selected: Record<string, boolean>;
  }>({ identity: "", error: null, selected: {} });
  const selected =
    local.identity === identityKey ? local.selected : EMPTY_SELECTION;
  const localError = local.identity === identityKey ? local.error : null;
  const error = localError || query.error;
  const status = cartErrorStatus(error);
  const blocked =
    mode === "restricted" ||
    mode === "session-error" ||
    status === 401 ||
    status === 403;
  const lines = useMemo<CartLineView[]>(() => {
    if (blocked || mode === "resolving") return [];
    return (query.currentData?.data.items ?? []).map((item) => ({
      ...item,
      selected: item.status === "AVAILABLE" && (selected[item.id] ?? true),
    }));
  }, [blocked, mode, query.currentData, selected]);

  const setError = useCallback(
    (value: unknown) =>
      setLocal((current) => ({
        identity: identityKey,
        selected: current.identity === identityKey ? current.selected : {},
        error: value,
      })),
    [identityKey],
  );

  const edit = useCallback(
    async (intent: CartIntent, options?: CartEditOptions) => {
      if (blocked || mode === "resolving") return false;
      try {
        const success = await run(intent, options);
        if (success) setError(null);
        return success;
      } catch (failure) {
        setError(failure);
        return false;
      }
    },
    [blocked, mode, run, setError],
  );

  const setSelection = useCallback(
    (ids: string[], value: boolean) => {
      if (blocked || mode === "resolving") return;
      setLocal((current) => ({
        identity: identityKey,
        error: current.identity === identityKey ? current.error : null,
        selected: {
          ...(current.identity === identityKey ? current.selected : {}),
          ...Object.fromEntries(ids.map((id) => [id, value])),
        },
      }));
    },
    [blocked, identityKey, mode],
  );

  const reload = async () => {
    if (!enabled || query.isUninitialized) return;
    try {
      await query.refetch().unwrap();
      setError(null);
    } catch (failure) {
      setError(failure);
    }
  };
  const retrySession = async () => {
    await session.refetch();
    await reload();
  };

  const selectionItems =
    blocked || mode === "resolving"
      ? []
      : (query.currentData?.data.selectionItems ?? lines);
  const eligible = selectionItems.filter((item) => item.status === "AVAILABLE");
  const selection = eligible.filter((item) => selected[item.id] ?? true);
  const cart = {
    mode: blocked && status === 401 ? "session-error" : mode,
    identityKey,
    version: query.currentData?.data.version ?? 0,
    selectionItems,
    selectedLines: selection.map(({ id, type }) => ({ id, type })),
    userId: customer ? (user?.id ?? null) : null,
    lines,
    loading: query.isLoading,
    refreshing: query.isFetching,
    ready: !blocked && mode !== "resolving" && !!query.currentData && !error,
    busy,
    error: error ? cartErrorMessage(error) : "",
    count:
      blocked || mode === "resolving"
        ? 0
        : (query.currentData?.data.totalQuantity ?? 0),
    meta: query.currentData?.meta,
    eligibleIds: eligible.map((item) => item.id),
    selectedCount: selection.length,
    allSelected: eligible.length > 0 && eligible.length === selection.length,
    selectedSubtotal: selection.reduce(
      (sum, item) => sum + (item.lineSubtotal ?? 0),
      0,
    ),
  };
  return { cart, edit, setSelection, reload, retrySession };
}

const noSubscription = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;
const EMPTY_SELECTION: Record<string, boolean> = {};
