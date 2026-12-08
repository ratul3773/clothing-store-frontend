"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useGetAdminCustomersQuery } from "@/redux/apis/customer.api";
import type { CustomerOption } from "@/redux/apis/types/order.types";
import { customerFinderSchema, type CustomerFinderDraft } from "../_schemas/customer-finder.schema";
import { customerFilters, emptyCustomerFilters, unselectedCustomers } from "../_utils/customer-finder";

export type CustomerFinderProps = {
  owner: string;
  selected: CustomerOption[];
  disabled: boolean;
  onAdd: (customers: CustomerOption[]) => void;
};
export default function useCustomerFinder({ owner, selected, disabled, onAdd }: CustomerFinderProps) {
  const form = useForm<CustomerFinderDraft>({ resolver: zodResolver(customerFinderSchema), defaultValues: emptyCustomerFilters });
  const period = useWatch({ control: form.control, name: "period" });
  const [filters, setFilters] = useState(() => customerFilters(emptyCustomerFilters));
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const query = useGetAdminCustomersQuery({ ...filters, page, limit, owner }, { refetchOnMountOrArgChange: true, refetchOnFocus: true });
  const apply = form.handleSubmit((draft) => { setFilters(customerFilters(draft)); setPage(1); });
  const changeLimit = (value: number) => { setLimit(value); setPage(1); };
  const missing = unselectedCustomers(query.currentData?.items ?? [], selected);
  const overflow = selected.length + missing.length > 1000;
  const add = (customers: CustomerOption[]) => {
    const additions = unselectedCustomers(customers, selected);
    if (!disabled && !query.isFetching && !query.error && selected.length + additions.length <= 1000) onAdd(additions);
  };
  return { form, period, query, apply, setPage, changeLimit, overflow, missing, add };
}
