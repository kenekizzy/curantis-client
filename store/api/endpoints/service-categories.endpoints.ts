import { caregiverngApi } from "../caregiverng.api";

export interface ServiceCategory {
  id: string;
  name: string;
  description: string | null;
  isRestricted: boolean;
}

export const serviceCategoriesEndpoints = caregiverngApi.injectEndpoints({
  endpoints: (build) => ({
    getServiceCategories: build.query<ServiceCategory[], void>({
      query: () => "/service-categories",
    }),
  }),
});

export const { useGetServiceCategoriesQuery } = serviceCategoriesEndpoints;
