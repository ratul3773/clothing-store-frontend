import { baseApi } from "../baseApi";
import { unwrapPaged, type Paged, type PaginationQuery } from "../api.utils";
import type { CustomerFilters, RankedCustomer } from "./types/customer.types";
export const customerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminCustomers: builder.query<
      Paged<RankedCustomer>,
      CustomerFilters & PaginationQuery & { owner: string }
    >({
      query: ({
        q,
        from,
        to,
        minSpend,
        maxSpend,
        minOrders,
        maxOrders,
        sort,
        page,
        limit,
      }) => ({
        url: "/admin/customers",
        params: {
          q,
          from,
          to,
          minSpend,
          maxSpend,
          minOrders,
          maxOrders,
          sort,
          page,
          limit,
        },
        cache: "no-store",
      }),
      transformResponse: unwrapPaged<RankedCustomer>,
      providesTags: ["Customer"],
      keepUnusedDataFor: 0,
    }),
  }),
});
export const { useGetAdminCustomersQuery } = customerApi;
